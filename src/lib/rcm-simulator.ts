/** Practice-only boot decisions. These helpers never access console hardware. */
export function simulatedBootMode(jig: boolean, volumeHeld: boolean, autoRcm: boolean): 'rcm' | 'stock' {
  return autoRcm || (jig && volumeHeld) ? 'rcm' : 'stock';
}

export function simulatedPayloadError(rcm: boolean, usb: boolean, sd: boolean): string | null {
  if (!rcm) return 'Enter RCM before sending the practice payload.';
  if (!usb) return 'Connect the virtual USB cable first.';
  if (!sd) return 'Failed to init SD card. Insert the virtual FAT32 microSD card.';
  return null;
}

export const solderPoints = ['3.3V', 'CLK', 'CMD', 'DAT0', 'SP1', 'SP2'] as const;
export type SolderPoint = typeof solderPoints[number];
export interface WorkbenchState {
  disconnected: boolean;
  flux: boolean;
  aligned: boolean;
  soldered: SolderPoint[];
  tested: SolderPoint[];
  insulated: boolean;
}
export const emptyWorkbench: WorkbenchState = { disconnected: false, flux: false, aligned: false, soldered: [], tested: [], insulated: false };
/** Values and heat threshold are teaching fixtures, not board-specific diagnostic specifications. */
export function solderPracticeError(state: WorkbenchState, temperature: number): string | null {
  if (!state.disconnected) return 'Battery is connected. Disconnect it before touching the board.';
  if (!state.flux) return 'Apply flux to the virtual pads first.';
  if (!state.aligned) return 'Align the model-specific flex first.';
  if (temperature > 380) return 'Overheat warning in this exercise. Lower the virtual iron temperature.';
  return null;
}
export function workbenchReady(state: WorkbenchState, shorted = false): boolean {
  return !shorted && state.disconnected && state.insulated && solderPoints.every((p) => state.soldered.includes(p) && state.tested.includes(p));
}
export function switch2PracticeCompatibility(firmware: string): 'documented' | 'patched' | 'unverified' {
  if (firmware === '23.0.1') return 'documented';
  const parts = firmware.split('.').map(Number);
  const major = parts[0] ?? 0;
  const minor = parts[1] ?? 0;
  if (major > 23 || (major === 23 && minor >= 5)) return 'patched';
  return 'unverified';
}
export function validSandboxTitleId(value: string): boolean {
  return /^[0-9a-f]{16}$/i.test(value);
}