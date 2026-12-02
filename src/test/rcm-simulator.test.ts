import { describe, expect, it } from 'vitest';
import { simulatedBootMode, simulatedPayloadError } from '@/lib/rcm-simulator';

describe('Practice console boot sequence', () => {
  it('requires both the jig and Volume + for manual RCM', () => {
    expect(simulatedBootMode(true, true, false)).toBe('rcm');
    expect(simulatedBootMode(false, true, false)).toBe('stock');
    expect(simulatedBootMode(true, false, false)).toBe('stock');
  });
  it('AutoRCM enters RCM without the jig or held volume button', () => {
    expect(simulatedBootMode(false, false, true)).toBe('rcm');
  });
  it('requires RCM, a cable and the practice SD pack to load Nyx', () => {
    expect(simulatedPayloadError(false, true, true)).toBe('Enter RCM before sending the practice payload.');
    expect(simulatedPayloadError(true, false, true)).toBe('Connect the virtual USB cable first.');
    expect(simulatedPayloadError(true, true, false)).toBe('Failed to init SD card. Insert the virtual FAT32 microSD card.');
    expect(simulatedPayloadError(true, true, true)).toBeNull();
  });
});