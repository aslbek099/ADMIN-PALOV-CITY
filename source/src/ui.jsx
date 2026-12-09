import React, { useEffect, useRef, useState } from 'react';

const P = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  bag: <path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 5-7 7 7 7" />, right: <path d="m9 5 7 7-7 7" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" /></>,
  send: <path d="M21 4 3 11l6 2.5L18 7l-7 8v5l3-3.5 4 3L21 4Z" />,
  pin: <><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  pot: <path d="M3 10h18M5 10c0 6 3 9 7 9s7-3 7-9M9 7c-1-1.500 1-2.500 0-4M14 7c-1-1.500 1-2.500 0-4M8 21h8" />,
  leaf: <path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15Zm0 0 9-9" />,
  heart: <path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 14.500 12 20 12 20Z" />,
  lock: <path d="M6 11h12v9H6v-9Zm3 0V8a3 3 0 0 1 6 0v3" />,
  chair: <path d="M7 3h10v9H7V3Zm-2 9h14v3H5v-3Zm1 3v6M18 15v6" />,
};
export const Icon = ({ n, s = 22 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);

// Girih uslubidagi sakkiz qirrali yulduz bezagi
export const Ornament = () => (
  <div className="ornament" aria-hidden="true">
    <i />
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="currentColor">
      <rect x="8" y="8" width="24" height="24" /><rect x="8" y="8" width="24" height="24" transform="rotate(45 20 20)" /><circle cx="20" cy="20" r="6" />
    </svg>
    <i />
  </div>
);

export function Photo({ src, alt, note = 'Surat tez orada' }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (!src || bad) return <div className="ph" role="img" aria-label={alt}><span>{alt}</span><small>{note}</small></div>;
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

export function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = ref.current, x = c.getContext('2d');
    let w, h, id, on = true;
    const size = () => { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; };
    size();
    const dots = Array.from({ length: innerWidth < 700 ? 35 : 80 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4, v: Math.random() * .35 + .08, p: Math.random() * 7 }));
    const draw = (t) => {
      if (on) {
        x.clearRect(0, 0, w, h);
        for (const d of dots) {
          d.y -= d.v; if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; }
          x.beginPath(); x.arc(d.x + Math.sin(t / 1600 + d.p) * 12, d.y, d.r, 0, 7);
          x.fillStyle = `rgba(232,190,100,${.25 + .45 * Math.abs(Math.sin(t / 900 + d.p))})`; x.fill();
        }
      }
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(c); addEventListener('resize', size);
    return () => { cancelAnimationFrame(id); io.disconnect(); removeEventListener('resize', size); };
  }, []);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}

export const Head = ({ over, title, children }) => (
  <header className="head reveal">
    <p className="over">{over}</p>
    <h2>{title}</h2>
    <Ornament />
    {children && <p className="lead">{children}</p>}
  </header>
);
