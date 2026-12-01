import { useEffect, useState } from 'react';
import { Battery, Cable, Check, Cpu, HardDrive, Home, Info, Power, RotateCcw, Wrench, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Screen = 'off' | 'nintendo' | 'home-stock' | 'rcm' | 'splash' | 'nyx' | 'task' | 'ams' | 'home-cfw' | 'error';
type Tab = 'home' | 'launch' | 'payloads' | 'tools' | 'emummc' | 'info';
type Job = 'backup' | 'partition' | 'emummc' | 'archive';
const jobs: Record<Job, string> = { backup: 'Backup eMMC  BOOT0/1 + rawnand.bin', partition: 'Partition SD card (FAT32 + emuMMC)', emummc: 'Create emuMMC (SD partition)', archive: 'Fix archive bit (SD)' };
const steps = [
  ['sd', 'Insert the microSD with the hekate pack'], ['jig', 'Slide the jig into the right rail'], ['rcm', 'Hold Volume + and press Power (RCM)'], ['usb', 'Connect the USB-C cable'],
  ['payload', 'Push hekate.bin'], ['backup', 'Back up your eMMC'], ['emummc', 'Create emuMMC'], ['cfw', 'Launch Atmosphère on emuMMC'],
] as const;

export function RcmSimulator() {
  const [sd, setSd] = useState(false);
  const [jig, setJig] = useState(false);
  const [usb, setUsb] = useState(false);
  const [vol, setVol] = useState(false);
  const [autoRcm, setAutoRcm] = useState(false);
  const [screen, setScreen] = useState<Screen>('off');
  const [tab, setTab] = useState<Tab>('home');
  const [job, setJob] = useState<Job | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('Start by inserting the microSD card, then drag the RCM jig into the right rail.');
  const [battery, setBattery] = useState(78);
  const mark = (k: string) => setDone((d) => (d.includes(k) ? d : [...d, k]));
  const fail = (msg: string, hintMsg: string) => { setMistakes((m) => m + 1); setError(msg); setScreen('error'); setHint(hintMsg); };

  useEffect(() => { if (screen === 'off') return; const t = setInterval(() => setBattery((b) => Math.max(5, b - 1)), 20000); return () => clearInterval(t); }, [screen]);
  useEffect(() => {
    if (screen === 'splash') { const t = setTimeout(() => { setScreen('nyx'); setTab('home'); }, 1400); return () => clearTimeout(t); }
    if (screen === 'nintendo') { const t = setTimeout(() => setScreen(done.includes('cfw') ? 'home-cfw' : 'home-stock'), 1600); return () => clearTimeout(t); }
    if (screen === 'ams') { const t = setTimeout(() => { setScreen('home-cfw'); mark('cfw'); setHint('Atmosphère is running on emuMMC. You finished the full practice run!'); }, 1800); return () => clearTimeout(t); }
    if (screen !== 'task' || !job) return;
    if (progress >= 100) { mark(job); setScreen('nyx'); setHint(`${jobs[job]} finished (practice). Real hardware takes 10–60 minutes.`); return; }
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 4)), 80);
    return () => clearTimeout(t);
  }, [screen, job, progress]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleSd() { if (screen !== 'off') { fail('SD card removed while powered on!', 'Never pull the SD card while the console is on — power off first.'); return; } setSd(!sd); if (!sd) { mark('sd'); setHint('SD in. Now insert the jig into the right rail.'); } }
  function insertJig() { if (jig) { setJig(false); return; } setJig(true); mark('jig'); setHint('Jig in. Hold Volume + (keep it held), then press Power.'); }
  function power() {
    if (screen !== 'off') { setScreen('off'); setVol(false); setHint('Powered off. Try another run, or use Reset to start fresh.'); return; }
    if ((jig && vol) || autoRcm) { setScreen('rcm'); mark('rcm'); setHint(autoRcm && !jig ? 'AutoRCM sent you straight into RCM — no jig needed. Connect USB and push the payload.' : 'Black screen = RCM mode. Connect the USB-C cable and push the payload.'); return; }
    setScreen('nintendo'); setMistakes((m) => m + 1);
    setHint(!jig ? 'No jig in the rail, so it booted the stock firmware. Power off and retry.' : 'Volume + was not held, so it booted normally. Power off, hold Volume +, then Power.');
  }
  function push() {
    if (screen !== 'rcm') { setHint('The console must be in RCM (black screen) before pushing a payload.'); return; }
    if (!usb) { setHint('No USB cable — connect it first.'); return; }
    mark('payload');
    if (!sd) { fail('[hekate] Failed to init SD card. Make sure it is inserted and formatted FAT32.', 'Hekate needs the SD card. Power off, insert it, and repeat.'); return; }
    setScreen('splash'); setHint('Hekate is loading. Remove the jig now if you like — it is only needed to enter RCM.');
  }
  function run(k: Job) {
    if (k === 'emummc' && !done.includes('backup')) { setMistakes((m) => m + 1); setHint('Stop — always back up your eMMC before creating emuMMC.'); return; }
    if (battery < 15) { setHint('Battery too low for a long job. Charge first.'); return; }
    setJob(k); setProgress(0); setScreen('task');
  }
  function launch(target: 'emu' | 'sys') {
    if (target === 'sys') { setMistakes((m) => m + 1); setHint('Running CFW on sysMMC while online is the fastest way to a ban. Use emuMMC.'); return; }
    if (!done.includes('emummc')) { fail('[emuMMC] No emuMMC found. Create one in emuMMC → Create emuMMC.', 'Create emuMMC first, then launch.'); return; }
    setScreen('ams');
  }
  function reset() { setSd(false); setJig(false); setUsb(false); setVol(false); setAutoRcm(false); setScreen('off'); setTab('home'); setJob(null); setDone([]); setMistakes(0); setBattery(78); setHint('Start by inserting the microSD card, then drag the RCM jig into the right rail.'); }
  const nyxTabs: [Tab, string, typeof Home][] = [['home', 'Home', Home], ['tools', 'Tools', Wrench], ['emummc', 'emuMMC', HardDrive], ['info', 'Console Info', Info]];
  const now = new Date();
  const clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  return <div className="sim">
    <div className="sim-layout">
      <div className="sim-stage">
        <div className="sim-jig-tray">{!jig && <div className="sim-jig" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', 'jig')} onClick={insertJig} role="button" aria-label="RCM jig">RCM</div>}</div>
        <div className="sim-console">
          <div className="sim-top-buttons"><span className="sim-btn-power" /><span className={`sim-btn-vol ${vol ? 'held' : ''}`} /><span className="sim-btn-vol" /></div>
          <div className="sim-tablet">
            <div className={`sim-screen s-${screen}`} aria-live="polite">
              {screen === 'off' && null}
              {screen === 'rcm' && null}
              {screen === 'nintendo' && <div className="boot-nintendo"><span className="boot-badge">Nintendo</span></div>}
              {(screen === 'home-stock' || screen === 'home-cfw') && <div className="hos">
                <div className="hos-top"><span className="hos-avatar" /><span>{clock}</span><span className="hos-bat"><Battery size={12} /> {battery}%</span></div>
                <div className="hos-tiles">{['Settings', 'eShop', 'Album', screen === 'home-cfw' ? 'Homebrew' : 'Game'].map((n, i) => <div key={n} className={`hos-tile ${i === 0 ? 'sel' : ''}`}>{n}</div>)}</div>
                <div className="hos-dock">{['News', 'eShop', 'Album', 'Controllers', 'Settings', 'Power'].map((n) => <span key={n} title={n} />)}</div>
                <small>{screen === 'home-cfw' ? 'Firmware 19.0.1 | AMS 1.8.0|E' : 'Firmware 19.0.1 (stock)'}</small>
              </div>}
              {screen === 'splash' && <div className="hk-splash"><div className="hk-logo">hekate</div><small>Loading Nyx…</small></div>}
              {screen === 'ams' && <div className="ams-splash"><div className="ams-logo">atmosphère</div><div className="sim-bar"><i className="ams-fill" /></div></div>}
              {screen === 'error' && <div className="hk-error"><X size={20} /><p>{error}</p><small>Press Power to turn off.</small></div>}
              {screen === 'task' && job && <div className="hk-task"><strong>{jobs[job]}</strong><div className="sim-bar"><i style={{ width: `${progress}%` }} /></div><span>{progress}% · {Math.round(progress * 0.29)} / 29.1 GiB</span></div>}
              {screen === 'nyx' && <div className="nyx">
                <div className="nyx-bar"><span>hekate v6.2.2 · Nyx v1.6.4</span><span>{clock} · <Battery size={11} /> {battery}%</span></div>
                <div className="nyx-tabs">{nyxTabs.map(([k, l, I]) => <button type="button" key={k} className={tab === k || (k === 'home' && (tab === 'launch' || tab === 'payloads')) ? 'on' : ''} onClick={() => setTab(k)}><I size={12} />{l}</button>)}</div>
                <div className="nyx-body">
                  {tab === 'home' && <div className="nyx-grid"><button type="button" onClick={() => setTab('launch')}>Launch</button><button type="button" onClick={() => setTab('payloads')}>Payloads</button><button type="button" onClick={() => setHint('More Configs lists extra boot entries from bootloader/ini/. None in this practice pack.')}>More Configs</button><button type="button" onClick={() => { setScreen('off'); setHint('Powered off from Nyx.'); }}><Power size={12} />Power Off</button></div>}
                  {tab === 'launch' && <div className="nyx-list"><button type="button" onClick={() => launch('emu')}>Atmosphère CFW (emuMMC)</button><button type="button" onClick={() => launch('sys')}>Atmosphère CFW (sysMMC)</button><button type="button" onClick={() => { setScreen('nintendo'); setHint('Booted stock firmware from hekate — handy for playing online safely.'); }}>Stock (sysMMC)</button><button type="button" className="nyx-back" onClick={() => setTab('home')}>Close</button></div>}
                  {tab === 'payloads' && <div className="nyx-list"><button type="button" onClick={() => setHint('Lockpick_RCM dumps your keys. Keep prod.keys private.')}>Lockpick_RCM.bin</button><button type="button" onClick={() => setHint('TegraExplorer is a file browser and script runner.')}>TegraExplorer.bin</button><button type="button" className="nyx-back" onClick={() => setTab('home')}>Close</button></div>}
                  {tab === 'tools' && <div className="nyx-grid"><button type="button" onClick={() => run('backup')}>Backup eMMC{done.includes('backup') && <Check size={12} />}</button><button type="button" onClick={() => run('partition')}>Partition SD{done.includes('partition') && <Check size={12} />}</button><button type="button" onClick={() => run('archive')}>Fix Archive Bit{done.includes('archive') && <Check size={12} />}</button><button type="button" onClick={() => { setAutoRcm(!autoRcm); setHint(!autoRcm ? 'AutoRCM ON: the console always boots to RCM. Without a payload sender it looks dead — keep a charger/dongle handy.' : 'AutoRCM OFF: normal boot restored.'); }}>AutoRCM: {autoRcm ? 'ON' : 'OFF'}</button></div>}
                  {tab === 'emummc' && <div className="nyx-grid"><button type="button" onClick={() => run('emummc')}>Create emuMMC{done.includes('emummc') && <Check size={12} />}</button><button type="button" disabled={!done.includes('emummc')} onClick={() => setHint('emuMMC is enabled: SD partition, sector 0x22000.')}>Change emuMMC</button><div className="nyx-status">{done.includes('emummc') ? 'Enabled · SD Partition' : 'Disabled'}</div></div>}
                  {tab === 'info' && <dl className="nyx-info"><dt>SoC</dt><dd>Tegra X1 (T210, Erista)</dd><dt>Burnt fuses</dt><dd>14 (HOS 19.0.0+)</dd><dt>SD</dt><dd>{sd ? '128 GB · FAT32' : 'Not detected'}</dd><dt>Battery</dt><dd>{battery}% · 4024 mV</dd><dt>AutoRCM</dt><dd>{autoRcm ? 'Enabled' : 'Disabled'}</dd></dl>}
                </div>
              </div>}
            </div>
            <div className={`sim-rail ${jig ? 'has-jig' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!jig) insertJig(); }} aria-label="Right Joy-Con rail">{jig ? 'JIG' : ''}</div>
          </div>
          <div className="sim-bottom"><span className={`sim-sd ${sd ? 'in' : ''}`}>microSD</span><span className={`sim-usb ${usb ? 'in' : ''}`}>USB-C</span></div>
        </div>
      </div>
      <ol className="sim-steps" aria-label="Practice checklist">{steps.map(([k, l]) => <li key={k} className={done.includes(k) ? 'ok' : ''}>{done.includes(k) ? <Check size={13} /> : <span />}{l}</li>)}
        <li className="sim-score"><Cpu size={13} />Mistakes: {mistakes}</li></ol>
    </div>
    <div className="sim-controls">
      <Button variant="outline" onClick={toggleSd}><HardDrive />{sd ? 'Remove SD' : 'Insert SD'}</Button>
      <Button variant="outline" onClick={insertJig}>{jig ? 'Remove jig' : 'Insert jig'}</Button>
      <Button variant={vol ? 'default' : 'outline'} aria-pressed={vol} onClick={() => setVol(!vol)}>{vol ? 'Holding Volume +' : 'Hold Volume +'}</Button>
      <Button variant="outline" onClick={power}><Power />Power</Button>
      <Button variant={usb ? 'default' : 'outline'} aria-pressed={usb} onClick={() => { setUsb(!usb); if (!usb) mark('usb'); }}><Cable />{usb ? 'USB connected' : 'Connect USB'}</Button>
      <Button onClick={push} disabled={screen !== 'rcm'}>Push payload</Button>
      <Button variant="ghost" onClick={reset}><RotateCcw />Reset</Button>
    </div>
    <p className="tool-status" role="status">{hint}</p>
    <p className="tool-note">Practice simulator only. It never talks to a real console; version numbers and menus mirror hekate/Nyx and Atmosphère for familiarity.</p>
  </div>;
}
