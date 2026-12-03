import { useEffect, useRef, useState } from 'react';
import { Gamepad2, Sparkles, Zap } from 'lucide-react';
import { SwitchLogo } from '@/components/switch-logo';
import { Button } from '@/components/ui/button';
import { SPLASH_DURATION_MS } from '@/lib/workspace-settings';

export function StartupSplash({ onComplete }: { onComplete: () => void }) {
  const complete = useRef(onComplete);
  const charge = useRef<HTMLButtonElement>(null);
  complete.current = onComplete;
  const [energized, setEnergized] = useState(false);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    charge.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => complete.current(), SPLASH_DURATION_MS);
    return () => { clearTimeout(timer); document.body.style.overflow = overflow; if (previous instanceof HTMLElement) previous.focus({ preventScroll: true }); };
  }, []);
  return <div className={`startup-splash ${energized ? 'is-energized' : ''}`} role="dialog" aria-modal="true" aria-label="SwitchLab opening screen" onPointerMove={(event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pointer-x', `${(event.clientX - rect.width / 2) / 40}px`);
    event.currentTarget.style.setProperty('--pointer-y', `${(event.clientY - rect.height / 2) / 40}px`);
  }}>
    <div className="startup-lines" aria-hidden="true" />
    <span className="startup-edition">SWITCHLAB / HOME MENU</span>
    <div className="startup-scene">
      <div className="startup-rail rail-left" aria-hidden="true"><span className="startup-minus" /><i /><b /><span className="startup-capture" /></div>
      <div className="startup-core"><SwitchLogo size={84} /><h1>SwitchLab</h1><span>YOUR SWITCH. YOUR WAY.</span></div>
      <div className="startup-rail rail-right" aria-hidden="true"><b /><div className="startup-face-buttons"><span /><span /><span /><span /></div><i /><span /></div>
    </div>
    <div className="startup-bottom"><div className="startup-sequence" aria-hidden="true"><span><Zap />Wake</span><span><Gamepad2 />Connect</span><span><Sparkles />Play</span></div>
      <Button ref={charge} variant="ghost" className="startup-charge" aria-pressed={energized} onClick={() => setEnergized(!energized)}><Zap />{energized ? 'Neon charged' : 'Charge the neon'}</Button>
      <div className="startup-progress" role="progressbar" aria-label="Opening Home Menu"><span /></div>
    </div>
  </div>;
}