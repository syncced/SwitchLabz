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