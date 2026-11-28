// Spending guard for the public demo's Gemini calls.
// Per-visitor and per-day caps keep a public URL from running up the API bill;
// past either cap the endpoints fall back to their deterministic answers.

export interface AiVerdict { ok: boolean; reason?: string }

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
