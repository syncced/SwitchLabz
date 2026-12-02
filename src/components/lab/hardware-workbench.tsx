import { useState } from 'react';
import { Battery, Check, Cpu, Flame, Microscope, Power, RotateCcw, Shield, Thermometer, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { emptyWorkbench, solderPoints, solderPracticeError, workbenchReady, type SolderPoint, type WorkbenchState } from '@/lib/rcm-simulator';
import { RcmSimulator } from './rcm-simulator';

const coordinates: Record<SolderPoint, [number, number]> = { '3.3V': [550, 93], CLK: [538, 153], CMD: [568, 153], DAT0: [600, 153], SP1: [332, 211], SP2: [368, 211] };
const sampleReadings: Record<SolderPoint, string> = { '3.3V': '0.480', CLK: '0.612', CMD: '0.574', DAT0: '0.521', SP1: '0.438', SP2: '0.441' };
type Tool = 'select' | 'solder' | 'meter';

export function HardwareWorkbench() {
  const [model, setModel] = useState<'v2' | 'lite' | 'oled'>('oled');
  const [state, setState] = useState<WorkbenchState>({ ...emptyWorkbench });
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState<Tool>('select');
  const [temperature, setTemperature] = useState(330);
  const [point, setPoint] = useState<SolderPoint>('3.3V');
  const [reading, setReading] = useState('— — —');
  const [message, setMessage] = useState('Battery connected. Disconnect the virtual battery before work.');
  const [warning, setWarning] = useState(false);
  const [shorted, setShorted] = useState(false);
  const [booted, setBooted] = useState(false);
  const report = (text: string, bad = false) => { setMessage(text); setWarning(bad); };
  const reset = () => { setState({ ...emptyWorkbench }); setTool('select'); setReading('— — —'); setShorted(false); setWarning(false); setMessage('Battery connected. Disconnect the virtual battery before work.'); };
  function probe(p: SolderPoint) {
    setPoint(p);
    if (tool === 'solder') {
      const issue = solderPracticeError(state, temperature);
      if (issue) { setReading('WARN'); report(issue, true); return; }
      setState((s) => ({ ...s, soldered: [...new Set([...s.soldered, p])], tested: s.tested.filter((v) => v !== p), insulated: false }));
      report(`${p}: virtual joint added. Change to the diode meter to check it.`);
    } else if (tool === 'meter') {
      if (!state.disconnected) { report('Disconnect the battery for this unpowered diode-mode exercise.', true); setReading('WARN'); return; }
      if (shorted) { setReading('0.000'); report('Short-circuit warning: virtual solder bridge detected. Clear the bridge and retest all joints.', true); return; }
      if (!state.soldered.includes(p)) { setReading('OL'); report(`${p}: open virtual joint. Solder it before testing.`, true); return; }
      setReading(sampleReadings[p]);
      setState((s) => ({ ...s, tested: [...new Set([...s.tested, p])] }));
      report(`${p}: ${sampleReadings[p]} V, sample diode reading. This is not a real-board pass criterion.`);
    } else report(`${p} selected. Pick the iron or multimeter for this virtual pad.`);
  }
  function step(k: 'flux' | 'aligned' | 'insulated') {
    if (!state.disconnected) { report('Disconnect the battery first.', true); return; }
    if (k === 'aligned' && !state.flux) { report('Apply flux before aligning the flex.', true); return; }
    if (k === 'insulated' && !solderPoints.every((p) => state.tested.includes(p))) { report('Check all six virtual joints before adding Kapton.', true); return; }
    setState((s) => ({ ...s, [k]: true }));
    report(k === 'flux' ? 'Flux applied. Align the model-specific flex.' : k === 'aligned' ? 'Flex aligned. Select the iron and each virtual pad.' : 'Kapton applied. The practice assembly is ready for reconnection.');
  }
  if (booted) return <RcmSimulator initialHekate hardwareModel={model} />;
  return <div className="hardware-workbench">
    <div className="workbench-heading"><div className="mode-segment" role="group" aria-label="Hard-mod model">{(['v2', 'lite', 'oled'] as const).map((m) => <Button key={m} variant={model === m ? 'default' : 'ghost'} aria-pressed={model === m} onClick={() => { setModel(m); reset(); }}>{m === 'v2' ? 'Switch V2' : m === 'lite' ? 'Switch Lite' : 'Switch OLED'}</Button>)}</div><span><Microscope />Schematic microscope</span></div>
    <div className={`pcb-stage ${warning ? 'pcb-warning' : ''}`}>
      <div className="pcb-toolbar"><Button variant="ghost" size="icon" title="Zoom out" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, z - .25))}><ZoomOut /></Button><span>{Math.round(zoom * 100)}%</span><Button variant="ghost" size="icon" title="Zoom in" aria-label="Zoom in" disabled={zoom >= 1.5} onClick={() => setZoom((z) => Math.min(1.5, z + .25))}><ZoomIn /></Button><Button variant="ghost" size="icon" title="Reset workbench" aria-label="Reset workbench" onClick={reset}><RotateCcw /></Button></div>
      <div className="pcb-board" style={{ transform: `scale(${zoom})` }}>
        <svg viewBox="0 0 720 360" className={`pcb-art pcb-${model}`} role="img" aria-label={`${model.toUpperCase()} representative circuit board, not a real soldering map`}>
          <path d="M48 22H655l20 18v250l-28 25H464v21H95l-30-25H35V63Z" className="pcb-substrate" />
          <path d="M52 30h590v276H78l-35-26V60Z" className="pcb-trace-outline" />
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${100 + i * 22} 40v${30 + i % 3 * 7}l20 20v24M${92 + i * 27} 296v-20l15-15v-23`} className="pcb-trace" />)}
          {[[62, 51], [649, 52], [65, 283], [647, 282]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="10" className="pcb-screw-ring" /><circle cx={x} cy={y} r="5" className="pcb-hole" /></g>)}
          <rect x="92" y="87" width="130" height="142" rx="5" className="pcb-shield" /><path d="M101 96h112v124H101Z" className="pcb-shield-inner" />
          <text x="157" y="157" className="pcb-printed">RF SHIELD</text>
          <rect x="268" y="96" width="159" height="155" rx="3" className="pcb-chip-frame" /><rect x="285" y="113" width="125" height="117" rx="2" className="pcb-chip" />
          <text x="347" y="154" className="pcb-chip-label">NVIDIA</text><text x="347" y="177" className="pcb-chip-label">TEGRA</text><text x="347" y="194" className="pcb-small-label">{model === 'v2' ? 'MARIKO / T210B01' : model === 'oled' ? 'HEG PRACTICE' : 'HDH PRACTICE'}</text>
          <rect x="278" y="42" width="67" height="31" className="pcb-chip" /><rect x="354" y="42" width="67" height="31" className="pcb-chip" />
          <rect x="493" y="56" width="118" height="160" rx="4" className="pcb-shield" /><rect x="507" y="113" width="91" height="75" className="pcb-chip" /><text x="551" y="143" className="pcb-chip-label">eMMC</text>
          <rect x="203" y="270" width="90" height="30" className="pcb-connector" /><rect x="314" y="286" width="53" height="28" className="pcb-connector" /><rect x="454" y="263" width="72" height="29" className="pcb-connector" />
          {Array.from({ length: 35 }, (_, i) => <g key={i}><rect x={84 + i % 10 * 52} y={65 + Math.floor(i / 10) * 64} width="6" height="12" className="pcb-component" /><rect x={94 + i % 10 * 52} y={65 + Math.floor(i / 10) * 64} width="5" height="12" className="pcb-component-metal" /></g>)}
          {state.aligned && <path d="M560 93v143H384l-17-24h-37l-14 42h-68v31" className="pcb-flex" />}
          {state.flux && solderPoints.map((p) => { const [x, y] = coordinates[p]; return <circle key={p} cx={x} cy={y} r="12" className="pcb-flux" />; })}
          {state.insulated && <path d="M313 192h74v48h-74ZM529 77h88v90h-88Z" className="pcb-kapton" />}
          <text x="430" y="328" className="pcb-small-label">REPRESENTATIVE LAYOUT · NOT A SOLDER MAP</text>
        </svg>
        {solderPoints.map((p) => { const [x, y] = coordinates[p]; return <Button key={p} variant="ghost" className={`pcb-point ${state.soldered.includes(p) ? 'soldered' : ''} ${state.tested.includes(p) ? 'tested' : ''} ${point === p ? 'selected' : ''}`} style={{ left: `${x / 720 * 100}%`, top: `${y / 360 * 100}%` }} aria-label={`Virtual pad ${p}`} title={`${p} · representative position`} onClick={() => probe(p)}><span /><b>{p}</b></Button>; })}
        <Button variant="ghost" className={`pcb-battery ${state.disconnected ? 'disconnected' : ''}`} onClick={() => { if (!state.disconnected) { setState((s) => ({ ...s, disconnected: true })); report('Battery disconnected. Apply flux.'); } else report('Leave the battery disconnected until every joint is tested and insulated.'); }} aria-label="Disconnect virtual battery"><Battery /><span>{state.disconnected ? 'BATTERY DISCONNECTED' : 'DISCONNECT BATTERY'}</span></Button>
      </div>
      <span className="pcb-caption">{model === 'oled' ? 'HEG-001' : model === 'lite' ? 'HDH-001' : 'HAC-001(-01)'} · Picofly / Instinct-NX practice</span>
    </div>
    <div className="workbench-instruments"><div className="diode-meter"><span>VIRTUAL DIODE METER</span><strong>{reading}<small>{/^[0-9]/.test(reading) ? ' V' : ''}</small></strong><span>{point} → GND · sample only</span></div><label className="iron-control"><span><Thermometer />Virtual iron <b>{temperature}°C</b></span><input aria-label="Virtual iron temperature" type="range" min="280" max="420" step="10" value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} /></label></div>
    <div className="workbench-actions"><Button variant={state.flux ? 'default' : 'outline'} onClick={() => step('flux')}><Flame />Apply flux</Button><Button variant={state.aligned ? 'default' : 'outline'} onClick={() => step('aligned')}><Cpu />Align flex</Button><Button variant={tool === 'solder' ? 'default' : 'outline'} aria-pressed={tool === 'solder'} onClick={() => setTool('solder')}>Iron</Button><Button variant={tool === 'meter' ? 'default' : 'outline'} aria-pressed={tool === 'meter'} onClick={() => setTool('meter')}>Diode meter</Button><Button variant="outline" onClick={() => { setShorted(!shorted); setState((s) => ({ ...s, tested: [], insulated: false })); report(shorted ? 'Virtual solder bridge cleared. Retest every point.' : 'Virtual solder bridge added for fault practice. Use the diode meter.', !shorted); }}>{shorted ? 'Clear bridge fault' : 'Practise bridge fault'}</Button><Button variant={state.insulated ? 'default' : 'outline'} onClick={() => step('insulated')}><Shield />Kapton tape</Button><Button disabled={!workbenchReady(state, shorted)} onClick={() => setBooted(true)}><Power />Reconnect & boot</Button></div>
    <p className={`sim-hint ${warning ? 'workbench-alert' : ''}`} role="status"><InfoIcon warning={warning} /><span>{message}</span></p>
    <div className="workbench-progress"><span><Check />Joints {state.soldered.length}/6</span><span><Check />Checks {state.tested.length}/6</span><span><Shield />{state.insulated ? 'Insulated' : 'Uninsulated'}</span></div>
    <p className="sim-disclaimer">Teaching schematic, not a PCB reference. Pad locations, meter values and heat warnings are illustrative. Real installation requires model-specific documentation and microsoldering experience.</p>
  </div>;
}
function InfoIcon({ warning }: { warning: boolean }) { return warning ? <Flame /> : <Microscope />; }
