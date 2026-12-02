import { describe, expect, it, vi } from 'vitest';
import { advanceUnlock, controllerAPresses, SwitchAudio } from '@/lib/switch-os';

describe('Switch lock screen', () => {
  it('unlocks only on the third press', () => {
    expect(advanceUnlock(0)).toEqual({ presses: 1, unlocked: false });
    expect(advanceUnlock(1)).toEqual({ presses: 2, unlocked: false });
    expect(advanceUnlock(2)).toEqual({ presses: 3, unlocked: true });
  });
  it('counts controller A only on a new press, not while held', () => {
    const pad = { index: 0, connected: true, mapping: 'standard' as const, buttons: [{ pressed: true }] };
    const first = controllerAPresses([pad], new Set());
    expect(first.presses).toBe(1);
    expect(controllerAPresses([pad], first.held).presses).toBe(0);
    const released = controllerAPresses([{ ...pad, buttons: [{ pressed: false }] }], first.held);
    expect(controllerAPresses([pad], released.held).presses).toBe(1);
    expect(controllerAPresses([{ ...pad, mapping: '' }], new Set()).presses).toBe(0);
  });
  it('does not initialize audio while muted', async () => {
    const createAudio = vi.fn(function () { throw new Error('Audio unavailable in this test'); });
    vi.stubGlobal('AudioContext', createAudio);
    const audio = new SwitchAudio();
    await audio.play('launch', true);
    expect(createAudio).not.toHaveBeenCalled();
    await audio.play('launch', false);
    expect(createAudio).toHaveBeenCalledTimes(1);
    audio.dispose();
    vi.unstubAllGlobals();
  });
});