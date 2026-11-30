export type SerialStatus = 'unpatched' | 'possibly-patched' | 'patched' | 'invalid';
export interface SerialResult { status: SerialStatus; model: string; message: string }

// Community-reported HAC-001 ranges (switch.hacks.guide / ismyswitchpatched). Not a guarantee.
const v1Ranges: Record<string, { safeBelow: number; unsureBelow: number }> = {
  XAW1: { safeBelow: 10074000000, unsureBelow: 10120000000 },
  XAW4: { safeBelow: 40011000000, unsureBelow: 40012000000 },
  XAW7: { safeBelow: 70017800000, unsureBelow: 70030000000 },
  XAJ1: { safeBelow: 10020000000, unsureBelow: 10030000000 },
  XAJ4: { safeBelow: 40046000000, unsureBelow: 40083000000 },
  XAJ7: { safeBelow: 70040000000, unsureBelow: 70063000000 },
};
const patchedFamilies: Record<string, string> = {
  XKW: 'Switch V2 (HAC-001(-01))', XKJ: 'Switch V2 (HAC-001(-01))', XKK: 'Switch V2 (HAC-001(-01))', XKT: 'Switch V2 (HAC-001(-01))',
  XJW: 'Switch Lite (HDH-001)', XJJ: 'Switch Lite (HDH-001)', XWW: 'Switch Lite (HDH-001)',
  XTW: 'Switch OLED (HEG-001)', XTJ: 'Switch OLED (HEG-001)', XTK: 'Switch OLED (HEG-001)',
};

export function checkSerial(raw: string): SerialResult {
  const serial = raw.toUpperCase().replace(/[\s-]/g, '');
  if (!/^X[A-Z]{2}[0-9]{11}$/.test(serial) && !/^X[A-Z]{2}[0-9]{10}$/.test(serial)) {
    return { status: 'invalid', model: 'Unknown', message: 'Enter the serial as shown on the console: three letters followed by 10–11 digits, e.g. XAW10000000000.' };
  }
  const family = serial.slice(0, 3);
  const patchedModel = patchedFamilies[family];
  if (patchedModel) return { status: 'patched', model: patchedModel, message: 'This model is patched against the RCM exploit. Only a hardware modchip can run custom firmware.' };
  const prefix = serial.slice(0, 4);
  const range = v1Ranges[prefix];
  const number = Number(serial.slice(3, 14));
  if (range) {
    if (number < range.safeBelow) return { status: 'unpatched', model: 'Original Switch V1 (HAC-001)', message: 'This serial falls in a range reported as unpatched. Confirm with an RCM jig before relying on it.' };
    if (number < range.unsureBelow) return { status: 'possibly-patched', model: 'Original Switch V1 (HAC-001)', message: 'This serial is in a mixed range. Some units are unpatched, others are not. The only proof is testing in RCM.' };
    return { status: 'patched', model: 'Original Switch V1 (HAC-001)', message: 'This V1 serial is reported as factory-patched. A modchip is required.' };
  }
  if (family === 'XAW' || family === 'XAJ' || family === 'XAK') {
    return { status: 'patched', model: 'Original Switch V1 (HAC-001)', message: 'Refurbished, Korean, or late V1 batches are reported as patched.' };
  }
  return { status: 'invalid', model: 'Unknown', message: 'This prefix is not a recognised Switch serial.' };
}
