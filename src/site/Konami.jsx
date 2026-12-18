// Easter egg: type the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) on any page and a phone gets "graded". Escape or the
// button closes it. With reduced motion the scan line does not move. Nothing loads until the code is typed.
import { useEffect, useState } from 'react';

const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const DOTS = [[22, 18], [70, 30], [40, 64], [78, 80], [16, 86]];

export default function Konami() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let i = 0;
    const on = e => {
      if (e.key === 'Escape') { setOpen(false); return; }
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === CODE[i] ? i + 1 : (k === CODE[0] ? 1 : 0);
      if (i === CODE.length) { i = 0; setDone(false); setOpen(true); setTimeout(() => setDone(true), 3300); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  if (!open) return null;
  return (
    <div className="nx-egg" role="dialog" aria-modal="true" aria-label="Secret grading mode" onClick={() => setOpen(false)}>
      <div className="nx-egg-card" onClick={e => e.stopPropagation()}>
        <b style={{ fontFamily: 'var(--pmm-font-mono)', fontSize: '.75rem', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--pmm-brand-fill)' }}>Cheat code accepted</b>
        <div className="nx-egg-dev" aria-hidden="true">
          {DOTS.map(([x, y], k) => <i key={k} style={{ left: x + '%', top: y + '%', animationDelay: (0.5 + k * 0.5) + 's' }} />)}
        </div>
        <p style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700 }} aria-live="polite">{done ? 'Grade A+ for you. Five scuffs found, zero excuses.' : 'Grading your device…'}</p>
        <p style={{ margin: '.5rem 0 1rem', color: 'var(--pmm-text-2)' }}>{done ? 'Real grades take six photos. This one took ten key presses.' : 'Front, back, every edge.'}</p>
        <button type="button" className="ix-btn" onClick={() => setOpen(false)}>Back to work</button>
      </div>
    </div>
  );
}
