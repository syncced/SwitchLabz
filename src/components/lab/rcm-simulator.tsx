import { useEffect, useRef, useState } from 'react';
import { Battery, Cable, Check, ChevronRight, Cpu, Download, FolderOpen, Gamepad2, HardDrive, Home, Images, Info, LoaderCircle, Power, RotateCcw, Settings, Shield, ShoppingBag, Usb, Wifi, Wrench, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { simulatedBootMode, simulatedPayloadError } from '@/lib/rcm-simulator';
import { SwitchSandbox } from './switch-sandbox';

type Screen = 'off' | 'nintendo' | 'home-stock' | 'rcm' | 'splash' | 'nyx' | 'task' | 'ams' | 'home-cfw' | 'error';
type Tab = 'home' | 'launch' | 'payloads' | 'tools' | 'emummc' | 'info' | 'options' | 'usb';
type Job = 'backup' | 'partition' | 'emummc' | 'archive' | 'verify';
const jobs: Record<Job, { name: string; size: string }> = {
  backup: { name: 'Backup eMMC BOOT0 & BOOT1 + RAW GPP', size: '29.1 GiB' },
  partition: { name: 'Partition Manager · SD card', size: '128 GiB' },
  emummc: { name: 'Create emuMMC · SD Partition', size: '29.1 GiB' },
  archive: { name: 'Archive Bit · Fix SD filesystem', size: '1,204 files' },
  verify: { name: 'Verify backup · eMMC RAW GPP', size: '29.1 GiB' },
};
const steps = [['sd', 'microSD inserted'], ['jig', 'RCM jig inserted'], ['rcm', 'Entered RCM'], ['usb', 'USB-C connected'], ['payload', 'Hekate loaded'], ['backup', 'eMMC backed up'], ['emummc', 'emuMMC created'], ['cfw', 'CFW launched']] as const;
const homeTiles = [{ label: 'Launch', icon: Power, tab: 'launch' }, { label: 'More Configs', icon: FolderOpen, tab: 'options' }, { label: 'Payloads', icon: Download, tab: 'payloads' }, { label: 'emuMMC', icon: HardDrive, tab: 'emummc' }] as const;

export function RcmSimulator({ initialHekate = false, hardwareModel = 'v1' }: { initialHekate?: boolean; hardwareModel?: 'v1' | 'v2' | 'lite' | 'oled' }) {
  const [sd, setSd] = useState(initialHekate);
  const [jig, setJig] = useState(false);
  const [usb, setUsb] = useState(false);
  const [vol, setVol] = useState(false);
  const [autoRcm, setAutoRcm] = useState(false);
  const [screen, setScreen] = useState<Screen>(initialHekate ? 'nyx' : 'off');
  const [tab, setTab] = useState<Tab>('home');
  const [job, setJob] = useState<Job | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState<string[]>(initialHekate ? ['sd', 'payload'] : []);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('Insert the virtual microSD, then the jig. Hold Volume + and press Power.');
  const [confirm, setConfirm] = useState<'partition' | 'autorcm' | null>(null);
  const [cfwTarget, setCfwTarget] = useState<'emu' | 'sys'>('emu');
  const [clock, setClock] = useState('');
  const [scale, setScale] = useState(0);
  const [inspectRail, setInspectRail] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const mark = (k: string) => setDone((d) => d.includes(k) ? d : [...d, k]);
  const modchip = hardwareModel !== 'v1';

  useEffect(() => {
    const node = screenRef.current;
    if (!node) return;
    const resize = () => setScale(node.clientWidth / 800);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    tick();
    const timer = setInterval(tick, 1000);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (screen === 'splash') { const t = setTimeout(() => { setScreen('nyx'); setTab('home'); }, 1000); return () => clearTimeout(t); }
    if (screen === 'nintendo') { const t = setTimeout(() => setScreen('home-stock'), 1300); return () => clearTimeout(t); }
    if (screen === 'ams') { const t = setTimeout(() => { setScreen('home-cfw'); mark('cfw'); setHint(`Practice complete: Atmosphère on ${cfwTarget === 'emu' ? 'emuMMC' : 'sysMMC'}. No real console was modified.`); }, 1500); return () => clearTimeout(t); }
    if (screen !== 'task' || !job) return;
    if (progress >= 100) {
      mark(job); setScreen('nyx');
      setHint(`${jobs[job].name} complete in practice. Real backups take much longer; keep a verified copy off the SD card.`);
      return;
    }
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 5)), 100);
    return () => clearTimeout(t);
  }, [screen, job, progress, cfwTarget]);

  function toggleSd() {
    if (screen !== 'off') { setHint('Power off before changing the virtual SD card.'); return; }
    setSd(!sd);
    if (!sd) { mark('sd'); setHint('FAT32 microSD inserted. Insert the jig into the right rail.'); }
  }
  function insertJig() {
    setJig(!jig);
    if (!jig) { mark('jig'); setHint('Right-rail jig inserted. Hold Volume +, then press Power.'); }
  }
  function power() {
    if (screen !== 'off') { setScreen('off'); setVol(false); setConfirm(null); setHint('Powered off.'); return; }
    if (modchip) { if (sd) { setScreen('splash'); setHint('Virtual modchip boot: Hekate loaded from the SD pack.'); } else { setError('Missing virtual SD pack.'); setScreen('error'); } return; }
    if (simulatedBootMode(jig, vol, autoRcm) === 'rcm') {
      setScreen('rcm'); mark('rcm');
      setHint('RCM has a completely black screen, not a logo. Connect virtual USB-C and send hekate.bin.');
    } else { setScreen('nintendo'); setHint('Normal stock boot. For manual RCM, power off and use both the jig and Volume +.'); }
  }
  function push() {
    const problem = simulatedPayloadError(screen === 'rcm', usb, sd);
    if (problem) {
      setHint(problem);
      if (screen === 'rcm' && usb && !sd) { setError(problem); setScreen('error'); }
      return;
    }
    mark('payload'); setScreen('splash'); setVol(false);
    setHint('Practice payload sent. Loading Nyx from the virtual SD pack. The jig can now be removed.');
  }
  function run(k: Job) {
    if (k === 'emummc' && !done.includes('partition')) { setHint('For this SD-partition path, first use Tools → Partition SD Card.'); return; }
    setJob(k); setProgress(0); setScreen('task'); setConfirm(null);
  }
  function launch(target: 'emu' | 'sys') {
    if (target === 'emu' && !done.includes('emummc')) { setHint('No emuMMC found. Create an SD-partition emuMMC first.'); return; }
    setCfwTarget(target); setScreen('ams');
    if (target === 'sys') setHint('Practice sysMMC boot. On real hardware, CFW does not guarantee online safety; keep clean stock and modified environments separate.');
  }
  function reset() {
    setSd(initialHekate); setJig(false); setUsb(false); setVol(false); setAutoRcm(false); setScreen(initialHekate ? 'nyx' : 'off'); setTab('home'); setJob(null); setDone(initialHekate ? ['sd', 'payload'] : []); setProgress(0); setConfirm(null); setError('');
    setExpanded(false); setHint(modchip ? 'Virtual modchip setup ready. Back up eMMC before creating emuMMC.' : 'Insert the virtual microSD, then the jig. Hold Volume + and press Power.');
  }
  const tabs: [Tab, string][] = [['home', 'Home'], ['tools', 'Tools'], ['info', 'Console Info'], ['options', 'Options']];
  const menuButton = (label: string, action: () => void, Icon = Wrench, disabled = false) => <Button variant="ghost" className="nyx-action" disabled={disabled} onClick={action}><Icon /><span>{label}</span><ChevronRight /></Button>;

  if (expanded && screen === 'home-cfw') return <div className="expanded-sandbox"><div className="workbench-heading"><span>Modded Switch OS · browser practice</span><Button variant="outline" onClick={() => setExpanded(false)}>Tablet view</Button></div><SwitchSandbox /><p className="sim-disclaimer">Interactive browser sandbox. No real files, firmware or console settings are changed.</p></div>;

  return <div className="sim">
    <div className="sim-session"><span><span className="sim-led" />{modchip ? `${hardwareModel.toUpperCase()} · modchip practice` : 'V1 · Erista / T210'}</span><span className="sim-session-state">{screen === 'rcm' ? 'RCM · black screen' : screen === 'off' ? 'Powered off' : 'Practice session'}</span>{screen === 'home-cfw' ? <Button variant="outline" className="rail-inspect-control" onClick={() => setExpanded(true)}>Expand OS sandbox</Button> : !modchip && <Button variant="ghost" onClick={() => setInspectRail(!inspectRail)} className="rail-inspect-control">Rail detail</Button>}<Button variant="ghost" size="icon" onClick={reset} aria-label="Reset practice" title="Reset practice"><RotateCcw /></Button></div>
    <div className="sim-layout">
      <div className="sim-stage">
        <div className="sim-console">
          <div className="sim-top-buttons">
            <Button variant="ghost" className="sim-hardware-power" aria-label="Console Power button" title="Power" onClick={power}><Power /></Button>
            <Button variant="ghost" className={`sim-hardware-volume ${vol ? 'held' : ''}`} aria-label="Console Volume + button" aria-pressed={vol} title="Hold Volume +" onClick={() => setVol(!vol)}>+</Button>
            <span className="sim-hardware-minus">−</span><span className="sim-vent" /><span className="sim-headphone" />
          </div>
          <div className="sim-tablet">
            <div className="sim-left-rail" />
            <div className="sim-bezel">
              <div className={`sim-screen s-${screen}`} ref={screenRef} aria-label="Virtual Switch display">
                <div className="sim-display" style={{ transform: `scale(${scale})` }}>
                  {screen === 'nintendo' && <div className="boot-nintendo"><span className="boot-badge">Nintendo</span></div>}
                  {screen === 'home-cfw' && <SwitchSandbox />}
                  {screen === 'home-stock' && <div className="hos">
                    <div className="hos-top"><span className="hos-avatar"><Gamepad2 /></span><span>{clock}</span><Wifi /><span className="hos-bat">78% <Battery /></span></div>
                    <div className="hos-game-name">Nintendo Switch</div>
                    <div className="hos-tiles">{[{ name: 'Homebrew', icon: Cpu }, { name: 'Album', icon: Images }, { name: 'Nintendo eShop', icon: ShoppingBag }, { name: 'Controllers', icon: Gamepad2 }].map(({ name, icon: Icon }, i) => <div key={name} className={`hos-tile hos-art-${i} ${i === 0 ? 'sel' : ''}`}><Icon /><span>{name}</span></div>)}</div>
                    <div className="hos-dock">{[Info, ShoppingBag, Images, Gamepad2, Settings, Power].map((Icon, i) => <span key={i}><Icon /></span>)}</div>
                    <div className="hos-footer"><span>Stock · sysMMC</span><span>Home Menu</span></div>
                  </div>}
                  {screen === 'splash' && <div className="hk-splash"><div className="hk-logo">hekate<span>IPL</span></div><small>Custom bootloader</small><LoaderCircle className="sim-loading" /></div>}
                  {screen === 'ams' && <div className="ams-splash"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 6 84h23l21-37 21 37h23L50 8Zm0 53L36 85h28L50 61Z" fill="currentColor" /></svg><div className="ams-logo">atmosphère</div></div>}
                  {screen === 'error' && <div className="hk-error"><X /><p>{error}</p><small>Press Power to turn off.</small></div>}
                  {screen === 'task' && job && <div className="hk-task"><div className="nyx-page-heading">{jobs[job].name}</div><div className="hk-terminal">{job === 'backup' || job === 'verify' ? 'eMMC initialized.\nChecking BOOT0 / BOOT1…\nRAW GPP: 29.1 GiB\n' : job === 'emummc' ? 'SD partition found.\nCopying eMMC to emuMMC…\n' : 'SD initialized.\nProcessing virtual filesystem…\n'}{progress < 100 ? 'Operation in progress…' : 'Finished.'}</div><div className="sim-bar"><i style={{ width: `${progress}%` }} /></div><div className="hk-task-footer"><span>{progress}% · {jobs[job].size}</span><span>SIMULATED</span></div><Button variant="ghost" onClick={() => { setScreen('nyx'); setHint('Practice operation cancelled. No files were written.'); }}>Cancel</Button></div>}
                  {screen === 'nyx' && <div className="nyx">
                    <div className="nyx-bar"><span>hekate · Nyx</span><span>{clock} &nbsp; 78% <Battery /></span></div>
                    <div className="nyx-tabs">{tabs.map(([k, label]) => <Button variant="ghost" key={k} className={tab === k || (k === 'home' && ['launch', 'payloads', 'emummc'].includes(tab)) ? 'on' : ''} onClick={() => { setTab(k); setConfirm(null); }}>{label}</Button>)}</div>
                    <div className="nyx-body">
                      {tab === 'home' && <><div className="nyx-home-grid">{homeTiles.map(({ label, icon: Icon, tab: target }) => <Button variant="ghost" key={label} className="nyx-home-tile" onClick={() => setTab(target)}><span className="nyx-icon-frame">{target === 'launch' ? <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="18" y="15" width="64" height="70" rx="12" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M50 16v68" stroke="currentColor" strokeWidth="3" /><circle cx="34" cy="35" r="7" fill="currentColor" /><circle cx="66" cy="65" r="7" fill="currentColor" /></svg> : <Icon />}</span><span>{label}</span></Button>)}</div><div className="nyx-home-caption">Custom bootloader &amp; configuration manager</div></>}
                      {tab === 'launch' && <><div className="nyx-page-heading">Launch</div><div className="nyx-launch-grid">{[{ name: 'CFW (emuMMC)', action: () => launch('emu'), icon: Shield }, { name: 'CFW (sysMMC)', action: () => launch('sys'), icon: Cpu }, { name: 'Stock (sysMMC)', action: () => { setScreen('nintendo'); setHint('Practice stock boot. A stock entry alone does not make a previously modified sysMMC safe online.'); }, icon: Home }].map(({ name, action, icon: Icon }) => <Button variant="ghost" className="nyx-launch-tile" key={name} onClick={action}><Icon /><span>{name}</span></Button>)}</div></>}
                      {tab === 'payloads' && <><div className="nyx-page-heading">Payloads · bootloader/payloads/</div><div className="nyx-list">{menuButton('hekate.bin', () => { setScreen('splash'); setHint('Restarting the practice bootloader.'); }, Download)}{menuButton('TegraExplorer.bin', () => setHint('TegraExplorer is a separate payload. Its file-browser interface is not implemented in this simulator.'), FolderOpen)}</div></>}
                      {tab === 'tools' && <><div className="nyx-page-heading">Tools</div><div className="nyx-grid">{menuButton('Backup eMMC', () => run('backup'), Download)}{menuButton('Verify backup', () => run('verify'), Shield, !done.includes('backup'))}{menuButton('Partition SD Card', () => setConfirm('partition'), HardDrive)}{menuButton('USB Tools', () => setTab('usb'), Usb)}{menuButton('Archive Bit • AutoRCM', () => setConfirm('autorcm'), Wrench, modchip)}{menuButton('Fix Archive Bit', () => run('archive'), FolderOpen)}</div></>}
                      {tab === 'emummc' && <><div className="nyx-page-heading">emuMMC</div><div className="nyx-emummc-status"><HardDrive /><div><strong>{done.includes('emummc') ? 'Enabled!' : 'Disabled'}</strong><span>{done.includes('emummc') ? 'SD Raw Partition · RAW1' : 'No active emuMMC configuration'}</span></div></div><div className="nyx-grid">{menuButton('Create emuMMC', () => run('emummc'), HardDrive)}{menuButton('Change emuMMC', () => setHint('Practice emuMMC: RAW1, SD partition. Enabled in emummc/emummc.ini.'), Settings, !done.includes('emummc'))}</div></>}
                      {tab === 'info' && <><div className="nyx-page-heading">Console Info · sample hardware</div><dl className="nyx-info"><dt>SoC</dt><dd>Tegra X1 · T210 / Erista</dd><dt>eMMC</dt><dd>32 GB · RAW GPP 29.1 GiB</dd><dt>microSD</dt><dd>{sd ? '128 GB · FAT32' : 'Not inserted'}</dd><dt>Battery</dt><dd>78% · illustrative reading</dd><dt>AutoRCM</dt><dd>{autoRcm ? 'Enabled' : 'Disabled'}</dd><dt>emuMMC</dt><dd>{done.includes('emummc') ? 'SD Raw Partition' : 'Not created'}</dd></dl></>}
                      {tab === 'options' && <><div className="nyx-page-heading">Boot configuration</div><dl className="nyx-info"><dt>Auto boot</dt><dd>Disabled</dd><dt>Boot delay</dt><dd>3 seconds</dd><dt>Verification</dt><dd>Sparse</dd><dt>Extra configs</dt><dd>No extra bootloader/ini/ entries in this practice pack</dd></dl></>}
                      {tab === 'usb' && <><div className="nyx-page-heading">USB Tools · USB Mass Storage</div><div className="nyx-list">{menuButton('SD Card', () => setHint('Practice UMS selected. No disk is exposed to your computer; real Hekate requires a USB cable and explicit disk access.'), Usb)}{menuButton('eMMC RAW GPP', () => setHint('Practice eMMC UMS selected. Real raw eMMC access can damage your console; this simulator exposes no disk.'), HardDrive)}</div></>}
                    </div>
                    <div className="nyx-footer"><span>CTCaer · hekate / Nyx</span>{tab !== 'home' && <Button variant="ghost" onClick={() => { setTab('home'); setConfirm(null); }}>Close</Button>}<Button variant="ghost" onClick={() => { setScreen('splash'); setTab('home'); }}>Reload</Button><Button variant="ghost" onClick={() => { setScreen('off'); setHint('Powered off from Nyx.'); }}><Power />Power Off</Button></div>
                    {confirm && <div className="nyx-confirm"><div><strong>{confirm === 'partition' ? 'Partition SD Card' : 'AutoRCM'}</strong><p>{confirm === 'partition' ? 'Real partitioning erases the SD card. Back up its files first. This practice operation creates a 29 GiB emuMMC partition without touching any real files.' : `Turn AutoRCM ${autoRcm ? 'off' : 'on'}? On real hardware, AutoRCM changes BOOT0 and requires a payload at startup. This setting is only virtual.`}</p><div><Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button><Button onClick={() => { if (confirm === 'partition') { setDone((d) => d.filter((k) => k !== 'emummc')); run('partition'); } else { setAutoRcm(!autoRcm); setConfirm(null); setHint(`Virtual AutoRCM ${autoRcm ? 'disabled' : 'enabled'}.`); } }}>Continue</Button></div></div></div>}
                  </div>}
                </div>
              </div>
              <div className="sim-speakers"><span /><span /></div>
            </div>
            <Button variant="ghost" className={`sim-rail ${jig ? 'has-jig' : ''}`} disabled={modchip} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!modchip && e.dataTransfer.getData('text/plain') === 'jig' && !jig) insertJig(); }} onClick={insertJig} aria-label={jig ? 'Remove jig from right rail' : 'Insert jig into right rail'} title="Right Joy-Con rail"><span className="sim-rail-pins" />{jig && <span className="sim-rail-jig">RCM</span>}</Button>
          </div>
          <div className="sim-bottom"><span className={`sim-sd ${sd ? 'in' : ''}`}>microSD · rear kickstand</span><span className={`sim-usb-port ${usb ? 'connected' : ''}`} /><span>USB-C</span></div>
        </div>
        {!modchip && !jig && <Button variant="ghost" className="sim-jig" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', 'jig')} onClick={insertJig} aria-label="RCM jig" title="Insert virtual RCM jig">RCM<span /></Button>}
        {inspectRail && <div className="sim-rail-detail"><span>Right rail · virtual jig</span><svg viewBox="0 0 260 75" role="img" aria-label="Practice rail showing ten contacts, with the jig engaging contacts 1 and 10"><rect x="6" y="12" width="248" height="50" rx="4" className="rail-detail-metal" />{Array.from({ length: 10 }, (_, i) => <g key={i}><rect x={18 + i * 23} y="27" width="9" height="19" className="rail-detail-pin" /><text x={22 + i * 23} y="60">{i + 1}</text></g>)}{jig && <path d="M23 27v-10h207v10" className="rail-detail-bridge" />}</svg><small>Purpose-made jig only. Never improvise a metal bridge.</small></div>}
      </div>
      <details className="sim-checklist"><summary><Check />Practice progress <span>{steps.filter(([k]) => (!modchip || !['jig', 'rcm', 'usb'].includes(k)) && done.includes(k)).length}/{modchip ? 5 : 8}</span></summary><ol className="sim-steps" aria-label="Practice checklist">{steps.filter(([k]) => !modchip || !['jig', 'rcm', 'usb'].includes(k)).map(([k, label]) => <li key={k} className={done.includes(k) ? 'ok' : ''}>{done.includes(k) ? <Check /> : <span />}{label}</li>)}</ol></details>
    </div>
    <div className="sim-controls">
      <Button variant={sd ? 'default' : 'outline'} onClick={toggleSd}><HardDrive />{sd ? 'SD inserted' : 'Insert SD'}</Button>
      {!modchip && <Button variant={jig ? 'default' : 'outline'} onClick={insertJig}>{jig ? 'Jig inserted' : 'Insert jig'}</Button>}
      {!modchip && <Button variant={vol ? 'default' : 'outline'} aria-pressed={vol} onClick={() => setVol(!vol)}>Vol +{vol ? ' held' : ''}</Button>}
      <Button variant="outline" onClick={power}><Power />Power</Button>
      <Button variant={usb ? 'default' : 'outline'} aria-pressed={usb} onClick={() => { setUsb(!usb); if (!usb) mark('usb'); }}><Cable />{usb ? 'USB connected' : 'Connect USB'}</Button>
      {!modchip && <Button onClick={push} disabled={screen !== 'rcm'}><Download />Send hekate.bin</Button>}
    </div>
    <p className="sim-hint" role="status"><Info /><span>{hint}</span></p>
    <p className="sim-disclaimer">Practice only · No USB access, real writes, or live readings. Representative menus, not Nintendo or Hekate firmware.</p>
  </div>;
}
