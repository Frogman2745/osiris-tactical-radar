import { describe, expect, it } from 'vitest';
import { createAiGuard } from '../../ai/guard.ts';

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
