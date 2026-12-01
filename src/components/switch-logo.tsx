/** Nintendo-style two-halves mark: outlined left Joy-Con, filled right Joy-Con. */
export function SwitchLogo({ size = 30 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="switch-logo">
    <path d="M27 6H18A14 14 0 0 0 4 20v24a14 14 0 0 0 14 14h9z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
    <circle cx="17" cy="21" r="5.5" fill="currentColor" />
    <path d="M35 6h11a14 14 0 0 1 14 14v24a14 14 0 0 1-14 14H35z" fill="currentColor" />
    <circle cx="47" cy="38" r="5.5" fill="var(--logo-cut, #e60012)" />
  </svg>;
}
