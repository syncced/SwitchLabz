import { unzipSync, zipSync } from 'fflate';

// ---------- sys-clk ----------
export type ClkModel = 'v1' | 'v2' | 'lite' | 'oled';
export type ClkPreset = 'saver' | 'balanced' | 'max';
export interface ClkProfile { cpu: number; gpu: number; mem: number; hours: string }
const erista: Record<ClkPreset, ClkProfile> = {
  saver: { cpu: 1020, gpu: 307, mem: 1331, hours: '3.5–4.5 h' },
  balanced: { cpu: 1224, gpu: 460, mem: 1600, hours: '2.5–3.5 h' },
  max: { cpu: 1785, gpu: 768, mem: 1600, hours: '1.5–2.5 h' },
};
const mariko: Record<ClkPreset, ClkProfile> = {
  saver: { cpu: 1020, gpu: 307, mem: 1331, hours: '5–7 h' },
  balanced: { cpu: 1224, gpu: 460, mem: 1600, hours: '4–5.5 h' },
  max: { cpu: 1785, gpu: 921, mem: 1600, hours: '2.5–4 h' },
};
export function clkProfile(model: ClkModel, preset: ClkPreset): ClkProfile {
  const base = (model === 'v1' ? erista : mariko)[preset];
  // The Lite has a smaller battery than V2/OLED.
  if (model === 'lite') return { ...base, hours: { saver: '4–5.5 h', balanced: '3–4 h', max: '2–3 h' }[preset] };
  return base;
}
export function sysClkIni(model: ClkModel, preset: ClkPreset, titleId: string) {
  const id = titleId.trim().toUpperCase();
  if (!/^[0-9A-F]{16}$/.test(id)) throw new Error('Enter a 16-character hexadecimal title ID.');
  const p = clkProfile(model, preset);
  const lines = [`; SwitchLab ${preset} profile for ${model.toUpperCase()}`, `[${id}]`, `handheld_cpu=${p.cpu}`, `handheld_gpu=${p.gpu}`, `handheld_mem=${p.mem}`, `handheld_charging_cpu=${p.cpu}`, `handheld_charging_gpu=${p.gpu}`, `handheld_charging_mem=${p.mem}`];
  if (model !== 'lite') lines.push(`docked_cpu=${p.cpu}`, `docked_gpu=${Math.max(p.gpu, 768)}`, `docked_mem=1600`);
  return lines.join('\n') + '\n';
}

// ---------- Ban-protection auditor ----------
export interface AuditCheck { label: string; pass: boolean; detail: string }
export function parseIni(text: string) {
  const out: Record<string, Record<string, string>> = {};
  let section = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/[;#].*$/, '').trim();
    if (!line) continue;
    const s = /^\[(.+)\]$/.exec(line);
    if (s) { section = (s[1] ?? '').trim().toLowerCase(); out[section] ??= {}; continue; }
    const eq = line.indexOf('=');
    if (eq > 0) (out[section] ??= {})[line.slice(0, eq).trim().toLowerCase()] = line.slice(eq + 1).trim();
  }
  return out;
}
export function auditExosphere(text: string): AuditCheck[] {
  const exo = parseIni(text)['exosphere'] ?? {};
  return [
    { label: 'blank_prodinfo_emummc=1', pass: exo['blank_prodinfo_emummc'] === '1', detail: 'Hides your serial and certificates while running emuMMC.' },
    { label: 'blank_prodinfo_sysmmc', pass: true, detail: exo['blank_prodinfo_sysmmc'] === '1' ? 'Enabled: sysMMC cannot go online at all.' : 'Off: fine if you use sysMMC for official online play.' },
  ];
}
export function auditHosts(text: string): AuditCheck[] {
  const entries = text.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean).map((l) => l.split(/\s+/)).filter((p) => p.length >= 2);
  const blocked = (pattern: RegExp) => entries.some(([ip, host]) => (ip === '127.0.0.1' || ip === '0.0.0.0' || ip === '95.216.149.205') && host !== undefined && pattern.test(host));
  return [
    { label: '*nintendo.* blocked', pass: blocked(/^\*nintendo\.\*$/i), detail: 'Covers nintendo.com, .net, .jp and other telemetry domains.' },
    { label: '*nintendoswitch.* blocked', pass: blocked(/^\*nintendoswitch\.\*$/i), detail: 'Blocks Switch-specific service domains.' },
    { label: '*nintendo-europe.com blocked', pass: blocked(/^\*nintendo-europe\.com$/i), detail: 'Blocks the European service domain.' },
  ];
}

// ---------- Crash doctor ----------
const modules: Record<number, string> = { 1: 'Kernel', 2: 'FS (file system)', 3: 'OS', 5: 'NCM (content manager)', 9: 'Loader', 10: 'IPC (CMIF)', 11: 'IPC (HIPC)', 15: 'PM (process manager)', 21: 'SM (service manager)', 22: 'RO', 26: 'SPL (security)', 105: 'Settings', 110: 'NIFM (network)', 122: 'BCAT', 128: 'Applet manager', 162: 'Userland assert', 163: 'Fatal', 168: 'Userland crash' };
const knownErrors: Record<string, { title: string; fix: string[] }> = {
  '2168-0002': { title: 'Userland crash — data abort', fix: ['Usually an outdated Atmosphère after a firmware update, or a sysmodule that is not compatible.', 'Update Atmosphère and Hekate to the latest release.', 'Temporarily rename atmosphere/contents to contents_off and boot. If it works, restore modules one at a time to find the culprit.'] },
  '2162-0002': { title: 'Userland assert / abort', fix: ['A homebrew app or sysmodule deliberately aborted.', 'Update or remove the most recently installed homebrew.', 'Check atmosphere/crash_reports for the program ID that failed.'] },
  '2001-0123': { title: 'Kernel / boot issue', fix: ['Often a corrupted SD card or mismatched Atmosphère files.', 'Re-extract the latest Atmosphère over the SD card and run a FAT32 check on the card.'] },
  '2002-4518': { title: 'FS — SD card corruption', fix: ['The file system reported data errors.', 'Back up the card, run a disk check (Hekate > Tools > Archive bit fix also helps), or reformat as FAT32.'] },
  '2002-2654': { title: 'FS — missing system content', fix: ['Usually a theme or mod in atmosphere/contents for a different firmware.', 'Delete atmosphere/contents/0100000000001000 and re-install the theme for your firmware.'] },
};
const titleIds: Record<string, { name: string; fix: string }> = {
  '0100000000001000': { name: 'qlaunch (Home Menu) — custom themes', fix: 'Delete atmosphere/contents/0100000000001000 to remove a theme that crashes the Home Menu after a firmware update, then reinstall it with NXThemes Installer.' },
  '0100000000001013': { name: 'User page / profile applet — themes', fix: 'Delete atmosphere/contents/0100000000001013 if the user page crashes.' },
  '0100000000001007': { name: 'Player select applet — themes', fix: 'Delete atmosphere/contents/0100000000001007 if player select crashes.' },
  '010000000000BD00': { name: 'Mission Control sysmodule', fix: 'Update Mission Control to match your Atmosphère version, or remove atmosphere/contents/010000000000BD00.' },
  '0100000000000352': { name: 'Emuiibo sysmodule', fix: 'Update Emuiibo, or remove atmosphere/contents/0100000000000352.' },
  '00FF0000636C6BFF': { name: 'sys-clk sysmodule', fix: 'Update sys-clk or remove atmosphere/contents/00FF0000636C6BFF; reset config/sys-clk/config.ini.' },
  '430000000000000B': { name: 'sys-botbase sysmodule', fix: 'Update sys-botbase or remove atmosphere/contents/430000000000000B.' },
  '420000000000000E': { name: 'sys-ftpd sysmodule', fix: 'Update sys-ftpd or remove atmosphere/contents/420000000000000E.' },
};
export interface Diagnosis { kind: 'error' | 'title' | 'unknown'; title: string; fix: string[] }
export function diagnose(raw: string): Diagnosis {
  const value = raw.trim().toUpperCase().replace(/^0X/, '');
  const err = /^(2\d{3})-(\d{4})$/.exec(value);
  if (err) {
    const known = knownErrors[value];
    const mod = Number(err[1]) - 2000;
    const moduleName = modules[mod] ?? `module ${mod}`;
    if (known) return { kind: 'error', title: `${value}: ${known.title}`, fix: known.fix };
    return { kind: 'error', title: `${value}: ${moduleName}, description ${Number(err[2])}`, fix: ['Not in the SwitchLab list. Update Atmosphère, then check atmosphere/crash_reports and atmosphere/fatal_reports for the program ID.', 'Look up the code on switchbrew.org Error codes.'] };
  }
  if (/^[0-9A-F]{16}$/.test(value)) {
    const t = titleIds[value];
    if (t) return { kind: 'title', title: `${value}: ${t.name}`, fix: [t.fix] };
    return { kind: 'title', title: `${value}: not in the SwitchLab list`, fix: [`Remove atmosphere/contents/${value} temporarily to test whether it is the cause.`] };
  }
  return { kind: 'unknown', title: 'Unrecognised input', fix: ['Enter an error code like 2168-0002 or a 16-character program/title ID.'] };
}

// ---------- BMP ----------
/** Encode RGBA pixels as a 32-bit bottom-up BMP (BITMAPINFOHEADER, BI_RGB). */
export function encodeBmp32(width: number, height: number, rgba: Uint8ClampedArray | Uint8Array) {
  const size = 54 + width * height * 4;
  const out = new Uint8Array(size);
  const v = new DataView(out.buffer);
  out[0] = 0x42; out[1] = 0x4d;
  v.setUint32(2, size, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true);
  v.setInt32(18, width, true); v.setInt32(22, height, true); v.setUint16(26, 1, true); v.setUint16(28, 32, true);
  v.setUint32(34, width * height * 4, true); v.setInt32(38, 2835, true); v.setInt32(42, 2835, true);
  let o = 54;
  for (let y = height - 1; y >= 0; y--) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    out[o++] = rgba[i + 2] ?? 0; out[o++] = rgba[i + 1] ?? 0; out[o++] = rgba[i] ?? 0; out[o++] = rgba[i + 3] ?? 255;
  }
  return out;
}

// ---------- JKSV ----------
export interface SaveSlot { key: string; game: string; slot: string; files: number; bytes: number }
function slotKey(path: string) {
  const parts = path.replace(/^JKSV\//i, '').split('/').filter(Boolean);
  if (parts.length >= 3) return { game: parts[0]!, slot: parts[1]! };
  if (parts.length === 2) return { game: parts[0]!, slot: '(root)' };
  return { game: '(root)', slot: '(root)' };
}
export function readSaveArchive(bytes: Uint8Array) {
  const files = unzipSync(bytes);
  const slots = new Map<string, SaveSlot>();
  for (const [path, data] of Object.entries(files)) {
    if (path.endsWith('/')) continue;
    const { game, slot } = slotKey(path);
    const key = `${game}/${slot}`;
    const s = slots.get(key) ?? { key, game, slot, files: 0, bytes: 0 };
    s.files++; s.bytes += data.length; slots.set(key, s);
  }
  return { files, slots: [...slots.values()].sort((a, b) => a.key.localeCompare(b.key)) };
}
export function cleanSlotName(name: string) { return name.replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 64); }
export function exportSaveArchive(files: Record<string, Uint8Array>, renames: Record<string, string>) {
  const out: Record<string, Uint8Array> = {};
  for (const [path, data] of Object.entries(files)) {
    if (path.endsWith('/')) continue;
    const prefix = /^JKSV\//i.test(path) ? path.slice(0, 5) : '';
    const parts = path.slice(prefix.length).split('/');
    if (parts.length >= 3) {
      const next = cleanSlotName(renames[`${parts[0]}/${parts[1]}`] ?? '');
      if (next) parts[1] = next;
    }
    out[prefix + parts.join('/')] = data;
  }
  return zipSync(out);
}
export function timestamp(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// ---------- Stick circularity ----------
/** Samples are [x, y] in -1..1. Returns % of an ideal circle the outer edge reaches, averaged over 32 sectors. */
export function circularity(samples: [number, number][]) {
  const sectors = new Array<number>(32).fill(0);
  for (const [x, y] of samples) {
    const r = Math.hypot(x, y);
    const s = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * 32) % 32;
    sectors[s] = Math.max(sectors[s] ?? 0, r);
  }
  const filled = sectors.filter((r) => r > 0.3);
  if (filled.length < 24) return null;
  const err = filled.reduce((acc, r) => acc + Math.abs(1 - Math.min(r, 1.3)), 0) / filled.length;
  return Math.max(0, Math.round((1 - err) * 1000) / 10);
}
