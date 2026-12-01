import { useState } from 'react';
import { Download, PackageCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadBytes } from '@/lib/console-tools';
import { buildPack, packComponents, placeAsset, type ComponentKey, type PackModel } from '@/lib/sd-pack';
import { LabCard } from './lab-card';

export function SdPackBuilder() {
  const [model, setModel] = useState<PackModel>('v1');
  const [ban, setBan] = useState(true);
  const [picked, setPicked] = useState<ComponentKey[]>(['atmosphere', 'hekate', 'jksv']);
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  function toggle(key: ComponentKey) { setPicked((p) => p.includes(key) ? p.filter((k) => k !== key) : [...p, key]); }
  async function build() {
    setBusy(true); const lines: string[] = []; const push = (l: string) => { lines.push(l); setLog([...lines]); };
    const assets: Record<string, Uint8Array> = {};
    for (const c of packComponents.filter((x) => picked.includes(x.key))) {
      push(`Fetching latest ${c.name}…`);
      try {
        const res = await fetch(`/api/release-asset?component=${c.key}`);
        if (!res.ok) throw new Error(await res.text());
        const name = res.headers.get('X-Asset-Name') ?? `${c.key}.bin`;
        Object.assign(assets, placeAsset(c, name, new Uint8Array(await res.arrayBuffer())));
        push(`✓ ${c.name} ${res.headers.get('X-Release-Tag') ?? ''} (${name})`);
      } catch (e) { push(`✗ ${c.name} not included: ${e instanceof Error ? e.message : 'download failed'}. Download it from github.com/${c.repo}/releases.`); }
    }
    downloadBytes(buildPack({ model, banProtection: ban, components: picked }, assets), 'SwitchLab_SD_Pack.zip');
    push('SwitchLab_SD_Pack.zip downloaded. Extract it to the root of a FAT32 microSD card.');
    setBusy(false);
  }
  return <LabCard id="sd-pack" title="SD Card Pack Builder" what="Fetches the latest official GitHub releases you tick and packs them with a pre-made hekate_ipl.ini, folders and optional ban-protection configs into one zip." need="A FAT32 microSD card and a computer to extract the zip. Signature patches are not included.">
    <div className="tool-form">
      <div className="seg" role="radiogroup" aria-label="Switch model">{(['v1', 'modchip'] as const).map((m) => <button type="button" role="radio" aria-checked={model === m} key={m} className={model === m ? 'on' : ''} onClick={() => setModel(m)}>{m === 'v1' ? 'Unpatched V1' : 'Modchip'}</button>)}</div>
      <div className="check-grid">
        {packComponents.map((c) => <label key={c.key} className="amiibo-option"><input type="checkbox" checked={picked.includes(c.key)} onChange={() => toggle(c.key)} /><span><strong>{c.name}</strong>{' '}<small>{c.description}</small></span></label>)}
        <label className="amiibo-option"><input type="checkbox" checked={ban} onChange={(e) => setBan(e.target.checked)} /><span><strong>Exosphere + DNS MITM ban protection</strong>{' '}<small>exosphere.ini and atmosphere/hosts block lists.</small></span></label>
      </div>
      <Button onClick={() => void build()} disabled={busy}>{busy ? <PackageCheck /> : <Download />}{busy ? 'Building pack…' : 'Build SwitchLab_SD_Pack.zip'}</Button>
      <div className="tool-status" role="status">{log.map((l) => <div key={l}>{l}</div>)}</div>
      <p className="tool-note">Releases are fetched live from each project’s official GitHub page. Ban protection lowers risk but nothing is ban-proof.</p>
    </div>
  </LabCard>;
}
