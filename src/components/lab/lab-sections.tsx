import { Cpu, PackageOpen, Stethoscope, TabletSmartphone } from 'lucide-react';
import { SdPackBuilder } from './sd-pack-builder';
import { RcmSimulator } from './rcm-simulator';
import { BanAuditor, ControllerLab, MediaGallery, ShellCustomiser, SysClkBuilder } from './power-tools';
import { BootlogoStudio, CrashDoctor, SaveOrganiser, SdBenchmark } from './diagnostics';

export const labLinks = [
  { id: 'sd-pack-section', title: 'SD Card Pack Builder', icon: PackageOpen },
  { id: 'simulator', title: 'RCM & Hekate Simulator', icon: TabletSmartphone },
  { id: 'power-tools', title: 'Pro Modder Power Tools', icon: Cpu },
  { id: 'diagnostics', title: 'Diagnostics & Boot', icon: Stethoscope },
];

export function LabSections() {
  return <>
    <section className="guide-section" id="sd-pack-section"><div className="eyebrow">SET UP</div><h2>Custom SD Card Pack Builder</h2><SdPackBuilder /></section>
    <section className="guide-section" id="simulator"><div className="eyebrow">PRACTICE SAFELY</div><h2>Interactive RCM & Hekate Practice Simulator</h2>
      <p className="guide-intro">Learn the boot sequence on a virtual V1 before touching real hardware: jig in the right rail, hold Volume +, press Power, push the payload, then work through Hekate’s menus in the safe order.</p><RcmSimulator /></section>
    <section className="guide-section" id="power-tools"><div className="eyebrow">PRO MODDER POWER TOOLS</div><h2>Pro Modder Power Tools</h2>
      <div className="lab-grid"><ControllerLab /><ShellCustomiser /><SysClkBuilder /><BanAuditor /><MediaGallery /></div></section>
    <section className="guide-section" id="diagnostics"><div className="eyebrow">DIAGNOSTICS & BOOT CUSTOMISATION</div><h2>Diagnostics & Boot Customisation</h2>
      <div className="lab-grid"><BootlogoStudio /><CrashDoctor /><SaveOrganiser /><SdBenchmark /></div></section>
  </>;
}
