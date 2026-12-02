import { useState } from 'react';
import { Cpu, Gamepad2, Usb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RcmSimulator } from './rcm-simulator';
import { HardwareWorkbench } from './hardware-workbench';
import { Switch2Practice } from './switch2-practice';

export function SimulatorWorkstation() {
  const [mode, setMode] = useState<'v1' | 'hardware' | 'switch2'>('v1');
  return <div className="simulator-workstation">
    <div className="simulator-mode-tabs" role="tablist" aria-label="Simulator console path">{[{ id: 'v1', label: 'Unpatched V1', sub: 'RCM / Hekate', icon: Usb }, { id: 'hardware', label: 'V2 · Lite · OLED', sub: 'Hardware workbench', icon: Cpu }, { id: 'switch2', label: 'Switch 2', sub: 'ns2jb research', icon: Gamepad2 }].map(({ id, label, sub, icon: Icon }) => <Button variant="ghost" role="tab" aria-selected={mode === id} aria-controls={`practice-${id}`} id={`mode-${id}`} key={id} onClick={() => setMode(id as typeof mode)}><Icon /><span><strong>{label}</strong><small>{sub}</small></span></Button>)}</div>
    <div key={mode} role="tabpanel" id={`practice-${mode}`} aria-labelledby={`mode-${mode}`}>
      {mode === 'v1' ? <RcmSimulator /> : mode === 'hardware' ? <HardwareWorkbench /> : <Switch2Practice />}
    </div>
  </div>;
}
