// Spending guard for the public demo's Gemini calls.
// Per-visitor and per-day caps keep a public URL from running up the API bill;
// past either cap the endpoints fall back to their deterministic answers.

export interface AiVerdict { ok: boolean; reason?: string }

export class AiTimeout extends Error {}

// Google answers 503 ("high demand") or 429 when a model is overloaded. Those are worth
// another try, on the same model once and then on a backup model; a bad key is not.
export function isRetryable(err: unknown): boolean {
  if (err instanceof AiTimeout) return true;
  const text = String((err as any)?.message ?? err);
  return /"code":\s*(429|500|503)|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(text);
}

export interface FallbackResult<T> { value: T; model: string; attempts: number }

// Try `models` in order within one overall time budget. The first model gets one retry
// after `pauseMs`. Stops early on an error that a retry cannot fix.
export async function callWithFallback<T>(
  models: string[],
  attempt: (model: string, signal: AbortSignal) => Promise<T>,
  opts: { budgetMs: number; pauseMs?: number; minAttemptMs?: number; now?: () => number; sleep?: (ms: number) => Promise<void> },
): Promise<FallbackResult<T>> {
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const deadline = now() + opts.budgetMs;
  const minAttemptMs = opts.minAttemptMs ?? 1500;
  const plan = models.length ? [models[0], ...models] : [];
  let lastError: unknown = new Error('No Gemini model configured');
  for (let i = 0; i < plan.length; i++) {
    const remaining = deadline - now();
    if (remaining < minAttemptMs) break;
    try {
      const value = await withTimeout((signal) => attempt(plan[i], signal), remaining);
      return { value, model: plan[i], attempts: i + 1 };
    } catch (err) {
      lastError = err;
      if (!isRetryable(err)) break;
      if (i === 0) await sleep(opts.pauseMs ?? 1000);
    }
  }
  throw lastError;
}

// Gemini can leave a request open for minutes under load. Give up after `ms`, abort the
// request, and let the endpoint answer with its labeled fallback instead.
export async function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new AiTimeout(`no answer within ${ms} ms`));
    }, ms);
  });
  try {
    return await Promise.race([run(controller.signal), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function createAiGuard(opts: { perMinute: number; perDay: number; now?: () => number }) {
  const now = opts.now ?? Date.now;
  const recent = new Map<string, number[]>();
  let day = new Date(now()).toISOString().slice(0, 10);
  let usedToday = 0;

  return {
    allow(visitor: string): AiVerdict {
      const t = now();
      const today = new Date(t).toISOString().slice(0, 10);
      if (today !== day) { day = today; usedToday = 0; recent.clear(); }
      if (usedToday >= opts.perDay) {
        return { ok: false, reason: 'Daily Gemini limit for this demo reached: deterministic fallback shown.' };
      }
      const hits = (recent.get(visitor) ?? []).filter((x) => t - x < 60_000);
      if (hits.length >= opts.perMinute) {
        recent.set(visitor, hits);
        return { ok: false, reason: 'Too many AI requests in a minute: deterministic fallback shown.' };
      }
      hits.push(t);
      recent.set(visitor, hits);
      usedToday += 1;
      return { ok: true };
    },
    usage: () => ({ day, usedToday, perDay: opts.perDay }),
  };
}
