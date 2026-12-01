import { useId } from 'react';

/** SwitchLab logo: a rounded square holding a soft blue (left) / red (right) blur,
 *  with the white two-halves Joy-Con mark on top. The outline half is clipped to its own
 *  shape so both halves are exactly the same size. Sits on the black .brand-symbol tile. */
export function SwitchLogo({ size = 30 }: { size?: number }) {
  const id = useId();
  const clipId = `${id}-clip`;
  const squareId = `${id}-square`;
  const blurId = `${id}-blur`;
  const leftHalf = 'M27.5 5H18A13 13 0 0 0 5 18v28a13 13 0 0 0 13 13h9.5z';
  const rightHalf = 'M36.5 5H46a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13h-9.5z';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="switch-logo">
      <defs>
        <clipPath id={clipId}>
          <path d={leftHalf} />
        </clipPath>
        <clipPath id={squareId}>
          <rect width="64" height="64" rx="14" />
        </clipPath>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g clipPath={`url(#${squareId})`}>
        <rect width="64" height="64" fill="#0b0b10" />
        <g filter={`url(#${blurId})`}>
          <ellipse cx="18" cy="32" rx="20" ry="30" fill="#00c3e3" opacity="0.85" />
          <ellipse cx="46" cy="32" rx="20" ry="30" fill="#ff4554" />
        </g>
      </g>
      <g transform="translate(13 13) scale(.59375)">
        <path d={leftHalf} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" clipPath={`url(#${clipId})`} />
        <circle cx="17" cy="21" r="5.5" fill="#fff" />
        <path d={rightHalf} fill="#fff" />
        <circle cx="47" cy="43" r="5.5" fill="rgba(0,0,0,.45)" />
        <circle cx="17" cy="21" r="5.5" fill="rgba(0,0,0,.45)" />
      </g>
    </svg>
  );
}
