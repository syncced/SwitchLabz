import { useRef, useState } from 'react';
import { Check, Clock3, Monitor, Palette, Play, RotateCcw, Settings2, Sparkles, Volume2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { defaultSettings, SPLASH_DURATION_MS, workspaceThemes, type WorkspaceSettings } from '@/lib/workspace-settings';

export function WorkspaceSettingsDialog({ open, onOpenChange, settings, onChange, onReplay, onSound }: {
  open: boolean; onOpenChange: (open: boolean) => void; settings: WorkspaceSettings;
  onChange: (settings: WorkspaceSettings) => void; onReplay: () => void; onSound: () => void;
}) {
  const [tab, setTab] = useState('themes');
  const heading = useRef<HTMLHeadingElement>(null);
  function update<K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) { onChange({ ...settings, [key]: value }); }
  function toggle(key: 'ambient' | 'reducedMotion' | 'selectionGlow' | 'compact' | 'muted' | 'hoverSounds' | 'hour12' | 'seconds', label: string) {
    return <label className="settings-row"><span>{label}</span><Switch aria-label={label} checked={settings[key]} onCheckedChange={(value) => update(key, value)} /></label>;
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="workspace-settings modal-tool" onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus({ preventScroll: true }); }}>
    <div className="settings-heading"><Settings2 /><div><DialogTitle ref={heading} tabIndex={-1}>System Settings</DialogTitle><DialogDescription>Make yourself at home.</DialogDescription></div><span>SwitchLab</span></div>
    <Tabs value={tab} onValueChange={setTab} className="settings-tabs"><TabsList aria-label="Settings categories">{[{ id: 'themes', label: 'Themes', icon: Palette }, { id: 'motion', label: 'Motion', icon: Sparkles }, { id: 'sound', label: 'Sound', icon: Volume2 }, { id: 'system', label: 'System', icon: Monitor }].map(({ id, label, icon: Icon }) => <TabsTrigger key={id} value={id}><Icon />{label}</TabsTrigger>)}</TabsList>
      <TabsContent value="themes"><div className="settings-section-title"><h3>Choose your atmosphere</h3><span>{workspaceThemes.find((theme) => theme.id === settings.theme)?.name}</span></div><div className="settings-theme-grid">{workspaceThemes.map((theme) => <Button key={theme.id} variant="ghost" className={`settings-theme ${settings.theme === theme.id ? 'is-selected' : ''}`} aria-pressed={settings.theme === theme.id} onClick={() => update('theme', theme.id)}><div className={`theme-sample theme-sample-${theme.id}`}><div className={`theme-sample-pattern pattern-${theme.style}`} /><div className="theme-mini-tiles"><i /><i /><i /></div>{settings.theme === theme.id && <span className="theme-check"><Check /></span>}</div><strong>{theme.name}</strong><small>{theme.detail}</small></Button>)}</div></TabsContent>
      <TabsContent value="motion"><div className="settings-section-title"><h3>Motion & display</h3><Sparkles /></div>{toggle('ambient', 'Animated theme background')}{toggle('selectionGlow', 'Pulsing selection ring')}{toggle('reducedMotion', 'Reduce motion')}{toggle('compact', 'Compact tool tiles')}<div className="settings-preview"><span className="settings-preview-ring"><Sparkles /></span><span>Selection preview</span></div></TabsContent>
      <TabsContent value="sound"><div className="settings-section-title"><h3>UI sounds</h3><Volume2 /></div>{toggle('muted', 'Mute all UI sounds')}{toggle('hoverSounds', 'Tile hover sounds')}<label className="settings-volume"><span>Volume <b>{settings.volume}%</b></span><input type="range" min="0" max="100" step="5" value={settings.volume} aria-label="UI sound volume" onChange={(event) => update('volume', Number(event.target.value))} /></label><Button variant="outline" onClick={onSound} disabled={settings.muted || settings.volume === 0}><Volume2 />Test sound</Button></TabsContent>
      <TabsContent value="system"><div className="settings-section-title"><h3>Clock & startup</h3><Clock3 /></div>{toggle('hour12', '12-hour clock')}{toggle('seconds', 'Show clock seconds')}<div className="settings-row"><span>Opening sequence <small>{SPLASH_DURATION_MS / 1000} seconds</small></span><Button variant="outline" onClick={onReplay}><Play />Replay</Button></div><div className="settings-row"><span>Preferences <small>This visit only</small></span><Button variant="ghost" onClick={() => onChange({ ...defaultSettings })}><RotateCcw />Reset</Button></div></TabsContent>
    </Tabs><div className="settings-footer"><span className="status-dot" />Personalize the workspace. Your console stays untouched.</div>
  </DialogContent></Dialog>;
}