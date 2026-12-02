import type { ComponentType } from 'react';
import { Cpu, Gamepad2, Gauge, Image as ImageIcon, PackageOpen, Palette, ShieldCheck, Stethoscope, TabletSmartphone, Archive, Images } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TileRow } from '@/components/tile-row';
import { SdPackBuilder } from './sd-pack-builder';
import { SimulatorWorkstation } from './simulator-workstation';
import { BanAuditor, ControllerLab, MediaGallery, ShellCustomiser, SysClkBuilder } from './power-tools';
import { BootlogoStudio, CrashDoctor, SaveOrganiser, SdBenchmark } from './diagnostics';

export interface LabTool { id: string; title: string; blurb: string; group: string; icon: ComponentType<{ strokeWidth?: number }>; tone: string; Body: ComponentType }

export const labTools: LabTool[] = [
  { id: 'quickstart-pack', title: 'SD Card Pack Builder', blurb: 'Tick what you want and get one ready-to-extract SD card zip.', group: 'SET UP', icon: PackageOpen, tone: 'green', Body: SdPackBuilder },
  { id: 'boot-trainer', title: 'RCM & Hekate Simulator', blurb: 'RCM, hardware workbench and Switch 2 research — practice only.', group: 'PRACTICE', icon: TabletSmartphone, tone: 'cyan', Body: SimulatorWorkstation },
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

export function LabTiles({ onOpen, filter }: { onOpen: (id: string) => void; filter: string }) {
  return <TileRow id="workbench" heading="Workbench" sub="Set up, practise, tune and troubleshoot." items={labTools.map((t) => ({ id: t.id, title: t.title, blurb: t.blurb, badge: t.group, icon: t.icon }))} onOpen={onOpen} filter={filter} offset={3} />;
}

export function LabDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const t = labTools.find((x) => x.id === id);
  return <Dialog open={!!t} onOpenChange={(o) => { if (!o) onClose(); }}>
    {t && <DialogContent className={t.id === 'boot-trainer' ? 'modal-tool simulator-dialog' : t.id === 'shell-studio' ? 'modal-tool shell-dialog' : 'modal-tool'} onEscapeKeyDown={(e) => { if (t.id === 'boot-trainer') e.preventDefault(); }} onInteractOutside={(e) => { if (t.id === 'boot-trainer') e.preventDefault(); }}>
      <DialogHeader><DialogTitle>{t.title}</DialogTitle><DialogDescription className="modal-description">{t.blurb}</DialogDescription></DialogHeader>
      <t.Body /></DialogContent>}
  </Dialog>;
}
