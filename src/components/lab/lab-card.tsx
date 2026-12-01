import type { ReactNode } from 'react';
export function LabCard({ id, title, what, need, children }: { id?: string; title: string; what: string; need: string; children: ReactNode }) {
  return <article className="lab-card" id={id}>
    <h3>{title}</h3>
    <div className="tool-explainer"><div><span>WHAT IT DOES</span><p>{what}</p></div><div><span>WHAT YOU NEED</span><p>{need}</p></div></div>
    {children}
  </article>;
}
export function PassBadge({ pass, label }: { pass: boolean; label: string }) {
  return <span className={`pass-badge ${pass ? 'is-pass' : 'is-fail'}`}>{pass ? 'PASS' : 'FAIL'} · {label}</span>;
}
