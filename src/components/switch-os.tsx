import { useEffect, useRef } from 'react';
import { Download, Gamepad2, Images, LockKeyhole, Moon, Sun, UserRound, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { advanceUnlock, controllerAPresses, type UiSound } from '@/lib/switch-os';

export function SwitchStatus({ clock, white, muted, online, onTheme, onMute }: { clock: string; white: boolean; muted: boolean; online: boolean; onTheme: () => void; onMute: () => void }) {
  return <div className="switch-status" aria-label="Switch status">
    <time aria-label="Current time">{clock || '\u00a0'}</time>
    <span title={online ? 'Browser online — not a console connection' : 'Browser offline'} aria-label={online ? 'Browser online' : 'Browser offline'}>{online ? <Wifi /> : <WifiOff />}</span>
    <Button variant="ghost" size="icon" onClick={onTheme} aria-label={white ? 'Use Basic Black theme' : 'Use Basic White theme'} title={white ? 'Basic White · switch to Basic Black' : 'Basic Black · switch to Basic White'}>{white ? <Moon /> : <Sun />}</Button>
    <Button variant="ghost" size="icon" onClick={onMute} aria-pressed={muted} aria-label={muted ? 'Unmute UI sounds' : 'Mute UI sounds'} title={muted ? 'Unmute UI sounds' : 'Mute UI sounds'}>{muted ? <VolumeX /> : <Volume2 />}</Button>
  </div>;
}

const systems = [
  { id: 'updates', label: 'Releases', icon: Download, tone: 'releases' },
  { id: 'album', label: 'Screenshot Gallery', icon: Images, tone: 'gallery' },
  { id: 'controller-lab', label: 'Joy-Con Lab', icon: Gamepad2, tone: 'controllers' },
  { id: 'serial', label: 'Console Profile', icon: UserRound, tone: 'profile' },
  { id: 'lock', label: 'Lock Screen', icon: LockKeyhole, tone: 'lock' },
] as const;

export function SwitchSystemRow({ onOpen }: { onOpen: (id: string) => void }) {
  return <nav className="switch-systems" aria-label="Switch system tools">{systems.map((item) => <div key={item.id} className="system-item">
    <Button variant="ghost" size="icon" className={`system-button system-${item.tone}`} aria-label={item.label} title={item.id === 'serial' ? 'Console Profile · Serial Number Checker' : item.label} onClick={() => onOpen(item.id)}><item.icon /></Button>
    <span>{item.label}</span>
  </div>)}</nav>;
}

export function SwitchLockScreen({ clock, onUnlock, play }: { clock: string; onUnlock: () => void; play: (kind: UiSound) => void }) {
  const count = useRef(0);
  const rings = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onUnlock, play });
  callbacks.current = { onUnlock, play };
  const press = () => {
      if (count.current >= 3) return;
      const next = advanceUnlock(count.current);
      count.current = next.presses;
      rings.current?.setAttribute('data-presses', String(next.presses));
      rings.current?.setAttribute('aria-label', `${next.presses} of 3 unlock presses`);
      callbacks.current.play('launch');
      if (next.unlocked) callbacks.current.onUnlock();
    };
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      event.preventDefault(); event.stopImmediatePropagation();
      if (!event.repeat) press();
    };
    window.addEventListener('keydown', key, true);
    let held = controllerAPresses(navigator.getGamepads?.() ?? [], new Set()).held;
    let frame = 0;
    const poll = () => {
      const next = controllerAPresses(navigator.getGamepads?.() ?? [], held);
      held = next.held;
      for (let i = 0; i < next.presses; i++) press();
      if (count.current < 3) frame = requestAnimationFrame(poll);
    };
    frame = requestAnimationFrame(poll);
    return () => { window.removeEventListener('keydown', key, true); cancelAnimationFrame(frame); };
  }, []);
  return <Dialog open><DialogContent className="switch-lock-screen" onClick={press} onEscapeKeyDown={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
    <div className="lock-brand">SwitchLab</div>
    <div className="lock-center"><time className="unlock-clock">{clock}</time><DialogTitle>Home Menu</DialogTitle>
      <div className="unlock-rings" ref={rings} data-presses="0" role="status" aria-label="0 of 3 unlock presses"><span /><span /><span /></div>
      <DialogDescription className="sr-only">Press any key, click, or press A on a standard connected controller three times to unlock.</DialogDescription>
    </div><div className="lock-footer"><LockKeyhole /><span>Locked</span></div>
  </DialogContent></Dialog>;
}