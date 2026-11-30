import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { amiiboMetadata, centerCrop, createAmiiboZip, createRcmPayload, figures, MAX_PAYLOAD_BYTES, parseBridgeToggles, parseTelemetry, safeLocalUrl, THEME_HEIGHT, THEME_WIDTH } from '@/lib/console-tools';

describe('Switch theme output', () => {
  it('uses the requested 1280 × 720 output size', () => {
    expect([THEME_WIDTH, THEME_HEIGHT]).toEqual([1280, 720]);
    expect(centerCrop(1920, 1080)).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
  });
  it('center crops a portrait image without stretching', () => {
    const crop = centerCrop(900, 1600);
    expect(crop).toEqual({ x: 0, y: 546.875, width: 900, height: 506.25 });
    expect(crop.width / crop.height).toBe(1280 / 720);
  });
});

describe('RCM transport', () => {
  it('builds the established RCM header and places the user payload at the expected offset', () => {
    const bytes = createRcmPayload(new Uint8Array([0x12, 0x34, 0x56]));
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x30298);
    expect(view.getUint32(0x2a8, true)).toBe(0x4001f000);
    expect(Array.from(bytes.slice(0x102a8, 0x102ab))).toEqual([0x12, 0x34, 0x56]);
    expect(bytes.length % 0x1000).toBe(0);
  });
  it('rejects empty or oversized payloads before touching a device', () => {
    expect(() => createRcmPayload(new Uint8Array(0))).toThrow();
    expect(() => createRcmPayload(new Uint8Array(MAX_PAYLOAD_BYTES + 1))).toThrow();
  });
});

describe('Emuiibo generation', () => {
  it('includes all six Rise and Sunbreak figures requested', () => {
    expect(figures.filter((f) => f.series === 'Rise').map((f) => f.name)).toEqual(['Magnamalo', 'Palico', 'Palamute']);
    expect(figures.filter((f) => f.series === 'Sunbreak').map((f) => f.name)).toEqual(['Malzeno', 'Palico — Felyne Malzeno', 'Palamute — Canyne Malzeno']);
  });
  it('matches the official Emuiigen character-ID byte order and model number', () => {
    const figure = figures.find((f) => f.name === 'Magnamalo');
    if (!figure) throw new Error('Missing Magnamalo fixture');
    const meta = amiiboMetadata(figure, new Date(2026, 10, 30), Array.from({ length: 10 }, () => 0));
    expect(meta.id).toEqual({ game_character_id: 0x0835, character_variant: 0, figure_type: 0, model_number: 0x040f, series: 0x18 });
    expect(meta.first_write_date).toEqual({ y: 2026, m: 11, d: 30 });
  });
  it('packs real emuiibo folders, flags, and valid metadata instead of retail dumps', () => {
    const files = unzipSync(createAmiiboZip(['35080000040f1802']));
    expect(Object.keys(files).sort()).toEqual(['emuiibo/amiibo/Rise/Magnamalo/amiibo.flag', 'emuiibo/amiibo/Rise/Magnamalo/amiibo.json', 'emuiibo/amiibo/Rise/Magnamalo/areas.json']);
    const json = files['emuiibo/amiibo/Rise/Magnamalo/amiibo.json'];
    if (!json) throw new Error('Missing figure metadata');
    const metadata = JSON.parse(strFromU8(json));
    expect(metadata.uuid).toHaveLength(10);
    expect(metadata.uuid.slice(7)).toEqual([0, 0, 0]);
    expect(metadata.name).toBe('Magnamalo');
  });
});

describe('Local connection validation', () => {
  it('never accepts script URLs or credential-bearing addresses', () => {
    expect(() => safeLocalUrl('javascript:alert(1)')).toThrow();
    expect(() => safeLocalUrl('https://user:password@localhost')).toThrow();
    expect(safeLocalUrl('http://192.168.1.50:8000/').origin).toBe('http://192.168.1.50:8000');
  });
  it('shows only valid real telemetry messages and rejects impossible battery percentages', () => {
    expect(parseTelemetry({ cpuTemp: 42, gpuTemp: 40, battery: 86 })).toEqual({ cpuTemp: 42, gpuTemp: 40, battery: 86 });
    expect(parseTelemetry({ cpuTemp: '42', gpuTemp: 40, battery: 86 })).toBeNull();
    expect(parseTelemetry({ cpuTemp: 42, gpuTemp: 40, battery: 101 })).toBeNull();
    expect(parseTelemetry({ cpuTemp: NaN, gpuTemp: 40, battery: 86 })).toBeNull();
  });
  it('requires explicit relay messages for both toggle states and unique identifiers', () => {
    expect(parseBridgeToggles([{ id: 'one', label: 'My mod', on: { action: 'enable' }, off: { action: 'disable' } }])).toHaveLength(1);
    expect(() => parseBridgeToggles([{ id: 'one', label: 'My mod', on: {} }])).toThrow();
    expect(() => parseBridgeToggles([{ id: 'one', label: 'A', on: {}, off: {} }, { id: 'one', label: 'B', on: {}, off: {} }])).toThrow();
  });
});