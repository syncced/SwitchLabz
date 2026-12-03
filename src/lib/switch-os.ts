/** Three distinct inputs unlock; held buttons/keys are not repeated inputs. */
export function advanceUnlock(presses: number) {
  const next = Math.min(3, presses + 1);
  return { presses: next, unlocked: next === 3 };
}

type ControllerInput = Pick<Gamepad, 'index' | 'connected' | 'mapping'> & { buttons: readonly Pick<GamepadButton, 'pressed'>[] };
export function controllerAPresses(pads: readonly (ControllerInput | null)[], previous: ReadonlySet<number>) {
  const held = new Set<number>();
  let presses = 0;
  for (const pad of pads) {
    if (pad?.connected && pad.mapping === 'standard' && pad.buttons[0]?.pressed) {
      held.add(pad.index);
      if (!previous.has(pad.index)) presses++;
    }
  }
  return { held, presses };
}

export type UiSound = 'hover' | 'launch' | 'close';

/** Original synthesized tones, not recordings from Nintendo firmware. */
export class SwitchAudio {
  private context: AudioContext | null = null;
  private lastHover = 0;
  async play(kind: UiSound, muted: boolean, volume = 65) {
    if (muted || volume <= 0 || typeof window === 'undefined' || !window.AudioContext) return;
    try {
      this.context ??= new window.AudioContext();
      const context = this.context;
      if (context.state === 'suspended') {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        await context.resume();
      }
      if (context.state !== 'running') return;
      const now = context.currentTime;
      if (kind === 'hover' && now - this.lastHover < 0.06) return;
      if (kind === 'hover') this.lastHover = now;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const duration = kind === 'hover' ? 0.045 : 0.11;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(kind === 'launch' ? 880 : kind === 'close' ? 550 : 1100, now);
      oscillator.frequency.exponentialRampToValueAtTime(kind === 'close' ? 230 : 620, now + duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime((kind === 'hover' ? 0.035 : 0.065) * Math.min(100, volume) / 65, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.01);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    } catch { /* Audio is optional when blocked by browser permissions. */ }
  }
  dispose() { void this.context?.close().catch(() => {}); this.context = null; }
}