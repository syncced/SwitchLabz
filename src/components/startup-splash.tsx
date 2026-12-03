import { useEffect, useRef, useState } from 'react';
import { Gamepad2, House, Palette, Sparkles, Zap } from 'lucide-react';
import { SwitchLogo } from '@/components/switch-logo';
import { Button } from '@/components/ui/button';
import { SPLASH_DURATION_MS } from '@/lib/workspace-settings';

export function StartupSplash({ onComplete }: { onComplete: () => void }) {
  const complete = useRef(onComplete);
  const charge = useRef<HTMLButtonElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  complete.current = onComplete;
  const [energized, setEnergized] = useState(false);
  const [palette, setPalette] = useState(0);
  const [pulse, setPulse] = useState({ side: '', count: 0 });
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    charge.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => complete.current(), SPLASH_DURATION_MS);
    const wake = setTimeout(() => setStage(1), 1600);
    const ready = setTimeout(() => setStage(2), 3800);
    return () => { clearTimeout(timer); clearTimeout(wake); clearTimeout(ready); cancelAnimationFrame(frame.current); document.body.style.overflow = overflow; if (previous instanceof HTMLElement) previous.focus({ preventScroll: true }); };
  }, []);
  function pulseController(side: string) { setPulse((previous) => ({ side, count: previous.count + 1 })); }
  function scheduleTilt(x: number, y: number) {
    pointer.current = { x, y };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      scene.current?.style.setProperty('--pointer-x', `${pointer.current.x}px`);
      scene.current?.style.setProperty('--pointer-y', `${pointer.current.y}px`);
    });
  }
  return <div className={`startup-splash startup-v2 ${energized ? 'is-energized' : ''}`} data-palette={palette} data-stage={stage} role="dialog" aria-modal="true" aria-label="SwitchLab opening screen" onPointerMove={(event) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset['motion'] === 'reduced') return;
    scheduleTilt((event.clientX / window.innerWidth - .5) * 12, (event.clientY / window.innerHeight - .5) * 8);
  }} onPointerLeave={() => scheduleTilt(0, 0)} onKeyDown={(event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); pulseController('left'); }
    if (event.key === 'ArrowRight') { event.preventDefault(); pulseController('right'); }
    if (event.key === 'Tab') {
      const controls = event.currentTarget.querySelectorAll<HTMLButtonElement>('button');
      const first = controls[0]; const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  }}>
    <div className="startup-lines" aria-hidden="true" />
    <span className="startup-edition">SWITCHLAB / HOME MENU</span>
    <div className="startup-signal-lines" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="startup-scene" ref={scene}>
      <Button variant="ghost" className="startup-rail rail-left" aria-label="Pulse left Joy-Con" onClick={() => pulseController('left')}><span className="startup-minus" /><i /><b /><span className="startup-capture" /></Button>
      <div className="startup-tablet"><div className="startup-screen"><div className="startup-screen-corners" aria-hidden="true" /><div className="startup-screen-sweep" aria-hidden="true" /><div className="startup-core"><SwitchLogo size={72} /><h1>SwitchLab</h1><span>YOUR SWITCH. YOUR WAY.</span></div><div className="startup-screen-status"><span className="startup-status-light" />{['Waking up', 'Finding your rhythm', 'Welcome home'][stage]}</div></div></div>
      <Button variant="ghost" className="startup-rail rail-right" aria-label="Pulse right Joy-Con" onClick={() => pulseController('right')}><b /><div className="startup-face-buttons"><span /><span /><span /><span /></div><i /><span /></Button>
      {pulse.count > 0 && <div key={pulse.count} className={`startup-input-pulse pulse-${pulse.side}`} aria-hidden="true" />}
    </div>
    <div className="startup-bottom"><div className="startup-sequence" aria-hidden="true"><span className={stage >= 0 ? 'stage-active' : ''}><Zap />Wake</span><span className={stage >= 1 ? 'stage-active' : ''}><Gamepad2 />Sync</span><span className={stage >= 2 ? 'stage-active' : ''}><House />Home</span></div>
      <div className="startup-interactions"><Button ref={charge} variant="ghost" size="icon" className="startup-charge" aria-label="Charge the neon" title="Charge the neon" aria-pressed={energized} onClick={() => setEnergized(!energized)}><Zap /></Button><Button variant="ghost" size="icon" className="startup-charge" aria-label="Change splash palette" title="Change splash palette" onClick={() => setPalette((current) => (current + 1) % 3)}><Palette /></Button><Button variant="ghost" size="icon" className="startup-charge" aria-label="Send a light pulse" title="Send a light pulse" onClick={() => pulseController('screen')}><Sparkles /></Button></div>
      <div className="startup-progress" role="progressbar" aria-label="Opening Home Menu"><span /></div>
    </div>
  </div>;
}