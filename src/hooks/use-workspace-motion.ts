import { useEffect } from 'react';

/** Suspend decorative work only when it cannot be seen; preserve animation position. */
export function useWorkspaceMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => { root.dataset['pageHidden'] = String(document.hidden); };
    sync();
    document.addEventListener('visibilitychange', sync);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.classList.toggle('motion-offscreen', !entry.isIntersecting);
    }, { rootMargin: '40px' });
    const regions = document.querySelectorAll('.hero-art, .tile-row');
    regions.forEach((region) => observer.observe(region));
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      delete root.dataset['pageHidden'];
      regions.forEach((region) => region.classList.remove('motion-offscreen'));
    };
  }, []);
}