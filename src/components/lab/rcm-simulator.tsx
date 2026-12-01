import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Stage = 'off' | 'rcm' | 'normal-boot' | 'hekate' | 'tools' | 'emummc' | 'running' | 'cfw';
const tasks = { backup: 'Backing up eMMC (BOOT0/1 + rawnand)', emummc: 'Creating emuMMC partition', autorcm: 'Toggling AutoRCM' } as const;

export function RcmSimulator() {
  const [jig, setJig] = useState(false);
  const [vol, setVol] = useState(false);
  const [stage, setStage] = useState<Stage>('off');
  const [task, setTask] = useState<keyof typeof tasks | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [hint, setHint] = useState('Step 1: drag the RCM jig into the right rail (or press “Insert jig”).');
  useEffect(() => {
    if (stage !== 'running' || !task) return;
    if (progress >= 100) { setDone((d) => [...new Set([...d, task])]); setStage(task === 'emummc' ? 'emummc' : 'tools'); setHint(`${tasks[task]} complete (practice). On real hardware this takes much longer.`); return; }
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 5)), 90);
    return () => clearTimeout(t);
  }, [stage, task, progress]);
  function insert() { if (stage !== 'off') return; setJig(true); setHint('Step 2: hold Volume + then press Power.'); }
  function power() {
    if (stage !== 'off') { setStage('off'); setHint('Console off. Insert the jig and hold Volume + then press Power.'); return; }
    if (jig && vol) { setStage('rcm'); setHint('Black screen = RCM. Step 3: push the payload over USB.'); }
    else { setStage('normal-boot'); setHint(jig ? 'You pressed Power without holding Volume +, so it booted normally. Power off and retry.' : 'No jig in the rail, so it booted normally. Power off and retry.'); }
  }
  function inject() { if (stage !== 'rcm') return; setStage('hekate'); setHint('Hekate loaded. Back up your eMMC first: Tools → Backup eMMC.'); }
  function run(k: keyof typeof tasks) { setTask(k); setProgress(0); setStage('running'); }
  function reset() { setJig(false); setVol(false); setStage('off'); setTask(null); setDone([]); setHint('Step 1: drag the RCM jig into the right rail (or press “Insert jig”).'); }
  return <div className="sim">
    <div className="sim-stage">
      <div className="sim-jig-tray">{!jig && <div className="sim-jig" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', 'jig')} aria-label="RCM jig">RCM JIG</div>}</div>
      <div className="sim-tablet">
        <div className="sim-vol" aria-hidden><span className={vol ? 'held' : ''}>+</span><span>−</span></div>
        <div className={`sim-screen s-${stage}`} aria-live="polite">
          {stage === 'off' && <span className="sim-dim">Powered off</span>}
          {stage === 'normal-boot' && <span>NINTENDO SWITCH — normal boot</span>}
          {stage === 'rcm' && <span className="sim-dim">(black screen — RCM)</span>}
          {stage === 'running' && task && <div className="sim-progress"><strong>{tasks[task]}</strong><div className="sim-bar"><i style={{ width: `${progress}%` }} /></div><span>{progress}%</span></div>}
          {stage === 'cfw' && <span>Atmosphère booted on emuMMC (practice)</span>}
          {(stage === 'hekate' || stage === 'tools' || stage === 'emummc') && <div className="hk">
            <div className="hk-bar">hekate · {stage === 'hekate' ? 'Home' : stage === 'tools' ? 'Tools' : 'emuMMC'}</div>
            {stage === 'hekate' && <div className="hk-row"><button type="button" onClick={() => setStage('tools')}>Tools</button><button type="button" onClick={() => setStage('emummc')}>emuMMC</button><button type="button" disabled={!done.includes('emummc')} onClick={() => { setStage('cfw'); setHint('You booted CFW (emuMMC). Practice complete!'); }}>Launch CFW</button></div>}
            {stage === 'tools' && <div className="hk-row"><button type="button" onClick={() => run('backup')}>Backup eMMC{done.includes('backup') ? ' ✓' : ''}</button><button type="button" onClick={() => run('autorcm')}>AutoRCM{done.includes('autorcm') ? ' ✓' : ''}</button><button type="button" onClick={() => setStage('hekate')}>Back</button></div>}
            {stage === 'emummc' && <div className="hk-row"><button type="button" disabled={!done.includes('backup')} onClick={() => run('emummc')}>Create emuMMC{done.includes('emummc') ? ' ✓' : ''}</button><button type="button" onClick={() => setStage('hekate')}>Back</button></div>}
            {stage === 'emummc' && !done.includes('backup') && <small>Back up your eMMC first.</small>}
          </div>}
        </div>
        <div className={`sim-rail ${jig ? 'has-jig' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); insert(); }} aria-label="Right Joy-Con rail">{jig ? 'JIG' : 'RIGHT RAIL'}</div>
      </div>
    </div>
    <div className="sim-controls">
      <Button variant="outline" onClick={insert} disabled={jig || stage !== 'off'}>Insert jig</Button>
      <Button variant={vol ? 'default' : 'outline'} aria-pressed={vol} onClick={() => setVol(!vol)}>{vol ? 'Holding Volume +' : 'Hold Volume +'}</Button>
      <Button variant="outline" onClick={power}>Power</Button>
      <Button onClick={inject} disabled={stage !== 'rcm'}>Push payload</Button>
      <Button variant="ghost" onClick={reset}><RotateCcw />Reset</Button>
    </div>
    <p className="tool-status" role="status">{hint}</p>
    <p className="tool-note">This is a practice simulator only. It does not talk to any console.</p>
  </div>;
}
