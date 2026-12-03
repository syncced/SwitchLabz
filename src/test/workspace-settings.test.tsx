import { cleanup, render, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StartupSplash } from '@/components/startup-splash';
import { defaultSettings, formatWorkspaceClock } from '@/lib/workspace-settings';

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe('Workspace startup', () => {
  it('finishes after exactly three seconds, without user interaction', () => {
    vi.useFakeTimers();
    const complete = vi.fn();
    render(<StartupSplash onComplete={complete} />);
    act(() => vi.advanceTimersByTime(2999));
    expect(complete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(complete).toHaveBeenCalledTimes(1);
  });
  it('supports clock seconds without changing the clock mode', () => {
    const date = new Date(2026, 11, 3, 23, 5, 9);
    expect(formatWorkspaceClock(date, defaultSettings)).toBe('23:05');
    expect(formatWorkspaceClock(date, { hour12: false, seconds: true })).toBe('23:05:09');
  });
});