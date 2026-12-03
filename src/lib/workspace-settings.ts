export const SPLASH_DURATION_MS = 6000;
export const workspaceThemes = [
  { id: 'black', name: 'Basic Black', detail: 'Classic charcoal', style: 'quiet' },
  { id: 'white', name: 'Basic White', detail: 'Crisp & clean', style: 'quiet' },
  { id: 'neon', name: 'Neon Circuit', detail: 'Cyan × red · flowing lines', style: 'circuit' },
  { id: 'mint', name: 'Island Breeze', detail: 'Mint × sky · rolling waves', style: 'waves' },
  { id: 'gold', name: 'Golden Hour', detail: 'Gold × forest · shifting lattice', style: 'lattice' },
  { id: 'prism', name: 'Prism Play', detail: 'Violet × lime · sliding ribbons', style: 'ribbons' },
] as const;
export type WorkspaceTheme = typeof workspaceThemes[number]['id'];
export type WorkspaceSettings = {
  theme: WorkspaceTheme; ambient: boolean; reducedMotion: boolean; selectionGlow: boolean;
  compact: boolean; muted: boolean; hoverSounds: boolean; volume: number;
  hour12: boolean; seconds: boolean;
};
export const defaultSettings: WorkspaceSettings = {
  theme: 'black', ambient: true, reducedMotion: false, selectionGlow: true,
  compact: false, muted: false, hoverSounds: true, volume: 65, hour12: false, seconds: false,
};
export function formatWorkspaceClock(date: Date, settings: Pick<WorkspaceSettings, 'hour12' | 'seconds'>) {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', ...(settings.seconds ? { second: '2-digit' } : {}), hour12: settings.hour12 });
}