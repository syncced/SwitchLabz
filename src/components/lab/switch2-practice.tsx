import { useState } from 'react';
import { Check, Code2, Laptop, Power, Terminal, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { switch2PracticeCompatibility } from '@/lib/rcm-simulator';
import { SwitchSandbox } from './switch-sandbox';

export function Switch2Practice() {
  const [firmware, setFirmware] = useState('23.0.1');
  const [bootstrap, setBootstrap] = useState(false);
  const [host, setHost] = useState(false);
  const [network, setNetwork] = useState(false);
  const [session, setSession] = useState(false);
  const [sandbox, setSandbox] = useState(false);
  const [status, setStatus] = useState('Check the documented firmware before starting the virtual session.');
  const compatibility = switch2PracticeCompatibility(firmware);
  function reset() { setBootstrap(false); setHost(false); setNetwork(false); setSession(false); setSandbox(false); setStatus('Rebooted: tethered userland session ended. The entry point must be run again.'); }
  if (sandbox) return <div className="switch2-sandbox"><div className="workbench-heading"><span>Switch 2 · illustrative userland sandbox</span><Button variant="outline" onClick={reset}><Power />Reboot session</Button></div><SwitchSandbox mode="switch2" /></div>;
  return <div className="ns2-practice">
    <div className="ns2-top"><span className="ns2-console-name">Nintendo Switch <b>2</b></span><label>System software<select className="field-input" aria-label="Switch 2 firmware" value={firmware} onChange={(e) => { setFirmware(e.target.value); reset(); }}><option>23.0.1</option><option>23.5.0</option><option>22.0.0</option></select></label></div>
    <div className="ns2-devices"><div className="ns2-device"><Joycon2 side="left" /><div className="ns2-screen"><div className="smilebasic-bar">SmileBASIC 4.4.9</div><div className="smilebasic-code"><span>DIRECT MODE</span><code>{bootstrap ? 'NS2 bootstrap prepared\n> Ready for virtual host' : 'SmileBASIC editor\n> Bootstrap not prepared'}</code><b>{session ? 'FS DEMONSTRATION COMPLETE' : network ? 'HOST REACHABLE' : 'SESSION NOT CONNECTED'}</b></div></div><Joycon2 side="right" /></div><div className="ns2-link"><Wifi /><span>{network ? 'Virtual LAN ready' : 'No virtual LAN'}</span></div><div className="ns2-terminal"><div><Laptop />PC · Node.js 22+<span>SIMULATED</span></div><pre>{host ? '$ node doctor.cjs\n[ok] Virtual setup check\n$ node run.cjs\n' : '$ node --version\nv22.x (sample)\n'}{host && (session ? '[ok] FS demo returned sample results\n[ok] No persistence installed' : network ? '[ok] Virtual peer reached\nWaiting for demonstration…' : 'Waiting for virtual console…')}</pre></div></div>
    <div className={`ns2-compatibility ${compatibility === 'documented' ? 'documented' : ''}`}><Code2 /><span>{compatibility === 'documented' ? 'Documented research target: 23.0.1 + SmileBASIC 4.4.9.' : compatibility === 'patched' ? '23.5.0: OS escape reported patched. This practice session is blocked.' : 'Other versions are unverified by the reference project. This practice session is blocked.'}</span></div>
    <div className="ns2-steps">{[{ label: 'Prepare bootstrap', done: bootstrap, icon: Code2, action: () => { setBootstrap(true); setStatus('Virtual bootstrap prepared. No code was transferred to hardware. Start the virtual PC host.'); }, disabled: compatibility !== 'documented' }, { label: 'Start virtual host', done: host, icon: Terminal, action: () => { setHost(true); setStatus('Virtual Node host ready. Match the console and PC network.'); }, disabled: !bootstrap }, { label: 'Connect virtual LAN', done: network, icon: Wifi, action: () => { setNetwork(true); setStatus('Virtual LAN ready. Run the filesystem demonstration.'); }, disabled: !host }, { label: 'Run FS demo', done: session, icon: Check, action: () => { setSession(true); setStatus('Practice FS demo completed. No kernel CFW or persistence. You can open an illustrative userland sandbox.'); }, disabled: !network }].map(({ label, done, icon: Icon, action, disabled }) => <Button key={label} variant={done ? 'default' : 'outline'} disabled={disabled} onClick={action}><Icon />{label}</Button>)}</div>
    <div className="ns2-bottom"><p role="status">{status}</p>{session && <Button onClick={() => setSandbox(true)}>Open userland sandbox</Button>}<Button variant="ghost" onClick={reset}><Power />Reboot</Button></div>
    <p className="sim-disclaimer">Research demonstration only. No actual host, Wi-Fi connection, exploit or CFW is launched. Original-Switch homebrew and Tesla are not supported in this Switch 2 mode. <a href="https://github.com/mhzsajan/ns2jb" target="_blank" rel="noreferrer">Reference project</a></p>
  </div>;
}

/** Joy-Con 2 front face: black shell, coloured stick rings and inner rail accent, asymmetric controls and the right-hand C button. */
function Joycon2({ side }: { side: 'left' | 'right' }) {
  const stick = <span className="j2-stick"><span /></span>;
  const four = (labels: readonly string[]) => <span className="j2-four">{labels.map((l) => <span key={l}>{l}</span>)}</span>;
  return <div className={`ns2-joycon ${side}`} aria-hidden="true">
    {side === 'left' ? <><span className="j2-minus" />{stick}{four(['▲', '▶', '▼', '◀'])}<span className="j2-capture" /></>
      : <><span className="j2-plus" />{four(['X', 'A', 'B', 'Y'])}<span className="j2-c">C</span>{stick}<span className="j2-home" /></>}
  </div>;
}
