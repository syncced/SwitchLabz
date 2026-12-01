import { useEffect, useRef, useState } from 'react';
import { Download, Gauge, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadBytes } from '@/lib/console-tools';
import { diagnose, encodeBmp32, exportSaveArchive, readSaveArchive, timestamp, type Diagnosis, type SaveSlot } from '@/lib/pro-tools';
import { LabCard } from './lab-card';

export function BootlogoStudio() {
  const preview = useRef<HTMLCanvasElement>(null);
  const [bmp, setBmp] = useState<Uint8Array | null>(null);
  const [status, setStatus] = useState('Choose an image to begin.');
  async function load(file: File | undefined) {
    if (!file) return;
    const img = await createImageBitmap(file).catch(() => null);
    if (!img) { setStatus('That file could not be read as an image.'); return; }
    const land = document.createElement('canvas'); land.width = 1280; land.height = 720;
    const lc = land.getContext('2d')!; lc.fillStyle = '#000'; lc.fillRect(0, 0, 1280, 720);
    const s = Math.max(1280 / img.width, 720 / img.height);
    lc.drawImage(img, (1280 - img.width * s) / 2, (720 - img.height * s) / 2, img.width * s, img.height * s);
    preview.current?.getContext('2d')?.drawImage(land, 0, 0);
    const rot = document.createElement('canvas'); rot.width = 720; rot.height = 1280;
    const rc = rot.getContext('2d')!; rc.translate(0, 1280); rc.rotate(-Math.PI / 2); rc.drawImage(land, 0, 0);
    setBmp(encodeBmp32(720, 1280, rc.getImageData(0, 0, 720, 1280).data));
    setStatus('Ready: 720 × 1280, 32-bit BMP, rotated 90° counter-clockwise.');
  }
  return <LabCard id="bootlogo" title="Hekate bootlogo.bmp Splash Studio" what="Crops any image to 1280×720, previews it on a Switch boot screen, rotates it 90° counter-clockwise to 720×1280 and saves a 32-bit BMP." need="Hekate. Copy the file to /bootloader/bootlogo.bmp on your SD card.">
    <div className="tool-form">
      <label className="field-label">Splash image<input className="field-input" type="file" accept="image/*" onChange={(e) => void load(e.target.files?.[0])} /></label>
      <div className="boot-frame"><canvas ref={preview} width={1280} height={720} aria-label="Boot screen preview" /></div>
      <p className="tool-status" role="status">{status}</p>
      <Button disabled={!bmp} onClick={() => bmp && downloadBytes(bmp, 'bootlogo.bmp', 'image/bmp')}><Download />Download bootlogo.bmp</Button>
    </div>
  </LabCard>;
}

export function CrashDoctor() {
  const [q, setQ] = useState('2168-0002');
  const [d, setD] = useState<Diagnosis | null>(null);
  return <LabCard id="crash-doctor" title="Atmosphère Crash & Black-Screen Doctor" what="Decodes Atmosphère error codes and program/title IDs, names the module at fault and gives plain-English fix steps." need="The error code from the crash screen, or a folder name from atmosphere/contents.">
    <form className="tool-form" onSubmit={(e) => { e.preventDefault(); setD(diagnose(q)); }}>
      <label className="field-label">Error code or title ID<input className="field-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="2168-0002 or 0100000000001000" /></label>
      <Button type="submit"><Search />Diagnose</Button>
      {d && <div className="tool-status" role="status"><strong>{d.title}</strong><ol className="fix-list">{d.fix.map((f) => <li key={f}>{f}</li>)}</ol></div>}
      <details className="bridge-spec"><summary>Black screen after boot?</summary><p>Hold Power for 12 seconds. Then remove atmosphere/contents (rename it), update Atmosphère and Hekate, and boot again. If it still fails, check the SD card for corruption and restore your NAND backup only as a last resort.</p></details>
    </form>
  </LabCard>;
}

export function SaveOrganiser() {
  const [files, setFiles] = useState<Record<string, Uint8Array> | null>(null);
  const [slots, setSlots] = useState<SaveSlot[]>([]);
  const [renames, setRenames] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('Load a JKSV .zip backup.');
  async function load(f: File | undefined) {
    if (!f) return;
    try { const r = readSaveArchive(new Uint8Array(await f.arrayBuffer())); setFiles(r.files); setSlots(r.slots); setRenames({}); setStatus(`${r.slots.length} save slots found.`); }
    catch { setStatus('That file is not a readable .zip archive.'); }
  }
  return <LabCard id="jksv-organiser" title="JKSV Save Archive Organiser" what="Opens a JKSV .zip backup in your browser, lists games and save slots, lets you rename slots, and exports a timestamped archive." need="A .zip of your JKSV folder. Nothing is uploaded.">
    <div className="tool-form">
      <label className="field-label">JKSV backup (.zip)<input className="field-input" type="file" accept=".zip" onChange={(e) => void load(e.target.files?.[0])} /></label>
      <p className="tool-status" role="status">{status}</p>
      {slots.map((s) => <div key={s.key} className="slot-row"><span className="min-w-0 truncate"><b>{s.game}</b> · {s.files} files · {(s.bytes / 1024).toFixed(1)} KB</span><input className="field-input" aria-label={`Rename ${s.key}`} defaultValue={s.slot} disabled={s.slot === '(root)'} onChange={(e) => setRenames({ ...renames, [s.key]: e.target.value })} /></div>)}
      <Button disabled={!files} onClick={() => files && downloadBytes(exportSaveArchive(files, renames), `JKSV_backup_${timestamp(new Date())}.zip`)}><Download />Export timestamped backup</Button>
    </div>
  </LabCard>;
}

interface DirHandle { getFileHandle(n: string, o?: { create?: boolean }): Promise<{ createWritable(): Promise<{ write(d: Uint8Array): Promise<void>; close(): Promise<void> }>; getFile(): Promise<File> }>; removeEntry(n: string): Promise<void> }
export function SdBenchmark() {
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<{ write: number; read: number } | null>(null);
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported('showDirectoryPicker' in window), []);
  async function run() {
    try {
      const dir = await (window as unknown as { showDirectoryPicker(o: { mode: string }): Promise<DirHandle> }).showDirectoryPicker({ mode: 'readwrite' });
      const size = 128 * 1024 * 1024; const chunk = new Uint8Array(8 * 1024 * 1024); crypto.getRandomValues(chunk.subarray(0, 65536));
      setStatus('Writing 128 MB test file…'); setResult(null);
      const fh = await dir.getFileHandle('switchlab-speedtest.tmp', { create: true });
      const w = await fh.createWritable(); const t0 = performance.now();
      for (let i = 0; i < size / chunk.length; i++) await w.write(chunk);
      await w.close(); const write = size / 1048576 / ((performance.now() - t0) / 1000);
      setStatus('Reading back…'); const t1 = performance.now();
      const file = await fh.getFile(); const reader = file.stream().getReader(); for (;;) { const r = await reader.read(); if (r.done) break; }
      const read = size / 1048576 / ((performance.now() - t1) / 1000);
      await dir.removeEntry('switchlab-speedtest.tmp');
      setResult({ write, read }); setStatus('Done. Test file deleted.');
    } catch (e) { setStatus(e instanceof Error && e.name === 'AbortError' ? 'Cancelled.' : `Test failed: ${e instanceof Error ? e.message : 'unknown error'}`); }
  }
  return <LabCard id="sd-benchmark" title="SD Card Read/Write Speed Benchmark" what="Writes and reads a 128 MB file on the drive you choose to measure sequential speed before you set up emuMMC." need="Chrome or Edge on a desktop and the microSD card in a reader. Phones and Firefox/Safari lack this browser feature.">
    <div className="tool-form">
      <Button disabled={!supported} onClick={() => void run()}><Gauge />Choose SD card & run test</Button>
      {!supported && <p className="tool-note">Your browser does not support folder access. Use desktop Chrome or Edge.</p>}
      {status && <p className="tool-status" role="status">{status}</p>}
      {result && <div className="stat-row"><span><b>{result.write.toFixed(1)}</b>MB/s write {result.write >= 30 ? '· U3 ✓' : '· below U3'}</span><span><b>{result.read.toFixed(1)}</b>MB/s read</span></div>}
      <p className="tool-note">U3 means at least 30 MB/s sustained write. A2 is about random small-file speed, which this sequential test cannot confirm. Reads may be faster than real due to system caching, and a slow card reader limits results.</p>
    </div>
  </LabCard>;
}
