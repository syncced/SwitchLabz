import { useEffect, useRef, useState } from 'react';

const shellPathLeft = 'M100 0H52C20 0 0 22 0 58v184c0 36 20 58 52 58h48Z';
const shellPathRight = 'M0 0h48c32 0 52 22 52 58v184c0 36-20 58-52 58H0Z';

function Stick({ cx, cy, sfx = '' }: { cx: number; cy: number; sfx?: string }) {
  return <g>
    <circle cx={cx} cy={cy} r="27" className="jc-well" />
    <circle cx={cx} cy={cy} r="20" fill={`url(#jc-stick${sfx})`} className="jc-stick-edge" />
    <circle cx={cx} cy={cy} r="13" className="jc-stick-top" />
    <circle cx={cx - 4} cy={cy - 5} r="5" className="jc-gloss" />
  </g>;
}
function Button4({ cx, cy, labels, sfx = '' }: { cx: number; cy: number; labels: [string, string, string, string]; sfx?: string }) {
  const pos = [[0, -21], [21, 0], [0, 21], [-21, 0]] as const;
  return <g>{pos.map(([dx, dy], i) => <g key={i}>
    <circle cx={cx + dx} cy={cy + dy} r="10.5" fill={`url(#jc-button${sfx})`} className="jc-button-edge" />
    <text x={cx + dx} y={cy + dy + 3.5} className="jc-label" transform={`rotate(-90 ${cx + dx} ${cy + dy})`}>{labels[i]}</text>
  </g>)}</g>;
}

const paintProps = ['fill', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'opacity', 'stop-color', 'font', 'text-anchor'] as const;

/** Bakes the CSS-styled SVG into a standalone image so the browser moves a finished bitmap instead of redrawing vectors each frame. */
function snapshot(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = svg.querySelectorAll('*');
  clone.querySelectorAll('*').forEach((el, i) => {
    const cs = getComputedStyle(src[i]!);
    el.setAttribute('style', paintProps.map((k) => `${k}:${cs.getPropertyValue(k)}`).join(';'));
    el.removeAttribute('class');
  });
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const box = svg.getBoundingClientRect();
  clone.setAttribute('width', String(Math.round(box.width * 2)));
  clone.setAttribute('height', String(Math.round(box.height * 2)));
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
}

export function JoyconArt() {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [leftImg, setLeftImg] = useState<string | null>(null);
  const [rightImg, setRightImg] = useState<string | null>(null);
  useEffect(() => {
    const l = leftRef.current?.querySelector('svg');
    const r = rightRef.current?.querySelector('svg');
    if (l) setLeftImg(snapshot(l));
    if (r) setRightImg(snapshot(r));
  }, []);
  return (
    <div className="controller-art" role="img" aria-label="Cyan and coral Nintendo Switch Joy-Con controllers lying sideways and slowly sliding in opposite directions">
      <div className="joycon-layer joycon-left" ref={leftRef}>{leftImg ? <img src={leftImg} alt="" className="joycon-svg" draggable={false} /> : <svg className="joycon-svg" viewBox="0 0 430 340" aria-hidden="true">
      <defs>
        <linearGradient id="jc-cyan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" className="stop-cyan-light" /><stop offset="0.55" className="stop-cyan" /><stop offset="1" className="stop-cyan-dark" /></linearGradient>
        <radialGradient id="jc-stick" cx="0.4" cy="0.35" r="0.7"><stop offset="0" className="stop-btn-light" /><stop offset="1" className="stop-btn-dark" /></radialGradient>
        <radialGradient id="jc-button" cx="0.4" cy="0.35" r="0.75"><stop offset="0" className="stop-btn-light" /><stop offset="1" className="stop-btn-dark" /></radialGradient>
        <filter id="jc-shadow" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="12" dy="20" stdDeviation="7" floodColor="#000" floodOpacity="0.45" /></filter>
      </defs>
      <g filter="url(#jc-shadow)">
        <g transform="translate(362 52) rotate(90)">
          <path d={shellPathLeft} fill="url(#jc-cyan)" className="jc-shell-cyan" />
          <rect x="96" y="6" width="8" height="288" rx="2" className="jc-rail" />
          <rect x="95" y="82" width="10" height="42" rx="2" className="jc-shoulder" />
          <rect x="95" y="196" width="10" height="42" rx="2" className="jc-shoulder" />
          <path d="M8 60C8 30 24 10 52 8" className="jc-rim" />
          <rect x="70" y="22" width="16" height="5" rx="2" className="jc-small" />
          <Stick cx={50} cy={78} />
          <Button4 cx={50} cy={160} labels={['', '', '', '']} />
          {[[50, 139, 0], [71, 160, 90], [50, 181, 180], [29, 160, 270]].map(([x, y, r]) => <path key={r} d={`M${x! - 3.5} ${y! + 2}l3.5-5 3.5 5z`} className="jc-arrow" transform={`rotate(${r} ${x} ${y})`} />)}
          <rect x="58" y="224" width="15" height="15" rx="3" className="jc-small" />
          <circle cx="65.5" cy="231.5" r="4.5" className="jc-capture" />
        </g>
      </g>
      </svg>}</div>
      <div className="joycon-layer joycon-right" ref={rightRef}>{rightImg ? <img src={rightImg} alt="" className="joycon-svg" draggable={false} /> : <svg className="joycon-svg" viewBox="0 0 430 340" aria-hidden="true">
      <defs>
        <linearGradient id="jc-coral" x1="1" y1="0" x2="0" y2="0"><stop offset="0" className="stop-coral-light" /><stop offset="0.55" className="stop-coral" /><stop offset="1" className="stop-coral-dark" /></linearGradient>
        <radialGradient id="jc-stick-r" cx="0.4" cy="0.35" r="0.7"><stop offset="0" className="stop-btn-light" /><stop offset="1" className="stop-btn-dark" /></radialGradient>
        <radialGradient id="jc-button-r" cx="0.4" cy="0.35" r="0.75"><stop offset="0" className="stop-btn-light" /><stop offset="1" className="stop-btn-dark" /></radialGradient>
        <filter id="jc-shadow-r" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="12" dy="20" stdDeviation="7" floodColor="#000" floodOpacity="0.45" /></filter>
      </defs>
      <g filter="url(#jc-shadow-r)">
        <g transform="translate(368 188) rotate(90)">
          <path d={shellPathRight} fill="url(#jc-coral)" className="jc-shell-coral" />
          <rect x="-4" y="6" width="8" height="288" rx="2" className="jc-rail" />
          <rect x="-5" y="82" width="10" height="42" rx="2" className="jc-shoulder" />
          <rect x="-5" y="196" width="10" height="42" rx="2" className="jc-shoulder" />
          <path d="M92 60C92 30 76 10 48 8" className="jc-rim" />
          <path d="M16 24h14m-7-7v14" className="jc-plus" />
          <Button4 cx={50} cy={80} labels={['X', 'A', 'B', 'Y']} sfx="-r" />
          <Stick cx={50} cy={162} sfx="-r" />
          <circle cx="36" cy="228" r="10" className="jc-small" />
          <circle cx="36" cy="228" r="5.5" className="jc-home" />
        </g>
      </g>
      </svg>}</div>
    </div>
  );
}
