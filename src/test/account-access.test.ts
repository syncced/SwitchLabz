import { describe, expect, it } from 'vitest';
import { guestDelayUntil, hasGuestDelay, shouldPromptAccount } from '@/lib/account-access';

describe('one-day guest postponement', () => {
  const start = 1800000000000;
  it('delays signing in for exactly 24 hours', () => {
    expect(guestDelayUntil(start)).toBe(start + 86400000);
    expect(hasGuestDelay(String(guestDelayUntil(start)), start + 86399999)).toBe(true);
    expect(hasGuestDelay(String(guestDelayUntil(start)), start + 86400000)).toBe(false);
  });
  it('does not interrupt an open simulator or other tool', () => {
    expect(shouldPromptAccount(true, false, false, true)).toBe(false);
    expect(shouldPromptAccount(true, false, false, false)).toBe(true);
  });
  it('does not prompt someone who is signed in', () => {
    expect(shouldPromptAccount(true, true, false, false)).toBe(false);
  });
});