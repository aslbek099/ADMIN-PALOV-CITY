import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import logo from './logo.webp';
import { CATEGORIES, IMG, INFO, CREDITS } from './data';
import { api, som, store, validPhone, today } from './api';
import { Icon, Ornament, Photo, Particles, Head } from './ui';

gsap.registerPlugin(ScrollTrigger);

const NAV = [['home', 'Bosh sahifa'], ['about', 'Biz haqimizda'], ['menu', 'Menyu'], ['gallery', 'Galereya'], ['services', 'Xizmatlar'], ['contact', 'Aloqa']];
const tel = (p) => 'tel:' + p.replace(/\s/g, '');
const TG = `https://t.me/${INFO.telegram}`;
const IG = `https://instagram.com/${INFO.instagram}`;

function Nav({ go, theme, toggle, count, openCart, openAdmin }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 40);
    f(); addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  const jump = (id) => { setOpen(false); go(id); };
  return (
    <nav className={`nav ${solid || open ? 'solid' : ''}`}>
      <button className="brand" onClick={() => jump('home')}>
        <img src={logo} alt="" /><span>ADMIN PALOV<small>CITY</small></span>
      </button>
      <ul className={open ? 'open' : ''}>
        {NAV.map(([id, t], i) => <li key={id} style={{ '--i': i }}><button onClick={() => jump(id)}>{t}</button></li>)}
      </ul>
      <div className="tools">
        <button className="round" onClick={toggle} aria-label={theme === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'} title={theme === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: .22 }}>
              <Icon n={theme === 'dark' ? 'sun' : 'moon'} s={19} />
            </motion.span>
          </AnimatePresence>
        </button>
        <button className="round" onClick={openAdmin} aria-label="Admin panel" title="Admin panel"><Icon n="lock" s={18} /></button>
        <button className="round" onClick={openCart} aria-label="Savat"><Icon n="bag" s={19} />{count > 0 && <b key={count}>{count}</b>}</button>
        <button className="btn gold order" onClick={() => jump('menu')}>Buyurtma berish</button>
        <button className={`burger ${open ? 'x' : ''}`} onClick={() => setOpen(!open)} aria-label="Menyu" aria-expanded={open}><i /><i /><i /></button>
      </div>
    </nav>
  );
}

function Hero({ go }) {
  return (
    <section id="home" className="hero">
      <div className="hero-bg"><div className="zoom" style={{ backgroundImage: `url("${IMG.urazmat}")` }} /></div>
      <div className="shade" />
      <div className="steam" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i }} />)}</div>
      <Particles />
      <div className="hero-in">
        <motion.img src={logo} alt="Admin Palov City logotipi" className="hero-logo" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} />
        <h1 aria-label="ADMIN PALOV CITY">
          {['ADMIN', 'PALOV', 'CITY'].map((w, wi) => (
            <span className="word" key={w} aria-hidden="true">
              {[...w].map((ch, i) => (
                <motion.span key={i} initial={{ opacity: 0, y: 50, rotateX: -80 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: .35 + wi * .28 + i * .06, duration: .7, ease: [.2, .8, .2, 1] }}>{ch}</motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: .8 }}>
          <Ornament />
          <p className="sub">Haqiqiy o‘zbek palovining betakror ta’mi</p>
          <p className="desc">An’analar, sifat va mehr bilan tayyorlangan milliy taomlar.</p>
          <div className="row">
            <button className="btn gold" onClick={() => go('menu')}>Menyuni ko‘rish</button>
            <button className="btn ghost" onClick={() => go('reserve')}>Stol band qilish</button>
          </div>
        </motion.div>
      </div>
      <button className="scroll" onClick={() => go('about')} aria-label="Pastga"><span /></button>
    </section>
  );
}

function About() {
  const items = [['Milliy taomlar', 'Oshpazlik an’analariga sodiq retseptlar'], ['Sifatli xizmat', 'Har bir dasturxonga e’tibor'], ['Samimiy mehmondo‘stlik', 'Mehmon — uyimizning to‘ri']];
  return (
    <section id="about" className="sec">
      <div className="wrap about">
        <div className="about-pics reveal">
          <div className="arch"><Photo src={IMG.plov} alt="O‘zbek palovi" /></div>
          <div className="arch small" data-speed="-60"><Photo src={IMG.non} alt="Tandir noni" /></div>
        </div>
        <div className="reveal">
          <p className="over">Urganch, Xorazm</p>
          <h2>Bizning hikoyamiz</h2>
          <Ornament />
          <p className="lead">ADMIN PALOV CITY — milliy oshpazlik an’analarini zamonaviy mehmondo‘stlik bilan birlashtirgan maskan. Biz mehmonlarimizga mazali palov, sifatli xizmat va unutilmas muhitni taqdim etishga intilamiz.</p>
          <ol className="values">
            {items.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Menu({ menu, add }) {
  const [cat, setCat] = useState(CATEGORIES[0]);
  const [added, setAdded] = useState(null);
  const list = menu.filter((d) => d.cat === cat);
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 500); return () => clearTimeout(t); }, [cat]);
  return (
    <section id="menu" className="sec alt">
      <div className="wrap">
        <Head over="Dasturxonimizdan" title="Menyu">Kerakli taomni tanlang va savatga qo‘shing.</Head>
        {menu.some((d) => d.sample) && <p className="notice">“Namuna” deb belgilangan taom va narxlar vaqtinchalik. Haqiqiy menyuni telefon orqali aniqlang.</p>}
        <div className="tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
              {c === cat && <motion.i layoutId="tab" />}<span>{c}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="cards">
          <AnimatePresence mode="popLayout">
            {list.map((d, i) => (
              <motion.article layout key={d.id} className="card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .94 }} transition={{ duration: .45, delay: i * .07 }}>
                <div className="pic"><Photo src={d.img} alt={d.name} />{d.sample && <em>Namuna</em>}</div>
                <div className="body">
                  <h3>{d.name}</h3>
                  <p>{d.desc}</p>
                  <div className="foot">
                    <strong>{som(d.price)}</strong>
                    <button className="btn line" onClick={() => { add(d.id); setAdded(d.id); setTimeout(() => setAdded(null), 1200); }}>{added === d.id ? 'Qo‘shildi' : 'Buyurtma'}</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        {!list.length && <p className="empty">Bu bo‘limga hali taom qo‘shilmagan.</p>}
      </div>
    </section>
  );
}

function Gallery({ items }) {
  const [at, setAt] = useState(null);
  const real = items.filter((g) => g.src);
  const move = (n) => setAt((a) => (a + n + real.length) % real.length);
  useEffect(() => {
    if (at === null) return;
    const f = (e) => { if (e.key === 'Escape') setAt(null); if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); };
    addEventListener('keydown', f); document.body.classList.add('lock');
    return () => { removeEventListener('keydown', f); document.body.classList.remove('lock'); };
  }, [at === null, real.length]);
  return (
    <section id="gallery" className="sec">
      <div className="wrap">
        <Head over="Lahzalar" title="Galereya">{items.some((g) => g.sample) ? '“Namuna” suratlar restoranimizda olinmagan, ular o‘zbek taomlarining umumiy suratlari.' : null}</Head>
        <div className="masonry">
          {items.map((g, i) => (
            <figure key={g.id} className={`reveal h${i % 3}`}>
              <button disabled={!g.src} onClick={() => setAt(real.findIndex((r) => r.id === g.id))} aria-label={g.title}>
                <Photo src={g.src} alt={g.title} note="Haqiqiy surat kutilmoqda" />
                {g.src && <figcaption>{g.title}{g.sample && <small>Namuna surat</small>}</figcaption>}
              </button>
            </figure>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {at !== null && real[at] && (
          <motion.div className="light" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAt(null)}>
            <motion.div key={real[at].id} className="light-pic" initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
              <Photo src={real[at].src} alt={real[at].title} />
              <p>{real[at].title}{real[at].sample ? ' — namuna surat' : ''} · {at + 1} / {real.length}</p>
            </motion.div>
            <button className="round x" onClick={() => setAt(null)} aria-label="Yopish"><Icon n="close" /></button>
            <button className="round prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Oldingi"><Icon n="left" /></button>
            <button className="round next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Keyingi"><Icon n="right" /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Why() {
  const f = [['pot', 'Milliy ta’m', 'An’anaviy usulda tayyorlangan haqiqiy o‘zbek oshxonasi.'], ['leaf', 'Yangi mahsulotlar', 'Taomlar uchun yangi va sifatli masalliqlar.'], ['heart', 'Samimiy xizmat', 'Har bir mehmonga ochiq chehra va hurmat.'], ['chair', 'Qulay muhit', 'Oila va do‘stlar bilan xotirjam o‘tirish uchun.']];
  return (
    <section id="services" className="sec alt">
      <div className="wrap">
        <Head over="Xizmatlar" title="Nega aynan biz" />
        <div className="why">
          {f.map(([i, t, d]) => <div className="feature reveal" key={t}><span><Icon n={i} s={30} /></span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </div>
    </section>
  );
}

// Server yo'q bo'lsa: arizani yuborilgan deb ko'rsatmaymiz, qo'lda yuborish yo'llarini beramiz
export function Unsent({ text, onBack }) {
  const [copied, setCopied] = useState('');
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied('Nusxalandi'), () => setCopied('Matnni belgilab nusxalang'));
  return (
    <div className="result warn" role="alert">
      <h3>Ariza hali yuborilmadi</h3>
      <p>Onlayn qabul tizimi hozir ulanmagan. Quyidagi matnni Telegram orqali yuboring yoki qo‘ng‘iroq qiling.</p>
      <pre>{text}</pre>
      <div className="row">
        <button className="btn line" onClick={copy}>{copied || 'Matnni nusxalash'}</button>
        <a className="btn gold" href={TG} target="_blank" rel="noreferrer">Telegram</a>
        <a className="btn line" href={tel(INFO.phones[0])}>Qo‘ng‘iroq</a>
      </div>
      <button className="link" onClick={onBack}>Ortga qaytish</button>
    </div>
  );
}

function Reserve() {
  const blank = { name: '', phone: '+998 ', guests: 2, date: '', time: '', message: '' };
  const [v, setV] = useState(blank);
  const [err, setErr] = useState({});
  const [state, setState] = useState({ s: 'form' });
  const field = (k) => ({ id: 'r-' + k, value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }), 'aria-invalid': !!err[k] });
  const submit = async (e) => {
    e?.preventDefault();
    const x = {};
    if (v.name.trim().length < 2) x.name = 'Ismingizni kiriting';
    if (!validPhone(v.phone)) x.phone = 'Raqam: +998 XX XXX XX XX';
    if (!(+v.guests >= 1 && +v.guests <= 100)) x.guests = '1 dan 100 gacha';
    if (!v.date || v.date < today()) x.date = 'Bugun yoki keyingi sanani tanlang';
    if (!v.time) x.time = 'Vaqtni tanlang';
    else if (v.date === today() && v.time <= new Date().toTimeString().slice(0, 5)) x.time = 'Bu vaqt o‘tib ketgan';
    setErr(x);
    if (Object.keys(x).length) return;
    setState({ s: 'sending' });
    try {
      const r = await api('/api/reservations', { method: 'POST', body: v });
      setState({ s: 'ok', id: r.id }); setV(blank);
    } catch (e2) {
      if (e2.status === 400 || e2.status === 429) { setErr({ form: e2.message }); setState({ s: 'form' }); }
      else setState({ s: 'unsent', text: `Stol band qilish\nIsm: ${v.name}\nTelefon: ${v.phone}\nMehmonlar: ${v.guests}\nSana: ${v.date}  ${v.time}\nIzoh: ${v.message || '-'}` });
    }
  };
  const F = ({ k, label, children, wide }) => (
    <div className={wide ? 'f wide' : 'f'}><label htmlFor={'r-' + k}>{label}</label>{children}{err[k] && <small>{err[k]}</small>}</div>
  );
  return (
    <section id="reserve" className="sec reserve">
      <div className="parallax" style={{ backgroundImage: `url("${IMG.tashkent}")` }} />
      <div className="wrap narrow">
        <Head over="Oldindan joy" title="Stol band qilish">Ariza qoldiring, tasdiqlash uchun siz bilan bog‘lanamiz.</Head>
        <div className="panel reveal">
          {state.s === 'ok' ? (
            <div className="result" role="status">
              <h3>Arizangiz qabul qilindi</h3>
              <p>Raqami: <b>{state.id}</b>. Stol restoran xodimi qo‘ng‘iroq qilib tasdiqlagandan keyin band bo‘ladi.</p>
              <button className="btn line" onClick={() => setState({ s: 'form' })}>Yana ariza yuborish</button>
            </div>
          ) : state.s === 'unsent' ? <Unsent text={state.text} onBack={() => setState({ s: 'form' })} /> : (
            <form onSubmit={submit} noValidate onKeyDown={(e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') submit(e); }}>
              {/* F funksiya sifatida chaqiriladi, aks holda har harfda fokus yo'qoladi */}
              {F({ k: 'name', label: 'Ismingiz', children: <input {...field('name')} autoComplete="name" maxLength={60} /> })}
              {F({ k: 'phone', label: 'Telefon raqami', children: <input {...field('phone')} type="tel" autoComplete="tel" maxLength={20} /> })}
              {F({ k: 'guests', label: 'Mehmonlar soni', children: <input {...field('guests')} type="number" min="1" max="100" /> })}
              {F({ k: 'date', label: 'Sana', children: <input {...field('date')} type="date" min={today()} /> })}
              {F({ k: 'time', label: 'Vaqt', children: <input {...field('time')} type="time" /> })}
              {F({ k: 'message', label: 'Qo‘shimcha xabar', wide: true, children: <textarea {...field('message')} rows="3" maxLength={500} /> })}
              {err.form && <p className="formerr" role="alert">{err.form}</p>}
              <button type="button" onClick={submit} className="btn gold wide" disabled={state.s === 'sending'}>{state.s === 'sending' ? 'Yuborilmoqda…' : 'Ariza yuborish'}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="sec alt">
      <div className="wrap">
        <Head over="Aloqa" title="Bizni toping" />
        <div className="contact">
          <div className="info reveal">
            <h3>ADMIN PALOV CITY</h3>
            <p className="line-i"><Icon n="pin" />{INFO.address}</p>
            {INFO.phones.map((p) => <a className="line-i" key={p} href={tel(p)}><Icon n="phone" />{p}</a>)}
            <a className="line-i" href={IG} target="_blank" rel="noreferrer"><Icon n="insta" />@{INFO.instagram}</a>
            <a className="line-i" href={TG} target="_blank" rel="noreferrer"><Icon n="send" />@{INFO.telegram}</a>
            <div className="row">
              <a className="btn gold" href={`https://www.google.com/maps/dir/?api=1&destination=${INFO.lat},${INFO.lng}`} target="_blank" rel="noreferrer">Yo‘nalish olish</a>
              <a className="btn line" href={tel(INFO.phones[0])}>Qo‘ng‘iroq qilish</a>
              <a className="btn line" href={IG} target="_blank" rel="noreferrer">Instagram</a>
              <a className="btn line" href={TG} target="_blank" rel="noreferrer">Telegram</a>
            </div>
          </div>
          <div className="map reveal">
            <iframe title="Admin Palov City xaritada" loading="lazy" src={`https://www.google.com/maps?q=${INFO.lat},${INFO.lng}&z=17&hl=uz&output=embed`} allowFullScreen />
          </div>
        </div>
      </div>
    </section>
  );
}

function Cart({ open, close, cart, menu, setQty, clear }) {
  const lines = Object.entries(cart).map(([id, q]) => ({ d: menu.find((m) => m.id === id), q })).filter((l) => l.d);
  const total = lines.reduce((s, l) => s + l.d.price * l.q, 0);
  const [who, setWho] = useState(() => ({ name: '', phone: '+998 ', note: '', mode: 'delivery', address: '' }));
  const [loc, setLoc] = useState(null);
  const [locMsg, setLocMsg] = useState('');
  const findMe = () => {
    if (!navigator.geolocation) return setLocMsg('Brauzer joylashuvni aniqlay olmaydi. Manzilni yozing.');
    setLocMsg('Aniqlanmoqda…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setLoc({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }); setLocMsg(''); },
      (e) => { setLoc(null); setLocMsg(e.code === 1 ? 'Joylashuvga ruxsat berilmadi. Brauzer sozlamasidan ruxsat bering yoki manzilni yozing.' : 'Joylashuvni aniqlab bo‘lmadi. Manzilni yozing.'); },
      { enableHighAccuracy: true, timeout: 15000 });
  };
  const place = loc ? `https://www.google.com/maps?q=${loc.lat},${loc.lng}` : '';
  const [state, setState] = useState({ s: 'form' });
  const [err, setErr] = useState('');
  useEffect(() => { document.body.classList.toggle('lock', open); if (!open) setState((s) => (s.s === 'ok' ? { s: 'form' } : s)); }, [open]);
  const send = async (e) => {
    e?.preventDefault();
    if (who.name.trim().length < 2) return setErr('Ismingizni kiriting');
    if (!validPhone(who.phone)) return setErr('Telefon raqami: +998 XX XXX XX XX');
    const delivery = who.mode === 'delivery';
    if (delivery && who.address.trim().length < 5 && !loc) return setErr('Manzilni yozing yoki joylashuvingizni aniqlang');
    setErr(''); setState({ s: 'sending' });
    try {
      const r = await api('/api/orders', { method: 'POST', body: { ...who, address: delivery ? who.address : '', lat: delivery ? loc?.lat : undefined, lng: delivery ? loc?.lng : undefined, items: lines.map((l) => ({ id: l.d.id, qty: l.q })) } });
      setState({ s: 'ok', id: r.id, total: r.total }); clear();
    } catch (e2) {
      if (e2.status === 400 || e2.status === 429) { setErr(e2.message); setState({ s: 'form' }); }
      else setState({ s: 'unsent', text: `Buyurtma\n${lines.map((l) => `${l.d.name} x ${l.q} = ${som(l.d.price * l.q)}${l.d.sample ? ' (namuna narx)' : ''}`).join('\n')}\nJami: ${som(total)}\nTo‘lov: naqd pul\n${who.mode === 'delivery' ? `Yetkazib berish\nManzil: ${who.address || '-'}${place ? `\nJoylashuv: ${place}` : ''}` : 'Olib ketish'}\nIsm: ${who.name}\nTelefon: ${who.phone}\nIzoh: ${who.note || '-'}` });
    }
  };
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="veil" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" data-lenis-prevent aria-label="Savat" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 260 }}>
            <div className="drawer-h"><h3>Savatingiz</h3><button className="round" onClick={close} aria-label="Yopish"><Icon n="close" /></button></div>
            {state.s === 'ok' ? (
              <div className="result" role="status"><h3>Buyurtma qabul qilindi</h3><p>Raqami: <b>{state.id}</b>, jami {som(state.total)}. Tasdiqlash uchun sizga qo‘ng‘iroq qilamiz.</p></div>
            ) : state.s === 'unsent' ? <Unsent text={state.text} onBack={() => setState({ s: 'form' })} /> : !lines.length ? (
              <p className="empty">Savat bo‘sh. Menyudan taom tanlang.</p>
            ) : (
              <>
                {lines.map(({ d, q }) => (
                  <div className="item" key={d.id}>
                    <div className="thumb"><Photo src={d.img} alt={d.name} note="" /></div>
                    <div><b>{d.name}</b><span>{som(d.price * q)}</span></div>
                    <div className="qty">
                      <button onClick={() => setQty(d.id, q - 1)} aria-label="Kamaytirish">−</button><i>{q}</i>
                      <button onClick={() => setQty(d.id, q + 1)} aria-label="Ko‘paytirish">+</button>
                    </div>
                  </div>
                ))}
                <div className="total"><span>Jami</span><strong>{som(total)}</strong></div>
                {lines.some((l) => l.d.sample) && <p className="notice">Narxlar namuna, yakuniy summa telefonda aytiladi.</p>}
                <form onSubmit={send} noValidate onKeyDown={(e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') send(e); }}>
                  <input className="wide" placeholder="Ismingiz" aria-label="Ismingiz" value={who.name} maxLength={60} onChange={(e) => setWho({ ...who, name: e.target.value })} />
                  <input className="wide" type="tel" aria-label="Telefon" value={who.phone} maxLength={20} onChange={(e) => setWho({ ...who, phone: e.target.value })} />
                  <div className="mode wide" role="radiogroup" aria-label="Qabul qilish usuli">
                    {[['delivery', 'Yetkazib berish'], ['pickup', 'Olib ketish']].map(([k, t]) => (
                      <button type="button" key={k} role="radio" aria-checked={who.mode === k} className={who.mode === k ? 'on' : ''} onClick={() => setWho({ ...who, mode: k })}>{t}</button>
                    ))}
                  </div>
                  {who.mode === 'delivery' ? (
                    <>
                      <textarea className="wide" rows="2" placeholder="Manzil: ko‘cha, uy, mo‘ljal" aria-label="Manzil" maxLength={200} value={who.address} onChange={(e) => setWho({ ...who, address: e.target.value })} />
                      <button type="button" className="btn line wide locbtn" onClick={findMe}><Icon n="pin" s={17} /> {loc ? 'Joylashuvni qayta aniqlash' : 'Joylashuvimni aniqlash'}</button>
                      {loc && <p className="locok" role="status">Joylashuv aniqlandi. <a href={place} target="_blank" rel="noreferrer">Xaritada ko‘rish</a> <button type="button" className="link" onClick={() => setLoc(null)}>Olib tashlash</button></p>}
                      {locMsg && <p className="locmsg" role="status">{locMsg}</p>}
                      <p className="hint">Yetkazib berish narxi va vaqti buyurtma tasdiqlanganda telefonda aytiladi.</p>
                    </>
                  ) : <p className="hint">Buyurtmani restorandan o‘zingiz olib ketasiz: {INFO.address}</p>}
                  <textarea className="wide" rows="2" placeholder="Izoh (ixtiyoriy)" aria-label="Izoh" maxLength={300} value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} />
                  <p className="hint">To‘lov: naqd pul.</p>
                  {err && <p className="formerr" role="alert">{err}</p>}
                  <button type="button" onClick={send} className="btn gold wide" disabled={state.s === 'sending'}>{state.s === 'sending' ? 'Yuborilmoqda…' : 'Buyurtma yuborish'}</button>
                </form>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export default function Site({ content, theme, toggle, go, openAdmin }) {
  const [cart, setCart] = useState(() => store.get('cart', {}));
  const [open, setOpen] = useState(false);
  useEffect(() => { store.set('cart', cart); }, [cart]);
  const setQty = (id, q) => setCart((c) => { const n = { ...c }; if (q < 1) delete n[id]; else n[id] = Math.min(q, 99); return n; });
  const count = Object.entries(cart).reduce((s, [id, q]) => s + (content.menu.some((m) => m.id === id) ? q : 0), 0);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 48, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
      gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.fromTo('.parallax', { yPercent: -12 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.reserve', scrub: true } });
      gsap.to('[data-speed]', { y: -60, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <Nav go={go} theme={theme} toggle={toggle} count={count} openCart={() => setOpen(true)} openAdmin={openAdmin} />
      <main>
        <Hero go={go} />
        <About />
        <Menu menu={content.menu} add={(id) => setQty(id, (cart[id] || 0) + 1)} />
        <Gallery items={content.gallery} />
        <Why />
        <Reserve />
        <Contact />
      </main>
      <footer>
        <Ornament />
        <p className="fbrand">ADMIN PALOV CITY</p>
        <p>{INFO.address}</p>
        <details><summary>Namuna suratlar manbasi (Wikimedia Commons)</summary>{CREDITS.map((c) => <a key={c.url} href={c.url} target="_blank" rel="noreferrer">{c.name}</a>)}</details>
        <button className="link" onClick={openAdmin}>Boshqaruv paneli</button>
      </footer>
      <Cart open={open} close={() => setOpen(false)} cart={cart} menu={content.menu} setQty={setQty} clear={() => setCart({})} />
    </>
  );
}
