import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Battery, Check, ChevronLeft, ChevronRight, Cpu, Folder, Gamepad2, HardDrive, Images, Layers, Moon, Power, Radio, Settings, Shield, Sparkles, Sun, Upload, Wifi, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { centerCrop } from '@/lib/console-tools';
import { validSandboxTitleId } from '@/lib/rcm-simulator';

type App = 'home' | 'hbmenu' | 'jksv' | 'emuiibo' | 'mission' | 'daybreak' | 'signal' | 'research';
const games = [{ name: 'Signal Sprint', icon: Sparkles, art: 'cyan' }, { name: 'Save Manager', icon: HardDrive, art: 'red' }, { name: 'Virtual amiibo', icon: Layers, art: 'gold' }, { name: 'Controller Lab', icon: Gamepad2, art: 'mint' }, { name: 'Homebrew Menu', icon: Folder, art: 'purple' }];

export function SwitchSandbox({ mode = 'switch1' }: { mode?: 'switch1' | 'switch2' }) {
  const [app, setApp] = useState<App>('home');
  const [selected, setSelected] = useState(0);
  const [white, setWhite] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const [wallpaper, setWallpaper] = useState('');
  const [status, setStatus] = useState('');
  const [clock, setClock] = useState('');
  const [scale, setScale] = useState(0);
  const [backups, setBackups] = useState<string[]>([]);
  const [amiibo, setAmiibo] = useState('None');
  const [controller, setController] = useState(false);
  const [daybreak, setDaybreak] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(0);
  const [cpu, setCpu] = useState(1);
  const [gpu, setGpu] = useState(1);
  const [titleId, setTitleId] = useState('0100000000010000');
  const [modType, setModType] = useState('romfs');
  const [mounted, setMounted] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const switch2 = mode === 'switch2';
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const resize = () => setScale(node.clientWidth / 1280);
    resize(); const observer = new ResizeObserver(resize); observer.observe(node);
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    tick(); const timer = setInterval(tick, 1000);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, []);
  async function setImage(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 10 * 1024 * 1024) { setStatus('Choose a PNG, JPG or WebP under 10 MiB.'); return; }
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720;
      const context = canvas.getContext('2d');
      if (!context) { image.close(); setStatus('Image processing is unavailable.'); return; }
      const crop = centerCrop(image.width, image.height);
      context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, 1280, 720); image.close();
      setWallpaper(canvas.toDataURL('image/png')); setStatus('Wallpaper applied to this sandbox only.');
    } catch { setStatus('Could not read this image.'); }
  }
  function launch(index: number) {
    setSelected(index); setStatus('');
    if (switch2 && index > 0) { setApp('research'); return; }
    setApp((['signal', 'jksv', 'emuiibo', 'mission', 'hbmenu'] as const)[index] ?? 'home');
  }
  const iconButton = (label: string, Icon: typeof Images, action: () => void) => <Button variant="ghost" size="icon" aria-label={label} title={label} onClick={action}><Icon /></Button>;
  return <div className={`sandbox-host ${white ? 'sandbox-white' : ''}`} ref={host}>
    <div className="sandbox-native" style={{ transform: `scale(${scale})` }}>
      {wallpaper && <img className="sandbox-wallpaper" src={wallpaper} alt="Custom sandbox wallpaper" />}
      <div className="sandbox-top"><span className="sandbox-avatar"><Gamepad2 /></span><span className="sandbox-user">Harry<span>{switch2 ? 'Userland research · illustrative sandbox' : 'emuMMC · interactive practice sandbox'}</span></span><time>{clock}</time><Wifi /><span>78%</span><Battery /></div>
      {app === 'home' ? <>
        <div className="sandbox-selected-name">{switch2 && selected > 0 ? 'Research tools' : games[selected]?.name ?? 'Home Menu'}</div>
        <div className="sandbox-game-row"><Button variant="ghost" size="icon" aria-label="Previous sandbox titles" onClick={() => track.current?.scrollBy({ left: -260, behavior: 'smooth' })}><ChevronLeft /></Button><div className="sandbox-game-track" ref={track}>{games.map(({ name, icon: Icon, art }, i) => <Button variant="ghost" key={name} className={`sandbox-game sandbox-art-${art} ${selected === i ? 'selected' : ''}`} onFocus={() => setSelected(i)} onPointerEnter={() => setSelected(i)} onClick={() => launch(i)}><Icon /><span>{switch2 && i > 0 ? 'Research tools' : name}</span></Button>)}</div><Button variant="ghost" size="icon" aria-label="Next sandbox titles" onClick={() => track.current?.scrollBy({ left: 260, behavior: 'smooth' })}><ChevronRight /></Button></div>
        <div className="sandbox-system-row">{iconButton('Open Album / Homebrew Menu', Images, () => setApp(switch2 ? 'research' : 'hbmenu'))}{iconButton('Sandbox controllers', Gamepad2, () => setApp(switch2 ? 'research' : 'mission'))}{iconButton('Change sandbox theme', white ? Moon : Sun, () => setWhite(!white))}{iconButton('Import sandbox wallpaper', Upload, () => upload.current?.click())}{iconButton(switch2 ? 'Open research overlay' : 'Open Tesla practice overlay', Layers, () => setOverlay(true))}</div>
      </> : <div className="sandbox-app">
        <div className="sandbox-app-heading">{iconButton('Return to sandbox Home Menu', ArrowLeft, () => { setApp('home'); setStatus(''); })}<h3>{({ home: 'Home Menu', hbmenu: 'hbmenu', jksv: 'JKSV', emuiibo: 'emuiibo', mission: 'Mission Control', daybreak: 'Daybreak', signal: 'Signal Sprint', research: 'Userland research tools' })[app]}</h3><span>SIMULATION</span></div>
        {app === 'hbmenu' && <div className="hb-apps">{[{ name: 'JKSV', sub: 'Save data manager', icon: HardDrive, target: 'jksv' }, { name: 'emuiibo', sub: 'Virtual figure selection', icon: Layers, target: 'emuiibo' }, { name: 'Mission Control', sub: 'Controller practice', icon: Gamepad2, target: 'mission' }, { name: 'Daybreak', sub: 'Update workflow practice', icon: Sun, target: 'daybreak' }].map(({ name, sub, icon: Icon, target }) => <Button variant="ghost" className="hb-app" key={name} onClick={() => setApp(target as App)}><Icon /><span><strong>{name}</strong><small>{sub}</small></span></Button>)}</div>}
        {app === 'jksv' && <div className="sandbox-app-content"><div className="sandbox-save-title"><HardDrive /><div><strong>Signal Sprint</strong><span>Harry · virtual save data</span></div></div><div className="sandbox-actions"><Button onClick={() => { setBackups((b) => [...b, `Practice backup ${b.length + 1}`]); setStatus('Virtual backup created. No actual game saves were read.'); }}>New backup</Button></div><div className="sandbox-save-list">{backups.length ? backups.map((name) => <div key={name}><Folder /><span>{name}</span><Button variant="outline" onClick={() => setStatus(`${name} restored within this practice app; no real save was written.`)}>Restore</Button><Button variant="ghost" size="icon" aria-label={`Delete ${name}`} onClick={() => setBackups((b) => b.filter((n) => n !== name))}><X /></Button></div>) : <p>No virtual backups yet.</p>}</div></div>}
        {app === 'emuiibo' && <div className="sandbox-app-content"><h4>Virtual figure selection</h4><div className="sandbox-figures">{['None', 'Mario', 'Link', 'Isabelle'].map((figure) => <Button variant={amiibo === figure ? 'default' : 'outline'} key={figure} onClick={() => { setAmiibo(figure); setStatus(`${figure === 'None' ? 'Emulation disabled' : figure + ' selected'} in this exercise only.`); }}><Layers />{figure}</Button>)}</div><p>Active figure: {amiibo}</p></div>}
        {app === 'mission' && <div className="sandbox-app-content"><div className="sandbox-controller"><Gamepad2 /></div><h4>{controller ? 'Demo controller paired' : 'No virtual controller paired'}</h4><Button onClick={() => { setController(!controller); setStatus('Virtual pairing only — no Bluetooth hardware was accessed.'); }}>{controller ? 'Disconnect demo controller' : 'Pair demo controller'}</Button></div>}
        {app === 'daybreak' && <div className="sandbox-app-content"><Sun /><h4>Firmware update workflow</h4><p>{['Choose a verified firmware folder in real Daybreak. This practice has no firmware files.', 'Virtual package checked. Real updates require matching Atmosphère support and a full backup.', 'Practice confirmation complete. No system firmware was installed.'][daybreak]}</p><Button disabled={daybreak === 2} onClick={() => setDaybreak((d) => Math.min(2, d + 1))}>{daybreak === 0 ? 'Check sample package' : 'Confirm practice update'}</Button><Button variant="ghost" onClick={() => setDaybreak(0)}>Reset exercise</Button></div>}
        {app === 'signal' && <div className="sandbox-app-content signal-game"><div><h4>Signal Sprint</h4><span>Score {score}</span></div><div className="signal-grid">{Array.from({ length: 8 }, (_, i) => <Button variant="ghost" key={i} className={i === target ? 'lit' : ''} aria-label={`Signal tile ${i + 1}`} onClick={() => { if (i === target) { setScore((s) => s + 1); setTarget((t) => (t + 3) % 8); } else setScore((s) => Math.max(0, s - 1)); }}><Radio /></Button>)}</div></div>}
        {app === 'research' && <div className="sandbox-app-content"><CodeIcon /><h4>Filesystem demonstration</h4><p>No Atmosphère, hbmenu, Daybreak or Tesla on this Switch 2 path. This separate sandbox illustrates a research session only.</p><Button onClick={() => setOverlay(true)}>Inspect virtual mod folders</Button><code>/virtual/title/romfs/<br />/virtual/title/exefs/</code></div>}
      </div>}
      <input ref={upload} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Sandbox wallpaper file" onChange={(e) => void setImage(e.target.files?.[0])} />
      {status && <div className="sandbox-status" role="status">{status}</div>}
      <div className="sandbox-footer"><span>Browser sandbox · no console connection</span><div>{wallpaper && <Button variant="ghost" onClick={() => { setWallpaper(''); setStatus('Default wallpaper restored.'); }}>Clear wallpaper</Button>}<Button variant="ghost" size="icon" title="Sandbox Home Menu" aria-label="Sandbox Home Menu" onClick={() => setApp('home')}><HomeIcon /></Button></div></div>
      {overlay && <aside className="tesla-overlay" aria-label={switch2 ? 'Research tools overlay' : 'Tesla practice overlay'}><div className="tesla-heading"><span>{switch2 ? 'Research tools' : 'Tesla Menu'}</span>{iconButton('Close practice overlay', X, () => setOverlay(false))}</div><small>SIMULATED · not live hardware</small>{switch2 ? <><h4>Mod folder preview</h4><label>Title ID<input aria-label="Sandbox mod title ID" maxLength={16} value={titleId} onChange={(e) => { setTitleId(e.target.value); setMounted(false); }} /></label><label>Folder<select aria-label="Sandbox mod folder" value={modType} onChange={(e) => { setModType(e.target.value); setMounted(false); }}><option value="romfs">RomFS</option><option value="exefs">ExeFS</option></select></label><code>/virtual/{titleId}/{modType}/</code><Button disabled={!validSandboxTitleId(titleId)} onClick={() => setMounted(!mounted)}>{mounted ? 'Clear preview' : 'Preview virtual folder'}</Button><p>{mounted ? 'Folder preview ready. No files were loaded or mounted.' : 'This is not a working ns2jb mod loader.'}</p></> : <><h4>sys-clk · practice profile</h4><label>CPU <b>{[1020, 1224, 1581, 1785][cpu]} MHz</b><input type="range" aria-label="Sandbox CPU preset" min="0" max="3" step="1" value={cpu} onChange={(e) => setCpu(Number(e.target.value))} /></label><label>GPU <b>{[307, 460, 614, 768][gpu]} MHz</b><input type="range" aria-label="Sandbox GPU preset" min="0" max="3" step="1" value={gpu} onChange={(e) => setGpu(Number(e.target.value))} /></label><div className="tesla-reading"><span>FPS sample<b>60.0</b></span><span>SoC sample<b>42°C</b></span><span>Battery sample<b>78%</b></span></div><p>Sample readings only. Clock changes affect this preview, not your console.</p><Button variant="outline" onClick={() => { setCpu(1); setGpu(1); }}>Reset sample profile</Button></>}</aside>}
    </div>
  </div>;
}
function CodeIcon() { return <Cpu />; }
function HomeIcon() { return <Settings />; }
