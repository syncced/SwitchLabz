import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadBytes, safeLocalUrl } from '@/lib/console-tools';
import { auditExosphere, auditHosts, circularity, clkProfile, sysClkIni, type AuditCheck, type ClkModel, type ClkPreset } from '@/lib/pro-tools';
import { strToU8 } from 'fflate';
import { LabCard, PassBadge } from './lab-card';

const buttonNames = ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'Minus', 'Plus', 'L-stick', 'R-stick', 'Up', 'Down', 'Left', 'Right', 'Home', 'Capture'];

export function ControllerLab() {
  const [pad, setPad] = useState<{ id: string; buttons: boolean[]; axes: number[] } | null>(null);
  const [scores, setScores] = useState<{ left: number | null; right: number | null }>({ left: null, right: null });
  const [seen, setSeen] = useState<number[]>([]);
  const samples = useRef<{ left: [number, number][]; right: [number, number][] }>({ left: [], right: [] });
  useEffect(() => {
    if (!('getGamepads' in navigator)) return;
    let raf = 0; let frame = 0;
    const tick = () => {
      const gp = [...navigator.getGamepads()].find((g) => g);
      if (gp) {
        const axes = [...gp.axes];
        const buttons = gp.buttons.map((b) => b.pressed);
        samples.current.left.push([axes[0] ?? 0, axes[1] ?? 0]);
        samples.current.right.push([axes[2] ?? 0, axes[3] ?? 0]);
        if (samples.current.left.length > 4000) { samples.current.left.splice(0, 1000); samples.current.right.splice(0, 1000); }
        if (++frame % 6 === 0) {
          setPad({ id: gp.id, buttons, axes });
          setSeen((s) => { const n = buttons.flatMap((p, i) => p && !s.includes(i) ? [i] : []); return n.length ? [...s, ...n] : s; });
          setScores({ left: circularity(samples.current.left), right: circularity(samples.current.right) });
        }
      } else if (++frame % 30 === 0) setPad(null);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  function stick(x = 0, y = 0, label: string, score: number | null) {
    return <div className="stick-view"><div className="stick-ring"><i style={{ transform: `translate(${x * 46}px, ${y * 46}px)` }} /></div><span>{label}: {score === null ? 'rotate fully' : `${score}% circular`}</span></div>;
  }
  return <LabCard id="controller-lab" title="Hall-Effect Joy-Con Diagnostic" what="Reads a connected controller live with the Gamepad API: stick circularity, drift at rest, and a button response test." need="Joy-Cons or a Pro Controller paired to this computer over Bluetooth or USB. Press any button to wake it.">
    {!pad ? <p className="tool-status" role="status"><Gamepad2 size={15} /> No controller detected. Connect one and press a button.</p> : <div className="tool-form">
      <p className="tool-status" role="status">Connected: {pad.id}</p>
      <div className="stick-row">{stick(pad.axes[0], pad.axes[1], 'Left', scores.left)}{stick(pad.axes[2], pad.axes[3], 'Right', scores.right)}</div>
      <p className="tool-note">Rotate each stick slowly around its edge several times. 95%+ is typical for healthy or Hall-effect sticks. Drift: L {Math.hypot(pad.axes[0] ?? 0, pad.axes[1] ?? 0).toFixed(2)} · R {Math.hypot(pad.axes[2] ?? 0, pad.axes[3] ?? 0).toFixed(2)} at rest.</p>
      <div className="btn-grid">{pad.buttons.map((p, i) => <span key={i} className={`btn-chip ${p ? 'down' : seen.includes(i) ? 'ok' : ''}`}>{buttonNames[i] ?? `B${i}`}</span>)}</div>
      <p className="tool-note">Tested {seen.length}/{pad.buttons.length} buttons. Button names follow the browser’s standard mapping.</p>
    </div>}
  </LabCard>;
}

export function ShellCustomiser() {
  const [c, setC] = useState({ body: '#1EDCE6', buttons: '#1E1E1E', leftGrip: '#1EDCE6', rightGrip: '#FF5A4E', sticks: '#2A2A2A' });
  const [copied, setCopied] = useState('');
  const fields = [['body', 'Body'], ['buttons', 'Buttons'], ['leftGrip', 'Left grip'], ['rightGrip', 'Right grip'], ['sticks', 'Thumbsticks']] as const;
  const text = fields.map(([k, l]) => `${l}: ${c[k].toUpperCase()}`).join('\n');
  return <LabCard id="shell-customiser" title="Joy-Con Shell Customiser & Hex Colour Sync" what="Pick body, button, grip and thumbstick colours on a live preview, then copy or download the exact hex codes." need="A colour-writing tool such as Joy-Con Toolkit or hid-joycon to write the codes into your controller’s SPI memory. SwitchLab does not write to controllers.">
    <div className="shell-wrap">
      <svg viewBox="0 0 220 120" className="shell-preview" role="img" aria-label="Joy-Con colour preview">
        <rect x="10" y="10" width="70" height="100" rx="30" fill={c.leftGrip} /><rect x="140" y="10" width="70" height="100" rx="30" fill={c.rightGrip} />
        <rect x="60" y="10" width="100" height="100" rx="6" fill={c.body} opacity="0.9" />
        <circle cx="40" cy="40" r="11" fill={c.sticks} /><circle cx="180" cy="78" r="11" fill={c.sticks} />
        {[[40, 70], [40, 90], [30, 80], [50, 80], [180, 30], [180, 50], [170, 40], [190, 40]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={c.buttons} />)}
      </svg>
      <div className="tool-form">{fields.map(([k, l]) => <label key={k} className="color-field">{l}<input type="color" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /><code>{c[k].toUpperCase()}</code></label>)}</div>
    </div>
    <div className="modal-actions"><Button variant="outline" onClick={() => { void navigator.clipboard.writeText(text).then(() => setCopied('Copied!')); }}><Copy />{copied || 'Copy hex codes'}</Button><Button variant="outline" onClick={() => downloadBytes(strToU8(JSON.stringify(c, null, 2)), 'switchlab-joycon-colours.json', 'application/json')}><Download />Download JSON</Button></div>
  </LabCard>;
}

export function SysClkBuilder() {
  const [model, setModel] = useState<ClkModel>('v1');
  const [preset, setPreset] = useState<ClkPreset>('balanced');
  const [title, setTitle] = useState('0100000000010000');
  const [err, setErr] = useState('');
  const p = clkProfile(model, preset);
  function download() { try { setErr(''); downloadBytes(strToU8(sysClkIni(model, preset, title)), 'config.ini', 'text/plain'); } catch (e) { setErr(e instanceof Error ? e.message : 'Invalid title ID.'); } }
  return <LabCard id="sys-clk" title="sys-clk Overclock & Battery Profile Builder" what="Previews conservative CPU/GPU/RAM clocks and estimated handheld battery life, then downloads a sys-clk config.ini profile." need="sys-clk installed. Place the file at /config/sys-clk/config.ini. Battery figures are rough estimates.">
    <div className="tool-form">
      <div className="seg" role="radiogroup" aria-label="Model">{(['v1', 'v2', 'lite', 'oled'] as const).map((m) => <button key={m} type="button" role="radio" aria-checked={model === m} className={model === m ? 'on' : ''} onClick={() => setModel(m)}>{m.toUpperCase()}</button>)}</div>
      <div className="seg" role="radiogroup" aria-label="Preset">{([['saver', 'Battery Saver'], ['balanced', 'Balanced Handheld'], ['max', 'Max Performance']] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={preset === k} className={preset === k ? 'on' : ''} onClick={() => setPreset(k)}>{l}</button>)}</div>
      <div className="stat-row"><span><b>{p.cpu}</b>CPU MHz</span><span><b>{p.gpu}</b>GPU MHz</span><span><b>{p.mem}</b>RAM MHz</span><span><b>{p.hours}</b>Battery est.</span></div>
      <label className="field-label">Game title ID<input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={16} /></label>
      <Button onClick={download}><Download />Download config.ini</Button>
      {err && <p className="tool-status" role="alert">{err}</p>}
      <p className="tool-note">Higher clocks raise heat and can drain the battery faster than it charges. {model === 'v1' ? 'V1 (Erista) is kept at or below 1785 MHz CPU.' : 'Mariko models are more efficient at the same clocks.'}</p>
    </div>
  </LabCard>;
}

export function BanAuditor() {
  const [checks, setChecks] = useState<{ file: string; results: AuditCheck[] }[]>([]);
  async function load(files: FileList | null) {
    if (!files) return;
    const out: { file: string; results: AuditCheck[] }[] = [];
    for (const f of [...files]) {
      const text = await f.text();
      out.push({ file: f.name, results: /\.ini$/i.test(f.name) || /\[exosphere\]/i.test(text) ? auditExosphere(text) : auditHosts(text) });
    }
    setChecks(out);
  }
  return <LabCard id="ban-auditor" title="Pre-Flight Ban-Protection Auditor" what="Checks your exosphere.ini for serial blanking and your hosts file (default.txt, emummc.txt) for Nintendo telemetry blocks, all locally." need="exosphere.ini from the SD root and a file from atmosphere/hosts/. Files never leave your browser.">
    <div className="tool-form">
      <label className="field-label">Drop or choose files<input className="field-input" type="file" multiple accept=".ini,.txt" onChange={(e) => void load(e.target.files)} /></label>
      {checks.map((c) => <div key={c.file} className="audit-block"><strong>{c.file}</strong>{c.results.map((r) => <div key={r.label} className="audit-row"><PassBadge pass={r.pass} label={r.label} /><small>{r.detail}</small></div>)}</div>)}
      <p className="tool-note">Passing every check lowers risk; no configuration is ban-proof.</p>
    </div>
  </LabCard>;
}

export function MediaGallery() {
  const [address, setAddress] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState('Not connected.');
  async function browse() {
    try {
      const url = safeLocalUrl(address);
      setStatus('Connecting…');
      const res = await fetch(url.href, { signal: AbortSignal.timeout(10000), credentials: 'omit' });
      if (!res.ok) throw new Error(`Server returned ${res.status}.`);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const links = [...doc.querySelectorAll('a[href]')].map((a) => new URL(a.getAttribute('href') ?? '', url).href).filter((h) => /\.(jpe?g|png|mp4)$/i.test(h));
      setItems([...new Set(links)]); setPicked([]);
      setStatus(links.length ? `Found ${links.length} captures.` : 'Connected, but no .jpg, .png or .mp4 files were listed here.');
    } catch (e) { setStatus(`Could not reach the server: ${e instanceof Error ? e.message : 'unknown error'}. The server must allow CORS and be on your Wi-Fi.`); }
  }
  async function downloadAll() {
    for (const href of picked) {
      try { const b = new Uint8Array(await (await fetch(href, { credentials: 'omit' })).arrayBuffer()); downloadBytes(b, decodeURIComponent(href.split('/').pop() ?? 'capture'), 'application/octet-stream'); }
      catch { setStatus(`Failed to download ${href}.`); }
    }
  }
  return <LabCard id="media-gallery" title="Batch Screenshot & Clip Gallery" what="Lists screenshots and clips from a local HTTP server on your Switch, previews them in a grid, and batch-downloads the ones you tick." need="An HTTP server homebrew on your Switch serving Nintendo/Album with CORS enabled, on the same Wi-Fi.">
    <form className="tool-form" onSubmit={(e) => { e.preventDefault(); void browse(); }}>
      <label className="field-label">Album folder address<input className="field-input" type="url" required placeholder="http://192.168.1.50:8000/Nintendo/Album/" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
      <Button type="submit" variant="outline">Load captures</Button>
      <p className="tool-status" role="status">{status}</p>
      {items.length > 0 && <><div className="media-grid">{items.map((h) => <label key={h} className={`media-item ${picked.includes(h) ? 'on' : ''}`}><input type="checkbox" checked={picked.includes(h)} onChange={() => setPicked((p) => p.includes(h) ? p.filter((x) => x !== h) : [...p, h])} />{/\.mp4$/i.test(h) ? <video src={h} preload="none" muted /> : <img src={h} alt="" loading="lazy" />}</label>)}</div>
        <div className="modal-actions"><Button type="button" variant="ghost" onClick={() => setPicked(items)}>Select all</Button><Button type="button" disabled={!picked.length} onClick={() => void downloadAll()}><Download />Download {picked.length}</Button></div></>}
    </form>
  </LabCard>;
}
