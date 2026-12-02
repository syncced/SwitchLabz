import { describe, expect, it } from 'vitest';
import { emptyWorkbench, solderPoints, solderPracticeError, workbenchReady, switch2PracticeCompatibility, validSandboxTitleId, simulatedBootMode, simulatedPayloadError } from '@/lib/rcm-simulator';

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

describe('Hardware practice safety', () => {
  it('blocks soldering before the battery is disconnected', () => {
    expect(solderPracticeError(emptyWorkbench, 330)).toBe('Battery is connected. Disconnect it before touching the board.');
  });
  it('requires flux and alignment before soldering', () => {
    expect(solderPracticeError({ ...emptyWorkbench, disconnected: true }, 330)).toBe('Apply flux to the virtual pads first.');
    expect(solderPracticeError({ ...emptyWorkbench, disconnected: true, flux: true }, 330)).toBe('Align the model-specific flex first.');
  });
  it('flags the illustrative heat threshold', () => {
    const ready = { ...emptyWorkbench, disconnected: true, flux: true, aligned: true };
    expect(solderPracticeError(ready, 390)).toBe('Overheat warning in this exercise. Lower the virtual iron temperature.');
    expect(solderPracticeError(ready, 330)).toBeNull();
  });
  it('requires all six joints checked and insulated before reconnection', () => {
    const ready = { ...emptyWorkbench, disconnected: true, soldered: [...solderPoints], tested: [...solderPoints], insulated: true };
    expect(workbenchReady(ready)).toBe(true);
    expect(workbenchReady({ ...ready, tested: ['3.3V'] })).toBe(false);
    expect(workbenchReady({ ...ready, insulated: false })).toBe(false);
  });
  it('blocks reconnection with a simulated solder bridge', () => {
    const ready = { ...emptyWorkbench, disconnected: true, soldered: [...solderPoints], tested: [...solderPoints], insulated: true };
    expect(workbenchReady(ready, true)).toBe(false);
    expect(workbenchReady(ready, false)).toBe(true);
  });
});
describe('Switch 2 documented research target', () => {
  it('allows only the source-documented 23.0.1 practice target', () => {
    expect(switch2PracticeCompatibility('23.0.1')).toBe('documented');
    expect(switch2PracticeCompatibility('22.0.0')).toBe('unverified');
  });
  it('blocks the reported patched 23.5.0 OS escape', () => {
    expect(switch2PracticeCompatibility('23.5.0')).toBe('patched');
    expect(switch2PracticeCompatibility('24.0.0')).toBe('patched');
  });
  it('validates 16-hex-digit title IDs for virtual mod folders', () => {
    expect(validSandboxTitleId('0100000000010000')).toBe(true);
    expect(validSandboxTitleId('../romfs')).toBe(false);
    expect(validSandboxTitleId('010000000001000Z')).toBe(false);
  });
});