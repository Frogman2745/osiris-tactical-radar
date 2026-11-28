import { describe, expect, it } from 'vitest';
import { createAiGuard, withTimeout, AiTimeout, callWithFallback, isRetryable } from '../../ai/guard.ts';

const overloaded = () => new Error('{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}');
const badKey = () => new Error('{"error":{"code":400,"message":"API key not valid.","status":"INVALID_ARGUMENT"}}');
const noPause = { budgetMs: 10_000, sleep: async () => {} };

describe('Gemini retry and backup models', () => {
  it('classifies overload as retryable and a bad key as not', () => {
    expect(isRetryable(overloaded())).toBe(true);
    expect(isRetryable(new AiTimeout('slow'))).toBe(true);
    expect(isRetryable(badKey())).toBe(false);
  });

  it('retries the primary model once, then succeeds on it', async () => {
    const calls: string[] = [];
    const r = await callWithFallback(['primary', 'backup'], async (m) => {
      calls.push(m);
      if (calls.length === 1) throw overloaded();
      return `answer from ${m}`;
    }, noPause);
    expect(calls).toEqual(['primary', 'primary']);
    expect(r).toEqual({ value: 'answer from primary', model: 'primary', attempts: 2 });
  });

  it('moves to the backup model when the primary stays overloaded', async () => {
    const calls: string[] = [];
    const r = await callWithFallback(['primary', 'backup'], async (m) => {
      calls.push(m);
      if (m === 'primary') throw overloaded();
      return 'ok';
    }, noPause);
    expect(calls).toEqual(['primary', 'primary', 'backup']);
    expect(r.model).toBe('backup');
  });

  it('stops at once on an error a retry cannot fix', async () => {
    const calls: string[] = [];
    await expect(callWithFallback(['primary', 'backup'], async (m) => {
      calls.push(m);
      throw badKey();
    }, noPause)).rejects.toThrow(/API key not valid/);
    expect(calls).toEqual(['primary']);
  });

  it('does not start an attempt once the time budget is nearly spent', async () => {
    let t = 0;
    const calls: string[] = [];
    await expect(callWithFallback(['primary', 'backup'], async (m) => {
      calls.push(m);
      t += 9_000;
      throw overloaded();
    }, { budgetMs: 10_000, now: () => t, sleep: async () => {} })).rejects.toThrow(/high demand/);
    expect(calls).toEqual(['primary']);
  });
});

describe('Gemini time limit', () => {
  it('a hanging primary model hands off to a backup inside the budget (live failure, 2026-11-28)', async () => {
    const calls: string[] = [];
    const started = Date.now();
    const r = await callWithFallback(['primary', 'backup'], (m, signal) => {
      calls.push(m);
      if (m === 'primary') return new Promise<string>(() => { signal.addEventListener('abort', () => {}); });
      return Promise.resolve('backup answered');
    }, { budgetMs: 2000, attemptMs: 100, minAttemptMs: 10 });
    expect(r).toEqual({ value: 'backup answered', model: 'backup', attempts: 3 });
    expect(calls).toEqual(['primary', 'backup']); // no retry of the hanging model
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it('gives up on a call that never answers and aborts it', async () => {
    let aborted = false;
    const started = Date.now();
    const neverAnswers = (signal: AbortSignal) => new Promise<string>(() => {
      signal.addEventListener('abort', () => { aborted = true; });
    });
    await expect(withTimeout(neverAnswers, 50)).rejects.toBeInstanceOf(AiTimeout);
    expect(aborted).toBe(true);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it('passes a timely answer through unchanged', async () => {
    await expect(withTimeout(async () => 'ok', 1000)).resolves.toBe('ok');
  });
});

describe('Gemini spending guard', () => {
  it('limits one visitor per minute without blocking others', () => {
    let t = Date.parse('2026-11-28T12:00:00Z');
    const guard = createAiGuard({ perMinute: 2, perDay: 100, now: () => t });
    expect(guard.allow('a').ok).toBe(true);
    expect(guard.allow('a').ok).toBe(true);
    expect(guard.allow('a').ok).toBe(false);
    expect(guard.allow('b').ok).toBe(true);
    t += 61_000;
    expect(guard.allow('a').ok).toBe(true);
  });

  it('stops every visitor at the daily cap and resets the next day', () => {
    let t = Date.parse('2026-11-28T12:00:00Z');
    const guard = createAiGuard({ perMinute: 100, perDay: 3, now: () => t });
    ['a', 'b', 'c'].forEach((v) => expect(guard.allow(v).ok).toBe(true));
    const blocked = guard.allow('d');
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toMatch(/Daily Gemini limit/);
    t += 24 * 3_600_000;
    expect(guard.allow('d').ok).toBe(true);
  });
});
