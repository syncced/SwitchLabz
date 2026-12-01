/** Two-tone Switch mark: neon-blue left half, neon-red right half, each with its own stick. */
export function SwitchLogo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="switch-logo">
      <path
        d="M27.5 5H18A13 13 0 0 0 5 18v28a13 13 0 0 0 13 13h9.5z"
        fill="var(--logo-left, #00c3e3)"
      />
      <circle cx="17.5" cy="20.5" r="5" fill="var(--logo-cut, #101013)" />
      <circle cx="17.5" cy="41.5" r="2.4" fill="var(--logo-cut, #101013)" opacity=".55" />
      <path
        d="M36.5 5H46a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13h-9.5z"
        fill="var(--logo-right, #ff4554)"
      />
      <circle cx="46.5" cy="43.5" r="5" fill="var(--logo-cut, #101013)" />
      <circle cx="46.5" cy="22.5" r="2.4" fill="var(--logo-cut, #101013)" opacity=".55" />
    </svg>
  );
}
