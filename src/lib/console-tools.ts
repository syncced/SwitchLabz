import { strToU8, zipSync } from 'fflate';

export const THEME_WIDTH = 1280;
export const THEME_HEIGHT = 720;
export function centerCrop(width: number, height: number) {
  if (width <= 0 || height <= 0) throw new Error('Choose a valid image.');
  const targetRatio = THEME_WIDTH / THEME_HEIGHT;
  const cropWidth = Math.min(width, height * targetRatio);
  const cropHeight = cropWidth / targetRatio;
  return { x: (width - cropWidth) / 2, y: (height - cropHeight) / 2, width: cropWidth, height: cropHeight };
}

export function downloadBytes(bytes: Uint8Array, filename: string, type = 'application/zip') {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy.buffer], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const figures = [
  { name: 'Magnamalo', series: 'Rise', id: '35080000040f1802' },
  { name: 'Palico', series: 'Rise', id: '3509000004101802' },
  { name: 'Palamute', series: 'Rise', id: '350a000004111802' },
  { name: 'Malzeno', series: 'Sunbreak', id: '350b0000042d1802' },
  { name: 'Palico — Felyne Malzeno', series: 'Sunbreak', id: '35090100042b1802' },
  { name: 'Palamute — Canyne Malzeno', series: 'Sunbreak', id: '350a0100042c1802' },
];

export function amiiboMetadata(figure: (typeof figures)[number], now: Date, uuid: number[]) {
  const date = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  return {
    first_write_date: date,
    last_write_date: date,
    name: figure.name.split(' — ')[0]?.slice(0, 10) ?? 'amiibo',
    mii_charinfo_file: 'mii-charinfo.bin',
    uuid,
    use_random_uuid: false,
    version: 0,
    write_counter: 0,
    id: {
      // Emuiigen reverses the character ID's bytes, but not the model number.
      game_character_id: Number.parseInt(figure.id.slice(2, 4) + figure.id.slice(0, 2), 16),
      character_variant: Number.parseInt(figure.id.slice(4, 6), 16),
      figure_type: Number.parseInt(figure.id.slice(6, 8), 16),
      model_number: Number.parseInt(figure.id.slice(8, 12), 16),
      series: Number.parseInt(figure.id.slice(12, 14), 16),
    },
  };
}

export function createAmiiboZip(selectedIds: string[]) {
  const files: Record<string, Uint8Array> = {};
  for (const figure of figures.filter((f) => selectedIds.includes(f.id))) {
    const folder = `emuiibo/amiibo/${figure.series}/${figure.name.replace(/[^a-zA-Z0-9 -]/g, '')}`;
    const uuid = Array.from(crypto.getRandomValues(new Uint8Array(10)));
    // NFC UID manufacturer byte; Emuiibo accepts a 10-byte UUID.
    uuid[0] = 4;
    uuid[7] = 0;
    uuid[8] = 0;
    uuid[9] = 0;
    const metadata = amiiboMetadata(figure, new Date(), uuid);
    files[`${folder}/amiibo.json`] = strToU8(JSON.stringify(metadata, null, 2));
    files[`${folder}/amiibo.flag`] = new Uint8Array(0);
    files[`${folder}/areas.json`] = strToU8(JSON.stringify({ areas: [], current_area_access_id: 0 }));
  }
  return zipSync(files);
}

// Transport adapted from atlas44/web-fusee-launcher (MIT, 2018).
// See THIRD_PARTY_NOTICES.md for the full license.
const intermezzo = new Uint8Array([
  0x44,0x00,0x9f,0xe5,0x01,0x11,0xa0,0xe3,0x40,0x20,0x9f,0xe5,0x00,0x20,0x42,0xe0,
  0x08,0x00,0x00,0xeb,0x01,0x01,0xa0,0xe3,0x10,0xff,0x2f,0xe1,0x00,0x00,0xa0,0xe1,
  0x2c,0x00,0x9f,0xe5,0x2c,0x10,0x9f,0xe5,0x02,0x28,0xa0,0xe3,0x01,0x00,0x00,0xeb,
  0x20,0x00,0x9f,0xe5,0x10,0xff,0x2f,0xe1,0x04,0x30,0x90,0xe4,0x04,0x30,0x81,0xe4,
  0x04,0x20,0x52,0xe2,0xfb,0xff,0xff,0x1a,0x1e,0xff,0x2f,0xe1,0x20,0xf0,0x01,0x40,
  0x5c,0xf0,0x01,0x40,0x00,0x00,0x02,0x40,0x00,0x00,0x01,0x40,
]);
export const MAX_PAYLOAD_BYTES = 0x20000;
export function createRcmPayload(payload: Uint8Array) {
  if (!payload.length || payload.length > MAX_PAYLOAD_BYTES) throw new Error('Select a non-empty .bin payload no larger than 128 KiB.');
  const repeatCount = (0x4001f000 - 0x40010000) / 4;
  const offset = 0x2a8 + 4 * repeatCount;
  const bytes = new Uint8Array(Math.ceil((offset + 0x1000 + payload.byteLength) / 0x1000) * 0x1000);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x30298, true);
  for (let i = 0; i < repeatCount; i++) view.setUint32(0x2a8 + i * 4, 0x4001f000, true);
  bytes.set(intermezzo, offset);
  bytes.set(payload, offset + 0x1000);
  return bytes;
}

export interface RcmDevice {
  productName?: string;
  configuration: { configurationValue: number } | null;
  open(): Promise<void>;
  close(): Promise<void>;
  selectConfiguration(value: number): Promise<void>;
  claimInterface(value: number): Promise<void>;
  transferIn(endpoint: number, length: number): Promise<{ status: string }>;
  transferOut(endpoint: number, data: Uint8Array): Promise<{ status: string }>;
  controlTransferIn(setup: { requestType: string; recipient: string; request: number; value: number; index: number }, length: number): Promise<unknown>;
}
interface BrowserUsb { requestDevice(options: { filters: { vendorId: number; productId: number }[] }): Promise<RcmDevice> }
export function browserUsb(): BrowserUsb | undefined {
  return (navigator as Navigator & { usb?: BrowserUsb }).usb;
}
export async function requestRcmDevice() {
  const usb = browserUsb();
  if (!usb) throw new Error('WebUSB is unavailable. Use Chrome or Chromium on Android, Linux, macOS, or ChromeOS. iOS and Firefox are not supported.');
  return usb.requestDevice({ filters: [{ vendorId: 0x0955, productId: 0x7321 }] });
}
export async function injectPayload(device: RcmDevice, file: File, log: (line: string) => void) {
  const payload = createRcmPayload(new Uint8Array(await file.arrayBuffer()));
  await device.open();
  try {
    if (!device.configuration) await device.selectConfiguration(1);
    await device.claimInterface(0);
    const response = await device.transferIn(1, 16);
    if (response.status !== 'ok') throw new Error('Could not read the console RCM response.');
    log('RCM device responded. Sending payload…');
    let writes = 0;
    for (let offset = 0; offset < payload.length; offset += 0x1000) {
      const result = await device.transferOut(1, payload.slice(offset, offset + 0x1000));
      if (result.status !== 'ok') throw new Error('USB transfer failed. Re-enter RCM and try again.');
      writes++;
    }
    if (writes % 2 === 0) await device.transferOut(1, new Uint8Array(0x1000));
    log('Payload transferred. Sending RCM trigger…');
    try {
      await device.controlTransferIn({ requestType: 'standard', recipient: 'interface', request: 0, value: 0, index: 0 }, 0x7000);
      log('Trigger sent. Check the console screen; boot success cannot be confirmed from this browser.');
    } catch (error) {
      log(`Trigger returned: ${error instanceof Error ? error.message : 'USB disconnected'}. A disconnect can occur during launch, but is not proof of success. Check your console.`);
    }
  } finally {
    try { await device.close(); } catch { /* The console can disconnect while booting. */ }
  }
}

export const releaseProjects = [
  { name: 'Atmosphère', repo: 'Atmosphere-NX/Atmosphere', letter: 'A', tone: 'blue' },
  { name: 'Hekate', repo: 'CTCaer/hekate', letter: 'H', tone: 'violet' },
  { name: 'NXThemes Installer', repo: 'exelix11/SwitchThemeInjector', letter: 'N', tone: 'rose' },
];
export interface ReleaseInfo { tag: string; url: string }
export async function checkReleases(): Promise<Record<string, ReleaseInfo>> {
  const pairs = await Promise.all(releaseProjects.map(async (project) => {
    const response = await fetch(`https://api.github.com/repos/${project.repo}/releases/latest`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}. Try again later or open the official release page.`);
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || !('tag_name' in result) || typeof result.tag_name !== 'string' || !('html_url' in result) || typeof result.html_url !== 'string') throw new Error('GitHub returned an unexpected release response.');
    return [project.name, { tag: result.tag_name, url: result.html_url }] as const;
  }));
  return Object.fromEntries(pairs);
}

export function safeLocalUrl(value: string, protocols = ['https:', 'http:']) {
  const url = new URL(value);
  if (!protocols.includes(url.protocol)) throw new Error(`Use ${protocols.join(' or ')} for the connection address.`);
  if (url.username || url.password) throw new Error('Do not include credentials in a connection address.');
  return url;
}

export interface TelemetryReading { cpuTemp: number; gpuTemp: number; battery: number }
export function parseTelemetry(value: unknown): TelemetryReading | null {
  if (!value || typeof value !== 'object') return null;
  if (!('cpuTemp' in value) || !('gpuTemp' in value) || !('battery' in value)) return null;
  const { cpuTemp, gpuTemp, battery } = value;
  if (typeof cpuTemp !== 'number' || typeof gpuTemp !== 'number' || typeof battery !== 'number') return null;
  if (![cpuTemp, gpuTemp, battery].every(Number.isFinite) || battery < 0 || battery > 100) return null;
  return { cpuTemp, gpuTemp, battery };
}

export interface BridgeToggle { id: string; label: string; on: unknown; off: unknown }
export function parseBridgeToggles(value: unknown): BridgeToggle[] {
  if (!Array.isArray(value) || value.length > 50) throw new Error('Use an array of up to 50 toggle definitions.');
  const ids = new Set<string>();
  return value.map((entry: unknown) => {
    if (!entry || typeof entry !== 'object' || !('id' in entry) || !('label' in entry) || !('on' in entry) || !('off' in entry)) throw new Error('Each toggle needs id, label, on, and off fields.');
    if (typeof entry.id !== 'string' || typeof entry.label !== 'string' || !entry.id || !entry.label || entry.label.length > 80 || ids.has(entry.id)) throw new Error('Each toggle needs a unique ID and a label of up to 80 characters.');
    ids.add(entry.id);
    return { id: entry.id, label: entry.label, on: entry.on, off: entry.off };
  });
}
