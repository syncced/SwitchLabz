import { describe, expect, it } from 'vitest';
import { strToU8, unzipSync, zipSync } from 'fflate';
import { auditExosphere, auditHosts, circularity, diagnose, encodeBmp32, exportSaveArchive, readSaveArchive, sysClkIni } from '@/lib/pro-tools';
import { buildPack, hostsBlocklist, packConfigFiles } from '@/lib/sd-pack';

describe('sd pack', () => {
  it('writes hekate_ipl.ini and ban-protection configs', () => {
    const files = packConfigFiles({ model: 'v1', banProtection: true, components: [] });
    expect(files['bootloader/hekate_ipl.ini']).toContain('pkg3=atmosphere/package3');
    expect(files['exosphere.ini']).toContain('blank_prodinfo_emummc=1');
    expect(files['atmosphere/hosts/emummc.txt']).toContain('*nintendo.*');
  });
  it('omits ban protection when unticked and keeps folders', () => {
    const zip = unzipSync(buildPack({ model: 'modchip', banProtection: false, components: [] }, {}));
    expect(zip['exosphere.ini']).toBeUndefined();
    expect(Object.keys(zip)).toContain('switch/.keep');
  });
});
describe('auditor', () => {
  it('passes the SwitchLab hosts file and fails an empty one', () => {
    expect(auditHosts(hostsBlocklist).every((c) => c.pass)).toBe(true);
    expect(auditHosts('').some((c) => c.pass)).toBe(false);
  });
  it('requires blank_prodinfo_emummc=1', () => {
    expect(auditExosphere('[exosphere]\nblank_prodinfo_emummc=1')[0]?.pass).toBe(true);
    expect(auditExosphere('[exosphere]\nblank_prodinfo_emummc=0')[0]?.pass).toBe(false);
  });
});
describe('crash doctor', () => {
  it('identifies 2168-0002 and the theme title ID', () => {
    expect(diagnose('2168-0002').title).toContain('Userland crash');
    expect(diagnose('0100000000001000').title).toContain('qlaunch');
    expect(diagnose('hello').kind).toBe('unknown');
  });
});
describe('sys-clk', () => {
  it('omits docked keys on Lite and validates the title ID', () => {
    expect(sysClkIni('lite', 'max', '0100000000010000')).not.toContain('docked_');
    expect(() => sysClkIni('v1', 'max', 'xyz')).toThrow();
  });
});
describe('bmp', () => {
  it('writes a 32-bit header with the given size', () => {
    const bmp = encodeBmp32(720, 1280, new Uint8Array(720 * 1280 * 4));
    const v = new DataView(bmp.buffer);
    expect([bmp[0], bmp[1]]).toEqual([0x42, 0x4d]);
    expect([v.getInt32(18, true), v.getInt32(22, true), v.getUint16(28, true)]).toEqual([720, 1280, 32]);
  });
});
describe('jksv', () => {
  it('renames a slot on export', () => {
    const zip = zipSync({ 'JKSV/Zelda/slot 1/save.bin': strToU8('x') });
    const { files, slots } = readSaveArchive(zip);
    expect(slots[0]?.key).toBe('Zelda/slot 1');
    expect(Object.keys(unzipSync(exportSaveArchive(files, { 'Zelda/slot 1': 'Before boss' })))).toEqual(['JKSV/Zelda/Before boss/save.bin']);
  });
});
describe('circularity', () => {
  it('scores a perfect circle at 100%', () => {
    const s: [number, number][] = Array.from({ length: 360 }, (_, i) => [Math.cos(i * Math.PI / 180), Math.sin(i * Math.PI / 180)]);
    expect(circularity(s)).toBe(100);
    expect(circularity([[0, 0]])).toBeNull();
  });
});
