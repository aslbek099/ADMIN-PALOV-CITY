import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Site from './Site';
import Admin from './Admin';
import { MENU, GALLERY } from './data';
import { api, store } from './api';

function App() {
  const [theme, setTheme] = useState(() => store.get('theme', 'dark'));
  const [page, setPage] = useState(location.hash === '#admin' ? 'admin' : 'site');
  const [content, setContent] = useState(() => ({ menu: MENU, gallery: GALLERY }));
  const lenis = useRef(null);

  useEffect(() => { document.documentElement.dataset.theme = theme; store.set('theme', theme); }, [theme]);
  useEffect(() => {
    api('/api/content').then((c) => { setContent({ menu: c.menu || MENU, gallery: c.gallery || GALLERY }); }).catch(() => {});
    const f = () => setPage(location.hash === '#admin' ? 'admin' : 'site');
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = new Lenis({ lerp: .1 });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);
  useEffect(() => { document.body.classList.remove('lock'); lenis.current ? lenis.current.scrollTo(0, { immediate: true }) : scrollTo(0, 0); }, [page]);

  const go = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis.current) lenis.current.scrollTo(el, { offset: id === 'home' ? 0 : -60, duration: 1.4 });
    else el.scrollIntoView();
  };
  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const nav = (p) => { location.hash = p === 'admin' ? 'admin' : ''; setPage(p); };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}>
          {page === 'admin'
            ? <Admin content={content} setContent={setContent} back={() => nav('site')} theme={theme} toggle={toggle} />
            : <Site content={content} theme={theme} toggle={toggle} go={go} openAdmin={() => nav('admin')} />}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')).render(<App />);
