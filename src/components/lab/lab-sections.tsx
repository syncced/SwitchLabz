import type { ComponentType } from 'react';
import { ArrowRight, Cpu, Gamepad2, Gauge, Image as ImageIcon, PackageOpen, Palette, ShieldCheck, Stethoscope, TabletSmartphone, Archive, Images } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SdPackBuilder } from './sd-pack-builder';
import { RcmSimulator } from './rcm-simulator';
import { BanAuditor, ControllerLab, MediaGallery, ShellCustomiser, SysClkBuilder } from './power-tools';
import { BootlogoStudio, CrashDoctor, SaveOrganiser, SdBenchmark } from './diagnostics';

export interface LabTool { id: string; title: string; blurb: string; group: string; icon: ComponentType<{ strokeWidth?: number }>; tone: string; Body: ComponentType }

export const labTools: LabTool[] = [
  { id: 'quickstart-pack', title: 'SD Card Pack Builder', blurb: 'Tick what you want and get one ready-to-extract SD card zip.', group: 'SET UP', icon: PackageOpen, tone: 'green', Body: SdPackBuilder },
  { id: 'boot-trainer', title: 'RCM & Hekate Simulator', blurb: 'Practise RCM and Hekate menus on a virtual V1 first.', group: 'PRACTICE', icon: TabletSmartphone, tone: 'cyan', Body: RcmSimulator },
  { id: 'controller-lab', title: 'Joy-Con Diagnostic Lab', blurb: 'Live stick circularity and button tests for your controller.', group: 'POWER TOOL', icon: Gamepad2, tone: 'blue', Body: ControllerLab },
  { id: 'shell-studio', title: 'Shell Customiser', blurb: 'Pick Joy-Con colours and copy the exact hex codes.', group: 'POWER TOOL', icon: Palette, tone: 'rose', Body: ShellCustomiser },
  { id: 'clock-profiles', title: 'sys-clk Profile Builder', blurb: 'Build a sys-clk config.ini for your model and preset.', group: 'POWER TOOL', icon: Cpu, tone: 'amber', Body: SysClkBuilder },
  { id: 'ban-shield', title: 'Ban-Protection Auditor', blurb: 'Audit exosphere.ini and hosts files locally.', group: 'POWER TOOL', icon: ShieldCheck, tone: 'green', Body: BanAuditor },
  { id: 'album', title: 'Screenshot & Clip Gallery', blurb: 'Preview and batch-download screenshots over Wi-Fi.', group: 'POWER TOOL', icon: Images, tone: 'violet', Body: MediaGallery },
  { id: 'splash-studio', title: 'Bootlogo Splash Studio', blurb: 'Turn any image into a Hekate bootlogo.bmp.', group: 'BOOT', icon: ImageIcon, tone: 'rose', Body: BootlogoStudio },
  { id: 'crash-doctor', title: 'Crash & Black-Screen Doctor', blurb: 'Decode Atmosphère error codes and title IDs.', group: 'DIAGNOSTICS', icon: Stethoscope, tone: 'cyan', Body: CrashDoctor },
  { id: 'save-shelf', title: 'JKSV Save Organiser', blurb: 'Inspect, rename and re-export JKSV backups.', group: 'DIAGNOSTICS', icon: Archive, tone: 'blue', Body: SaveOrganiser },
  { id: 'sd-speed', title: 'SD Speed Benchmark', blurb: 'Measure your microSD read and write speed.', group: 'DIAGNOSTICS', icon: Gauge, tone: 'amber', Body: SdBenchmark },
];

export function LabTiles({ onOpen }: { onOpen: (id: string) => void }) {
  return <section id="workbench" aria-labelledby="workbench-heading"><div className="section-heading"><div><h2 id="workbench-heading">Workbench</h2><p>Set up, practise, tune and troubleshoot.</p></div><span className="count">{String(labTools.length).padStart(2, '0')} TOOLS</span></div>
    <div className="tools-grid">{labTools.map((t) => <button type="button" id={t.id} key={t.id} className="tool-card tile" onClick={() => onOpen(t.id)}>
      <div className="tool-card-top"><div className={`tool-icon tone-${t.tone}`}><t.icon strokeWidth={1.7} /></div><span className="tool-badge">{t.group}</span></div>
      <h3>{t.title}</h3><p>{t.blurb}</p><div className="tool-card-footer"><span>OPEN</span><ArrowRight size={15} /></div>
    </button>)}</div>
  </section>;
}

export function LabDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const t = labTools.find((x) => x.id === id);
  return <Dialog open={!!t} onOpenChange={(o) => { if (!o) onClose(); }}>
    {t && <DialogContent className="modal-tool"><button type="button" aria-label="Back" className="back-btn" onClick={onClose}><span className="b-key">B</span>Back</button>
      <DialogHeader><DialogTitle>{t.title}</DialogTitle><DialogDescription className="modal-description">{t.blurb}</DialogDescription></DialogHeader>
      <t.Body /></DialogContent>}
  </Dialog>;
}
