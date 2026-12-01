import { useId } from 'react';

/** Nintendo-style two-halves mark: outlined left Joy-Con, filled right Joy-Con.
 *  The outline is clipped to its own shape so both halves are exactly the same size.
 *  A soft blurred blue (left) and red (right) copy of each half sits behind the mark as a glow. */
export function SwitchLogo({ size = 30 }: { size?: number }) {
  const id = useId();
  const clipId = `${id}-clip`;
  const blurId = `${id}-blur`;
  const leftHalf = 'M27.5 5H18A13 13 0 0 0 5 18v28a13 13 0 0 0 13 13h9.5z';
  const rightHalf = 'M36.5 5H46a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13h-9.5z';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="switch-logo" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={clipId}>
          <path d={leftHalf} />
        </clipPath>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g filter={`url(#${blurId})`}>
        <path d={leftHalf} fill="#00c3e3" opacity="0.9" />
        <path d={rightHalf} fill="#ff4554" />
      </g>
      <path
        d={leftHalf}
        fill="#000"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
        clipPath={`url(#${clipId})`}
      />
      <circle cx="17" cy="21" r="5.5" fill="currentColor" />
      <path d={rightHalf} fill="currentColor" />
      <circle cx="47" cy="43" r="5.5" fill="rgba(0,0,0,.45)" />
      <circle cx="17" cy="21" r="5.5" fill="rgba(0,0,0,.45)" />
    </svg>
  );
}
