import { describe, expect, it } from 'vitest';
import { checkSerial } from '@/lib/serial-check';

describe('checkSerial', () => {
  it('reports early XAW1 as unpatched', () => expect(checkSerial('XAW10000000001').status).toBe('unpatched'));
  it('reports mixed XAW1 range as possibly patched', () => expect(checkSerial('XAW10080000000').status).toBe('possibly-patched'));
  it('reports late XAW1 as patched', () => expect(checkSerial('XAW10200000000').status).toBe('patched'));
  it('reports OLED as patched', () => expect(checkSerial('XTW70000000000').status).toBe('patched'));
  it('reports Lite as patched', () => expect(checkSerial('xjw 1000 0000 000').status).toBe('patched'));
  it('rejects garbage', () => expect(checkSerial('hello').status).toBe('invalid'));
});
