/** Nintendo-style two-halves mark: outlined left Joy-Con, filled right Joy-Con. */
export function SwitchLogo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="switch-logo">
      <path
        d="M27.5 5H18A13 13 0 0 0 5 18v28a13 13 0 0 0 13 13h9.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="21" r="5.5" fill="currentColor" />
      <path d="M36.5 5H46a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13h-9.5z" fill="currentColor" />
      <circle cx="47" cy="43" r="5.5" fill="rgba(0,0,0,.45)" />
      <circle cx="17" cy="21" r="5.5" fill="rgba(0,0,0,.45)" />
    </svg>
  );
}
