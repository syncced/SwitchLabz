import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, ExternalLink, FileImage, FolderOpen, LoaderCircle, Plug, Radio, RefreshCw, Send, Usb, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { checkSerial, type SerialResult } from '@/lib/serial-check';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { amiiboMetadata, browserUsb, centerCrop, checkReleases, createAmiiboZip, downloadBytes, figures, injectPayload, parseBridgeToggles, parseTelemetry, releaseProjects, requestRcmDevice, safeLocalUrl, THEME_HEIGHT, THEME_WIDTH, type BridgeToggle, type RcmDevice, type ReleaseInfo, type TelemetryReading } from '@/lib/console-tools';

export type ToolId = 'payload' | 'files' | 'cheats' | 'themes' | 'amiibo' | 'monitor' | 'backups' | 'updates' | 'serial' | 'connect';
const toolDetails: Record<ToolId, { title: string; description: string; purpose: string; requirements: string }> = {
  payload: { title: 'RCM Payload Injector', description: 'Send your own trusted payload to an unpatched V1 Switch over USB.', purpose: 'Sends a Hekate or Fusée .bin file directly to a console already in recovery mode, without a separate desktop injector.', requirements: 'An unpatched V1, an RCM jig, a USB data cable, a trusted payload, and a compatible Chromium browser with WebUSB.' },
  files: { title: 'Wireless File Hub', description: 'Access an HTTP file server on your own console, on your own network.', purpose: 'Browses screenshots, themes, and homebrew files exposed by your console so you can download them without removing the microSD card.', requirements: 'A modded Switch running a CORS-enabled HTTP server on the same trusted Wi-Fi. Uploads additionally require WebDAV PUT support.' },
  cheats: { title: 'Cheat & Mod Bridge', description: 'Connect to your local WebSocket-to-sys-botbase relay.', purpose: 'Sends your own game-specific commands and toggle definitions through a local relay; requested states remain unconfirmed until the relay replies.', requirements: 'sys-botbase on the console plus a separate authenticated WebSocket-to-TCP relay and commands for your exact game build.' },
  themes: { title: 'NXTheme Studio', description: 'Make your next home screen. Everything stays in your browser.', purpose: 'Center-crops an uploaded wallpaper to a real 1280 × 720 canvas and exports a PNG for use with Switch Theme Injector.', requirements: 'A JPG, PNG, or WebP image. Creating and installing the final .nxtheme package requires the external Switch theme tools.' },
  amiibo: { title: 'Emuiibo Builder', description: 'Create virtual figure folders without downloading retail tag dumps.', purpose: 'Generates Emuiibo metadata, flags, and area files for any entry in the bundled 932-item official amiibo catalog.', requirements: 'Emuiibo and its Tesla overlay on your modded Switch. No retail tag dumps, encryption keys, or Nintendo account are needed.' },
  monitor: { title: 'Live Screen & Telemetry', description: 'View a browser-compatible stream from your local SysDVR relay.', purpose: 'Plays a compatible video relay beside CPU, GPU, and battery readings supplied by a separate telemetry collector.', requirements: 'SysDVR plus a browser-playable video relay; live temperatures and battery require their own WebSocket collector.' },
  backups: { title: 'Save Backup Vault', description: 'Browse the JKSV backups on your console’s local HTTP server.', purpose: 'Finds and downloads save backups you already exported with JKSV, giving you a second copy on your phone or computer.', requirements: 'Existing JKSV exports and a CORS-enabled HTTP file server on the same trusted network. Restoration still happens in JKSV.' },
  updates: { title: 'Firmware Update Checker', description: 'Check the latest official homebrew releases directly on GitHub.', purpose: 'Fetches current Atmosphère, Hekate, and NXThemes Installer release tags and links directly to their maintainers’ downloads.', requirements: 'An internet connection for GitHub. Always read the release notes and confirm system-firmware compatibility before updating.' },
  serial: { title: 'Serial Number Checker', description: 'Find out whether your Switch is patched before you buy a jig or a modchip.', purpose: 'Compares your serial with community-reported ranges to estimate whether an original Switch can use the RCM exploit.', requirements: 'Only the console serial. The check is private and local, but repaired or board-swapped consoles still need physical verification.' },
  connect: { title: 'Connect your Switch', description: 'Choose a USB tool or open a local wireless connection.', purpose: 'Takes you to the right connection method for either recovery-mode payload delivery or everyday wireless file access.', requirements: 'USB works only with an unpatched V1 in RCM. Wi-Fi tools require a modded console and the matching local server or relay.' },
};
function errorMessage(error: unknown) { return error instanceof Error ? error.message : 'The connection could not be completed.'; }

export function ToolDialog({ tool, onChange, onConnected, releases, onReleases }: { tool: ToolId | null; onChange: (tool: ToolId | null) => void; onConnected: (connected: boolean) => void; releases: Record<string, ReleaseInfo>; onReleases: (releases: Record<string, ReleaseInfo>) => void }) {
  const detail = tool ? toolDetails[tool] : null;
  return <Dialog open={tool !== null} onOpenChange={(open) => { if (!open) onChange(null); }}>
    {detail && <DialogContent className="modal-tool"><button type="button" aria-label="Back" className="back-btn" onClick={() => onChange(null)}><span className="b-key">B</span>Back</button><DialogHeader><DialogTitle>{detail.title}</DialogTitle><DialogDescription className="modal-description">{detail.description}</DialogDescription></DialogHeader>
      <div className="tool-explainer"><div><span>WHAT IT DOES</span><p>{detail.purpose}</p></div><div><span>WHAT YOU NEED</span><p>{detail.requirements}</p></div></div>
      {tool === 'connect' && <div className="tool-form"><Button onClick={() => onChange('payload')}><Usb />Connect with USB</Button><Button variant="outline" onClick={() => onChange('files')}><Wifi />Connect over Wi-Fi</Button><p className="tool-note">USB requires an unpatched V1 console in RCM. Wi-Fi requires a modded console running a compatible local file server. No Nintendo account is needed.</p></div>}
      {tool === 'payload' && <PayloadTool />}
      {(tool === 'files' || tool === 'backups') && <FileTool key={tool} backup={tool === 'backups'} onConnected={onConnected} />}
      {tool === 'themes' && <ThemeTool onTransfer={() => onChange('files')} />}
      {tool === 'amiibo' && <AmiiboTool />}
      {tool === 'serial' && <SerialTool />}
      {tool === 'cheats' && <BridgeTool />}
      {tool === 'monitor' && <MonitorTool />}
      {tool === 'updates' && <UpdatesTool releases={releases} onReleases={onReleases} />}
    </DialogContent>}
  </Dialog>;
}

function PayloadTool() {
  const [file, setFile] = useState<File | null>(null);
  const [device, setDevice] = useState<RcmDevice | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState('Waiting for a console.');
  const [supported, setSupported] = useState(false);
  useEffect(() => { setSupported(Boolean(browserUsb())); }, []);
  async function connect() {
    try { const selected = await requestRcmDevice(); setDevice(selected); setLogs(`Selected ${selected.productName ?? 'APX'}. Ready to send your payload.`); }
    catch (error) { setLogs(errorMessage(error)); }
  }
  async function inject() {
    if (!device || !file || !consent) return;
    setBusy(true); setLogs('Opening USB connection…');
    try { await injectPayload(device, file, (line) => setLogs((current) => `${current}\n${line}`)); }
    catch (error) { setLogs((current) => `${current}\n${errorMessage(error)}`); }
    finally { setBusy(false); setDevice(null); }
  }
  return <div className="tool-form">
    <div className="notice !mt-0">Unpatched V1 only. A patched V1, V2, Lite, or OLED cannot be softmodded with this RCM exploit. Never insert foil or a paper clip into the Joy-Con rail.</div>
    <label className="field-label">Your payload (.bin)<input className="field-input" type="file" accept=".bin" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
    <p className="tool-note">Use a current Hekate or Fusée payload from its official release page. This tool accepts payloads up to 128 KiB. No payload is downloaded or run automatically.</p>
    <label className="amiibo-option"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />I verified my console is unpatched and trust this payload.</label>
    <div className="modal-actions"><Button variant="outline" onClick={connect} disabled={busy || !supported}><Usb />{device ? 'Choose another console' : 'Select APX device'}</Button><Button onClick={inject} disabled={!file || !device || !consent || busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Send />}Inject payload</Button></div>
    {!supported && <p className="tool-note">WebUSB is not available in this browser. Try Chrome on Android, Linux, macOS, or ChromeOS.</p>}
    <p className="tool-note">Use a USB data cable and enter RCM before connecting. Windows browser injection is not supported by this transport; use a trusted desktop injector instead. Linux may require a USB permission rule.</p>
    <div className="tool-status" role="status">{logs}</div>
    <p className="tool-note">Transport based on <a href="https://github.com/atlas44/web-fusee-launcher/" target="_blank" rel="noreferrer">web-fusee-launcher ↗</a>. A USB disconnect does not prove a successful boot.</p>
  </div>;
}

interface FileEntry { name: string; url: string }
function FileTool({ backup, onConnected }: { backup: boolean; onConnected: (connected: boolean) => void }) {
  const [address, setAddress] = useState('');
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [status, setStatus] = useState('Not connected. Your files stay on your own network.');
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [put, setPut] = useState(false);
  const [destination, setDestination] = useState(backup ? '/JKSV/' : '/themes/');
  async function browse(value = address) {
    setBusy(true); setEntries([]); onConnected(false);
    try {
      const url = safeLocalUrl(value);
      setStatus('Requesting the server directory…');
      const response = await fetch(url.href, { signal: AbortSignal.timeout(10000), credentials: 'omit' });
      if (!response.ok) throw new Error(`The server returned ${response.status}. Check the address and permissions.`);
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const links: FileEntry[] = [];
      for (const link of doc.querySelectorAll('a[href]')) {
        const raw = link.getAttribute('href');
        if (!raw) continue;
        let entry: URL;
        try { entry = new URL(raw, response.url); } catch { continue; }
        if (entry.origin !== url.origin || !['http:', 'https:'].includes(entry.protocol)) continue;
        const name = link.textContent?.trim() || decodeURIComponent(entry.pathname.split('/').filter(Boolean).at(-1) ?? '/');
        links.push({ name, url: entry.href });
      }
      setAddress(url.href); setEntries(links); onConnected(true);
      setStatus(links.length ? `HTTP server reached. ${links.length} directory links found.` : 'HTTP server reached, but no browsable directory links were found. Open the server’s own page below.');
    } catch (error) {
      setStatus(`${errorMessage(error)}\nThe server must allow CORS. HTTPS pages may block plain HTTP or local-network access. FTPD uses FTP, not HTTP, and cannot connect directly here.`);
    } finally { setBusy(false); }
  }
  async function upload() {
    if (!file || !put) return;
    setBusy(true);
    try {
      const base = safeLocalUrl(address);
      const folder = destination.endsWith('/') ? destination : `${destination}/`;
      const target = new URL(`${folder}${encodeURIComponent(file.name)}`, base.origin);
      if (target.origin !== base.origin) throw new Error('The destination must remain on the selected server.');
      const response = await fetch(target.href, { method: 'PUT', body: file, credentials: 'omit', signal: AbortSignal.timeout(60000) });
      if (!response.ok) throw new Error(`Upload rejected (${response.status}). Your server must explicitly support WebDAV PUT.`);
      setStatus(`Server accepted ${file.name}. Verify the file on the console before using it.`);
    } catch (error) { setStatus(errorMessage(error)); }
    finally { setBusy(false); }
  }
  function openServer() {
    try { window.open(safeLocalUrl(address).href, '_blank', 'noopener,noreferrer'); }
    catch (error) { setStatus(errorMessage(error)); }
  }
  return <form className="tool-form" onSubmit={(e) => { e.preventDefault(); void browse(); }}>
    <label className="field-label">Console HTTP address<input className="field-input" type="url" placeholder={backup ? 'http://192.168.1.50:8000/JKSV/' : 'http://192.168.1.50:8000/'} value={address} onChange={(e) => setAddress(e.target.value)} required /></label>
    <div className="modal-actions"><Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <FolderOpen />}Browse directory</Button><Button type="button" variant="outline" onClick={openServer} disabled={!address}><ExternalLink />Open server</Button></div>
    <p className="tool-note">Start an HTTP file server on your Switch and use its displayed address. Both devices must be on the same trusted Wi-Fi. Allow local-network access when your browser asks. No FTP bridge is included.</p>
    {backup && <div className="notice !mt-0">Export saves with JKSV on the Switch first, then browse the JKSV folder. Downloaded files are local copies, not cloud backups. Restore only through JKSV after checking the title and user.</div>}
    <div className="tool-status" role="status">{status}</div>
    {entries.length > 0 && <div>{entries.map((entry, index) => <div key={`${entry.url}-${index}`} className="file-entry"><FolderOpen size={14} />{new URL(entry.url).pathname.endsWith('/') ? <Button type="button" variant="link" className="h-auto p-0 text-xs" onClick={() => void browse(entry.url)}>{entry.name}</Button> : <a href={entry.url} target="_blank" rel="noreferrer">{entry.name} ↗</a>}</div>)}</div>}
    <details className="bridge-spec"><summary>Upload to a WebDAV-capable server</summary><div className="tool-form"><p>Most basic nx-http servers are download-only. Uploading here requires a server or a local relay with CORS-enabled HTTP PUT support. Do not enable this unless your server supports it.</p><label className="amiibo-option"><input type="checkbox" checked={put} onChange={(e) => setPut(e.target.checked)} />My server supports WebDAV PUT.</label><label className="field-label">Destination folder<input className="field-input" value={destination} onChange={(e) => setDestination(e.target.value)} /></label><label className="field-label">File to upload<input type="file" className="field-input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label><Button type="button" variant="outline" onClick={upload} disabled={!file || !put || !address || busy}><ArrowUpFromLine />Upload file</Button></div></details>
  </form>;
}

function ThemeTool({ onTransfer }: { onTransfer: () => void }) {
  const [preview, setPreview] = useState('');
  const [name, setName] = useState('My home screen');
  const [status, setStatus] = useState('Choose a JPG, PNG, or WebP wallpaper.');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  async function load(file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setStatus('Choose a JPG, PNG, or WebP image.'); return; }
    if (file.size > 25 * 1024 * 1024) { setStatus('Please choose an image smaller than 25 MB.'); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas'); canvas.width = THEME_WIDTH; canvas.height = THEME_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Your browser could not create an image preview.');
      const crop = centerCrop(bitmap.width, bitmap.height);
      ctx.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, THEME_WIDTH, THEME_HEIGHT);
      bitmap.close(); canvasRef.current = canvas; setPreview(canvas.toDataURL('image/png'));
      setStatus('Wallpaper ready · 1280 × 720 · center cropped');
    } catch (error) { setStatus(errorMessage(error)); }
  }
  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) { setStatus('The image could not be exported.'); return; }
      downloadBytes(new Uint8Array(await blob.arrayBuffer()), `${name.replace(/[^a-zA-Z0-9 _-]/g, '') || 'wallpaper'}.png`, 'image/png');
      setStatus('1280 × 720 wallpaper exported. Package it with Switch Theme Injector to create a real .nxtheme file.');
    }, 'image/png');
  }
  return <div className="tool-form">
    <label className="field-label">Theme name<input className="field-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={70} /></label>
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void load(e.dataTransfer.files[0]); }}>
      {preview ? <img src={preview} className="theme-preview" alt="Your wallpaper center cropped to the Switch home screen dimensions" /> : <div className="theme-placeholder"><span className="flex items-center gap-2"><FileImage size={20} />Drop your wallpaper here</span></div>}
    </div>
    <label className="field-label">Wallpaper image<input type="file" className="field-input" accept="image/png,image/jpeg,image/webp" onChange={(e) => void load(e.target.files?.[0])} /></label>
    <div className="tool-status" role="status">{status}</div>
    <div className="modal-actions"><Button onClick={download} disabled={!preview}><ArrowDownToLine />Export 1280 × 720 PNG</Button><Button variant="outline" onClick={onTransfer}><Wifi />Transfer a theme</Button></div>
    <p className="tool-note">This is a wallpaper preview and cropper, not an .nxtheme compiler. Build the actual package using <a href="https://github.com/exelix11/SwitchThemeInjector/releases/latest" target="_blank" rel="noreferrer">Switch Theme Injector</a>, then transfer it to /themes/ and install with NXThemes Installer on the console. Use a theme compatible with your firmware; keep a clean backup.</p>
  </div>;
}

function AmiiboTool() {
  const [query, setQuery] = useState('');
  const [series, setSeries] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState(`${figures.length} official amiibo · all series shown`);
  const seriesList = useMemo(() => Array.from(new Set(figures.map((figure) => figure.series))).sort((a, b) => a.localeCompare(b)), []);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return figures.filter((figure) => (series === 'all' || figure.series === series) && `${figure.name} ${figure.series} ${figure.type}`.toLowerCase().includes(search));
  }, [query, series]);
  const allVisibleSelected = filtered.length > 0 && filtered.every((figure) => selected.includes(figure.id));
  function toggleVisible() {
    const visibleIds = new Set(filtered.map((figure) => figure.id));
    setSelected((current) => allVisibleSelected ? current.filter((id) => !visibleIds.has(id)) : Array.from(new Set([...current, ...visibleIds])));
  }
  function generate() {
    if (!selected.length) return;
    try { downloadBytes(createAmiiboZip(selected), 'switchlab-emuiibo.zip'); setStatus(`Created ${selected.length} amiibo folder${selected.length === 1 ? '' : 's'}. Extract the ZIP to the root of your SD card.`); }
    catch (error) { setStatus(errorMessage(error)); }
  }
  function downloadJson() {
    const figure = figures.find((f) => f.id === selected[0]);
    if (!figure) return;
    const uuid = Array.from(crypto.getRandomValues(new Uint8Array(10)));
    uuid[0] = 4; uuid[7] = 0; uuid[8] = 0; uuid[9] = 0;
    downloadBytes(new TextEncoder().encode(JSON.stringify(amiiboMetadata(figure, new Date(), uuid), null, 2)), 'amiibo.json', 'application/json');
    setStatus(`Downloaded amiibo.json for ${figure.name}. Place it in /emuiibo/amiibo/<figure name>/ with an empty amiibo.flag file.`);
  }
  return <div className="tool-form">
    <div className="amiibo-filters">
      <label className="field-label">Search the full catalog<input type="search" className="field-input" placeholder="Search Zelda, Mario, Animal Crossing…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <label className="field-label">Series<select className="field-input" value={series} onChange={(event) => setSeries(event.target.value)}><option value="all">All series ({figures.length})</option>{seriesList.map((name) => <option key={name} value={name}>{name} ({figures.filter((figure) => figure.series === name).length})</option>)}</select></label>
    </div>
    <div className="amiibo-catalog-meta"><span>{filtered.length} shown · {selected.length} selected</span><div><Button type="button" variant="ghost" onClick={toggleVisible} disabled={!filtered.length}>{allVisibleSelected ? 'Clear visible' : 'Select visible'}</Button><Button type="button" variant="ghost" onClick={() => setSelected([])} disabled={!selected.length}>Clear all</Button></div></div>
    <div className="amiibo-list">{filtered.map((figure) => <label className="amiibo-option" key={figure.id}><input type="checkbox" checked={selected.includes(figure.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, figure.id] : current.filter((id) => id !== figure.id))} /><span className="amiibo-name">{figure.name}<small>{figure.series} · {figure.type}</small></span></label>)}{!filtered.length && <p className="tool-note">No amiibo match those filters.</p>}</div>
    <div className="modal-actions"><Button onClick={generate} disabled={!selected.length}><ArrowDownToLine />Generate {selected.length || ''} amiibo ZIP</Button><Button variant="outline" onClick={downloadJson} disabled={selected.length !== 1}><ArrowDownToLine />Download amiibo.json</Button></div>
    <div className="tool-status" role="status">{status}</div>
    <p className="tool-note">Includes all {figures.length} figures, cards, bands, yarn amiibo, and blocks from the bundled <a href="https://github.com/N3evin/AmiiboAPI" target="_blank" rel="noreferrer">AmiiboAPI catalog</a>. Requires <a href="https://github.com/XorTroll/emuiibo" target="_blank" rel="noreferrer">Emuiibo and its Tesla overlay</a>. ZIPs contain amiibo.json, amiibo.flag, and areas.json under /emuiibo/amiibo/. Duplicate releases get unique folder names. No retail .bin dumps, keys, or save data are included.</p>
  </div>;
}

function BridgeTool() {
  const [address, setAddress] = useState('');
  const [command, setCommand] = useState('');
  const [status, setStatus] = useState('Bridge disconnected. No commands have been sent.');
  const [connected, setConnected] = useState(false);
  const [toggles, setToggles] = useState<BridgeToggle[]>([]);
  const [requested, setRequested] = useState<Record<string, boolean>>({});
  const socketRef = useRef<WebSocket | null>(null);
  useEffect(() => () => { socketRef.current?.close(); }, []);
  function connect() {
    try {
      const url = safeLocalUrl(address, ['wss:', 'ws:']);
      socketRef.current?.close();
      const socket = new WebSocket(url.href); socketRef.current = socket;
      setStatus('Connecting to local relay…');
      socket.onopen = () => { setConnected(true); setStatus('WebSocket relay connected. Console status is not independently verified.'); };
      socket.onmessage = (event) => setStatus(`Relay reply: ${String(event.data).slice(0, 3000)}`);
      socket.onerror = () => { setConnected(false); setStatus('Relay connection failed. Check its address, certificate, and allowed origins. HTTPS sites generally require a secure wss:// relay.'); };
      socket.onclose = () => { setConnected(false); };
    } catch (error) { setStatus(errorMessage(error)); }
  }
  function send() {
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    try { const parsed: unknown = JSON.parse(command); socketRef.current.send(JSON.stringify(parsed)); setStatus('Command sent to relay. Waiting for its reply; no console change has been confirmed.'); }
    catch { setStatus('Enter a valid JSON command supported by your own relay.'); }
  }
  async function loadToggles(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 100000) throw new Error('Choose a configuration file smaller than 100 KB.');
      setToggles(parseBridgeToggles(JSON.parse(await file.text())));
      setRequested({});
      setStatus('Toggle definitions loaded. Connect your relay before sending a request.');
    } catch (error) { setStatus(errorMessage(error)); }
  }
  function toggle(entry: BridgeToggle, value: boolean) {
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    socketRef.current.send(JSON.stringify(value ? entry.on : entry.off));
    setRequested((current) => ({ ...current, [entry.id]: value }));
    setStatus(`Requested ${entry.label}: ${value ? 'on' : 'off'}. The switch shows your request, not a confirmed console state.`);
  }
  return <div className="tool-form">
    <div className="notice !mt-0">sys-botbase speaks TCP, not WebSockets. A separate local, authenticated WebSocket-to-TCP relay is required and is not included with this site. Never expose sys-botbase to the internet.</div>
    <label className="field-label">Local relay address<input className="field-input" type="url" placeholder="wss://your-local-relay:8443" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
    <Button variant="outline" onClick={connect} disabled={!address}><Plug />{connected ? 'Reconnect relay' : 'Connect relay'}</Button>
    <label className="field-label">Your game-specific toggle definitions (.json)<input className="field-input" type="file" accept=".json,application/json" onChange={(e) => void loadToggles(e.target.files?.[0])} /></label>
    {toggles.map((entry) => <div className="amiibo-option" key={entry.id}><span className="min-w-0 flex-1 break-words">{entry.label}<small className="block">Requested: {requested[entry.id] ? 'on' : 'off'} · unconfirmed</small></span><Switch aria-label={entry.label} checked={requested[entry.id] ?? false} disabled={!connected} onCheckedChange={(value) => toggle(entry, value)} /></div>)}
    <details className="bridge-spec"><summary>Toggle definition format</summary><p>Import an array with a unique id, label, and the exact on/off JSON messages your relay accepts. This site sends those messages unchanged. No game memory addresses are supplied.</p><code>{'[{"id":"my-mod","label":"My mod","on":{"action":"your-enable-command"},"off":{"action":"your-disable-command"}}]'}</code></details>
    <label className="field-label">Relay command (JSON)<textarea className="field-input min-h-24 font-mono" placeholder={'{"action":"your-relay-command"}'} value={command} onChange={(e) => setCommand(e.target.value)} /></label>
    <Button onClick={send} disabled={!connected || !command}><Send />Send command</Button>
    <div className="tool-status" role="status">{status}</div>
    <p className="tool-note">There is no universal cheat protocol or safe generic memory address. Commands must match your relay, exact game version, and build ID. Back up saves before making changes and keep mods offline. <a href="https://github.com/olliz0r/sys-botbase" target="_blank" rel="noreferrer">sys-botbase documentation ↗</a></p>
  </div>;
}

function MonitorTool() {
  const [address, setAddress] = useState('');
  const [stream, setStream] = useState('');
  const [status, setStatus] = useState('No stream connected.');
  const [telemetryAddress, setTelemetryAddress] = useState('');
  const [telemetry, setTelemetry] = useState<TelemetryReading | null>(null);
  const [telemetryStatus, setTelemetryStatus] = useState('Telemetry disconnected.');
  const telemetrySocket = useRef<WebSocket | null>(null);
  useEffect(() => () => { telemetrySocket.current?.close(); }, []);
  function connectTelemetry() {
    try {
      const url = safeLocalUrl(telemetryAddress, ['wss:', 'ws:']);
      telemetrySocket.current?.close(); setTelemetry(null);
      const socket = new WebSocket(url.href); telemetrySocket.current = socket;
      setTelemetryStatus('Connecting to your telemetry collector…');
      socket.onopen = () => setTelemetryStatus('Collector connected. Waiting for valid readings…');
      socket.onmessage = (event) => {
        try {
          const reading = parseTelemetry(JSON.parse(String(event.data)));
          if (!reading) { setTelemetryStatus('Collector sent an unsupported message. Expected cpuTemp, gpuTemp, and battery numbers.'); return; }
          setTelemetry(reading); setTelemetryStatus(`Last received ${new Date().toLocaleTimeString()}`);
        } catch { setTelemetryStatus('Collector sent invalid JSON.'); }
      };
      socket.onerror = () => { setTelemetry(null); setTelemetryStatus('Collector connection failed. Check its address and certificate.'); };
      socket.onclose = () => { setTelemetry(null); setTelemetryStatus('Telemetry disconnected.'); };
    } catch (error) { setTelemetryStatus(errorMessage(error)); }
  }
  return <form className="tool-form" onSubmit={(e) => { e.preventDefault(); try { setStream(safeLocalUrl(address).href); setStatus('Stream source loaded. Press play; playback support depends on your relay format.'); } catch (error) { setStatus(errorMessage(error)); } }}>
    <div className="notice !mt-0">SysDVR’s native USB/TCP output is not directly playable in a browser. Supply a browser-compatible HTTP video relay. SysDVR does not provide CPU/GPU or battery telemetry; those require a separate collector.</div>
    <label className="field-label">Video relay URL<input type="url" className="field-input" required placeholder="https://your-local-relay/stream.webm" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
    <Button type="submit"><Radio />Load stream</Button>
    {stream ? <video key={stream} className="theme-preview" controls playsInline src={stream} onPlaying={() => setStatus('Video is playing from your relay.')} onError={() => setStatus('The stream could not be played. Use a browser-supported MP4/WebM stream with a trusted certificate. Raw SysDVR output will not work.')} /> : <div className="theme-placeholder">No console stream</div>}
    <div className="grid grid-cols-3 gap-3 text-center"><div><p className="text-lg font-semibold">{telemetry?.cpuTemp ?? '—'}</p><p className="tool-note">CPU °C</p></div><div><p className="text-lg font-semibold">{telemetry?.gpuTemp ?? '—'}</p><p className="tool-note">GPU °C</p></div><div><p className="text-lg font-semibold">{telemetry?.battery ?? '—'}</p><p className="tool-note">Battery %</p></div></div>
    <div className="tool-status" role="status">{status}</div>
    <label className="field-label">Telemetry collector WebSocket (optional)<input className="field-input" type="url" placeholder="wss://your-local-collector:8443" value={telemetryAddress} onChange={(e) => setTelemetryAddress(e.target.value)} /></label>
    <Button type="button" variant="outline" disabled={!telemetryAddress} onClick={connectTelemetry}><Radio />Connect telemetry</Button>
    <p className="tool-note" role="status">{telemetryStatus}</p>
    <details className="bridge-spec"><summary>Collector message format</summary><p>Your separate collector must send JSON objects with cpuTemp and gpuTemp in Celsius, and battery as a percentage (0–100). Readings are cleared when the collector disconnects.</p><code>{'{"cpuTemp":42.5,"gpuTemp":40,"battery":86}'}</code></details>
    <p className="tool-note">Dashes are not live readings. A video relay and telemetry collector are not included. <a href="https://github.com/exelix11/SysDVR" target="_blank" rel="noreferrer">Set up SysDVR ↗</a></p>
  </form>;
}

function UpdatesTool({ releases, onReleases }: { releases: Record<string, ReleaseInfo>; onReleases: (releases: Record<string, ReleaseInfo>) => void }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('No release check has been made in this session.');
  async function check() {
    setBusy(true); setStatus('Checking the official GitHub repositories…');
    try { const result = await checkReleases(); onReleases(result); setStatus('Official release information refreshed. “Latest” does not guarantee compatibility with your console firmware.'); }
    catch (error) { setStatus(errorMessage(error)); }
    finally { setBusy(false); }
  }
  return <div className="tool-form"><Button onClick={check} disabled={busy}><RefreshCw className={busy ? 'animate-spin' : ''} />{busy ? 'Checking GitHub…' : 'Check official releases'}</Button>
    <div className="release-list">{releaseProjects.map((p) => <div className="release-row" key={p.name}><span className={`release-letter tone-${p.tone}`}>{p.letter}</span><strong>{p.name}</strong>{' '}<span className="release-version">{releases[p.name]?.tag ?? 'Not checked'}</span><a aria-label={`Download ${p.name} from GitHub`} href={releases[p.name]?.url ?? `https://github.com/${p.repo}/releases/latest`} target="_blank" rel="noreferrer"><ExternalLink /></a></div>)}</div>
    <div className="tool-status" role="status">{status}</div>
    <p className="tool-note">Read each project’s release notes before updating. Back up the SD card, BOOT0/BOOT1, eMMC, and saves first. Match Fusée to Atmosphère, and confirm support for your installed system firmware.</p>
    <p className="tool-note">This checker does not automatically install firmware, redistribute signature patches, or create an unverified all-in-one bundle. There is no single official sigpatch source. Download only trusted, compatible components directly from their maintainers.</p>
  </div>;
}

function SerialTool() {
  const [serial, setSerial] = useState('');
  const [result, setResult] = useState<SerialResult | null>(null);
  const labels: Record<SerialResult['status'], string> = { unpatched: 'Likely unpatched', 'possibly-patched': 'Possibly patched', patched: 'Patched', invalid: 'Not recognised' };
  return <form className="tool-form" onSubmit={(e) => { e.preventDefault(); setResult(checkSerial(serial)); }}>
    <label className="field-label">Serial number<input className="field-input font-mono uppercase" value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="XAW10000000000" maxLength={20} autoComplete="off" /></label>
    <Button type="submit" disabled={!serial.trim()}>Check my Switch</Button>
    {result && <div className={`serial-result serial-${result.status}`} role="status"><strong>{labels[result.status]}</strong>{' '}<span>{result.model}</span><p>{result.message}</p></div>}
    <p className="tool-note">Find the serial in System Settings → System → Serial Information, or on the sticker beside the USB-C port. The check runs only in your browser; nothing is sent anywhere. Ranges are community-reported and refurbished or repaired consoles can differ.</p>
  </form>;
}
