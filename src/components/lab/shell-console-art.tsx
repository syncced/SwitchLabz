import { useId } from 'react';

export interface ShellColours { body: string; buttons: string; leftGrip: string; rightGrip: string; sticks: string }

/** Front-view dimensions and asymmetric controls model an original Switch, not a colour-writing device. */
export function ShellConsoleArt({ colours: c }: { colours: ShellColours }) {
  const id = useId().replace(/:/g, '');
  const stick = (x: number, y: number) => <g><circle cx={x} cy={y} r="19" className="shell-well" /><circle cx={x} cy={y} r="15" fill={c.sticks} className="shell-edge" /><circle cx={x} cy={y} r="11" className="shell-stick-ring" /><path d={`M${x - 9} ${y - 7}q9-8 18 0`} className="shell-reflection" /></g>;
  const cluster = (x: number, y: number, labels: readonly string[]) => <g>{[[0, -17], [17, 0], [0, 17], [-17, 0]].map(([dx = 0, dy = 0], i) => <g key={i}><circle cx={x + dx} cy={y + dy} r="8" fill={c.buttons} className="shell-edge" /><text x={x + dx} y={y + dy + 3} className="shell-button-label">{labels[i]}</text></g>)}</g>;
  return <svg viewBox="0 0 640 300" className="shell-preview" role="img" aria-label="Nintendo Switch shell colour preview with attached Joy-Cons, thumbsticks, directional buttons and ABXY controls">
    <defs><linearGradient id={`glass-${id}`} x1="0" y1="0" x2="1" y2="1"><stop className="shell-glass-light" /><stop offset=".5" className="shell-glass-dark" /><stop offset="1" className="shell-glass-light" /></linearGradient></defs>
    <ellipse cx="320" cy="276" rx="265" ry="10" className="shell-ground" />
    <path d="M112 26h416v246H112z" fill={c.body} className="shell-edge" />
    <path d="M105 31h430v236H105z" className="shell-bezel" />
    <rect x="127" y="47" width="386" height="210" rx="2" fill={`url(#glass-${id})`} />
    <path d="M129 49h190L129 157Z" className="shell-glass-sheen" />
    <g className="shell-screen-mark"><path d="M307 123h-9a13 13 0 0 0-13 13v31a13 13 0 0 0 13 13h9z" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M317 123h10a13 13 0 0 1 13 13v31a13 13 0 0 1-13 13h-10z" fill="currentColor" /><circle cx="297" cy="140" r="5" fill="currentColor" /><circle cx="328" cy="163" r="5" className="shell-bezel" /><text x="312" y="199">SWITCHLAB</text></g>
    <path d="M111 26H67c-23 0-36 16-36 40v166c0 24 13 40 36 40h44Z" fill={c.leftGrip} className="shell-edge" />
    <path d="M529 26h44c23 0 36 16 36 40v166c0 24-13 40-36 40h-44Z" fill={c.rightGrip} className="shell-edge" />
    <path d="M40 64c0-20 12-29 28-29m533 29c0-20-12-29-28-29" className="shell-reflection" />
    <path d="M109 29v240m422-240v240" className="shell-seam" />
    <path d="M40 31Q44 19 67 20h34v6H67Q48 26 40 40Z" fill={c.buttons} /><path d="M600 31Q596 19 573 20h-34v6h34q19 0 27 14Z" fill={c.buttons} />
    <rect x="86" y="46" width="14" height="4" rx="1" fill={c.buttons} />
    <path d="M540 48h13m-6.5-6.5v13" stroke={c.buttons} strokeWidth="4" />
    {stick(72, 86)}{cluster(72, 163, ['▲', '▶', '▼', '◀'])}
    {cluster(568, 91, ['X', 'A', 'B', 'Y'])}{stick(568, 164)}
    <rect x="85" y="216" width="14" height="14" rx="2" fill={c.buttons} /><circle cx="92" cy="223" r="4" className="shell-stick-ring" />
    <circle cx="546" cy="223" r="10" fill={c.buttons} /><path d="m541 223 5-5 5 5v5h-10Z" className="shell-home-glyph" />
    <path d="M148 265h20m324 0h-20" className="shell-speaker" /><rect x="309" y="271" width="22" height="4" rx="2" className="shell-port" />
  </svg>;
}