import { useRef, type ComponentType } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface RowItem { id: string; title: string; blurb: string; badge: string; icon: ComponentType<{ strokeWidth?: number }> }

/** Signature Switch box-art covers, cycled across tiles. */
const arts = ['cyan', 'red', 'mario', 'zelda', 'splat-purple', 'splat-lime', 'ac-mint'] as const;

export function TileRow({ id, heading, sub, items, onOpen, filter, offset = 0 }: { id: string; heading: string; sub: string; items: readonly RowItem[]; onOpen: (id: string) => void; filter: string; offset?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const q = filter.trim().toLowerCase();
  const shown = items.filter((t) => !q || `${t.title} ${t.blurb} ${t.badge}`.toLowerCase().includes(q));
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' });
  return <section id={id} aria-labelledby={`${id}-heading`} className="tile-row">
    <div className="section-heading"><div><h2 id={`${id}-heading`}>{heading}</h2><p>{sub}</p></div>
      <div className="row-arrows"><span className="count">{String(shown.length).padStart(2, '0')} TOOLS</span><Button variant="ghost" size="icon" aria-label={`Scroll ${heading} left`} onClick={() => scroll(-1)}><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label={`Scroll ${heading} right`} onClick={() => scroll(1)}><ChevronRight /></Button></div></div>
    {shown.length === 0 ? <p className="row-empty">No tools match “{filter}”.</p> :
    <div className="tile-track" ref={track}>{shown.map((t) => {
      const art = arts[(items.indexOf(t) + offset) % arts.length] ?? 'cyan';
      return <Button variant="ghost" type="button" id={t.id} key={t.id} className="game-tile" data-launch onClick={() => onOpen(t.id)}>
        <div className={`game-cover art-${art}`}><span className="cover-badge">{t.badge}</span><span className="cover-icon"><t.icon strokeWidth={2.2} /></span></div>
        <div className="game-info"><h3>{t.title}</h3><p>{t.blurb}</p></div>
      </Button>;
    })}</div>}
  </section>;
}
