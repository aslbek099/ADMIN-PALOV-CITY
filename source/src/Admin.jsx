import React, { useEffect, useState } from 'react';
import { CATEGORIES, MENU, GALLERY } from './data';
import { api, som } from './api';
import { Icon, Ornament, Photo } from './ui';

const STATUS = ['yangi', 'tasdiqlandi', 'bajarildi', 'bekor qilindi'];

// Suratni brauzerda kichraytirib, JPEG data URL qiladi
const shrink = (file) => new Promise((ok, no) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82));
  };
  img.onerror = () => no(new Error('Bu faylni surat sifatida ochib bo‘lmadi'));
  img.src = url;
});

export default function Admin({ content, setContent, back, theme, toggle }) {
  const [token, setToken] = useState(() => { try { return sessionStorage.getItem('apc_token') || ''; } catch { return ''; } });
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('res');
  const [data, setData] = useState({ reservations: [], orders: [], telegram: false });
  const [menu, setMenu] = useState(content.menu);
  const [gal, setGal] = useState(content.gallery);
  useEffect(() => { setMenu(content.menu); setGal(content.gallery); }, [content]);

  const keep = (t) => { setToken(t); try { t ? sessionStorage.setItem('apc_token', t) : sessionStorage.removeItem('apc_token'); } catch { /* */ } };
  const load = async () => {
    try { setData(await api('/api/admin/data', { token })); }
    catch (e) { if (e.status === 401) { keep(''); setMsg('Seans tugadi, qayta kiring'); } else setMsg(e.message); }
  };
  useEffect(() => {
    if (!token) return;
    load();
    // Cloudflare KV bepul tarifida ro'yxat so'rovlari cheklangan: faqat sahifa ochiq bo'lsa, 2 daqiqada bir yangilaymiz
    const t = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 120000);
    return () => clearInterval(t);
  }, [token]);

  const login = async (e) => {
    e?.preventDefault(); setMsg('');
    try { keep((await api('/api/login', { method: 'POST', body: { password: pw.trim() } })).token); setPw(''); }
    catch (x) { setMsg(x.message); }
  };

  const save = async (kind, value) => {
    setMsg('Saqlanmoqda…');
    try {
      const r = await api('/api/admin/' + kind, { method: 'PUT', body: { items: value }, token });
      setContent({ ...content, [kind]: r.items });
      setMsg('Saqlandi');
    } catch (x) { setMsg(x.message); }
  };
  const upload = async (file, done) => {
    if (!file) return;
    setMsg('Surat yuklanmoqda…');
    try {
      const url = await shrink(file);
      done((await api('/api/admin/upload', { method: 'POST', body: { image: url }, token })).url);
      setMsg('Surat qo‘yildi. “Saqlash” tugmasini bosing.');
    } catch (x) { setMsg(x.message); }
  };
  const status = async (type, id, s) => {
    try { await api(`/api/admin/${type}/${id}`, { method: 'PATCH', body: { status: s }, token }); load(); }
    catch (x) { setMsg(x.message); }
  };

  const bar = (
    <div className="admin-top">
      <button className="link" onClick={back}><Icon n="left" s={16} /> Saytga qaytish</button>
      <button className="round" onClick={toggle} aria-label="Rejimni almashtirish"><Icon n={theme === 'dark' ? 'sun' : 'moon'} s={19} /></button>
    </div>
  );

  if (!token) return (
    <div className="admin">
      {bar}
      <form className="panel login" onSubmit={login} onKeyDown={(e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') login(e); }}>
        <h2>Boshqaruv paneli</h2>
        <Ornament />
        <label htmlFor="pw">Parol</label>
        <input id="pw" type={showPw ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" autoCapitalize="off" autoCorrect="off" spellCheck="false" />
        <label className="check"><input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} /> Parolni ko‘rsatish</label>
        {msg && <p className="formerr" role="alert">{msg}</p>}
        <button type="button" className="btn gold" onClick={login}>Kirish</button>
      </form>
    </div>
  );

  const records = tab === 'res' ? data.reservations : data.orders;
  const edit = (set, list, id, patch) => set(list.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <div className="admin">
      {bar}
      <div className="wrap">
        <div className="admin-head">
          <h2>Boshqaruv paneli</h2>
          <div className="row start" style={{ margin: 0 }}>
            <button className="btn line" onClick={load}>Yangilash</button>
            <button className="btn line" onClick={() => { keep(''); setMsg(''); }}>Chiqish</button>
          </div>
        </div>
        {!data.telegram && <p className="notice">Telegram xabarnomasi sozlanmagan. Arizalar faqat shu panelda ko‘rinadi.</p>}
        <div className="tabs">
          {[['res', `Band qilishlar (${data.reservations.length})`], ['ord', `Buyurtmalar (${data.orders.length})`], ['menu', 'Menyu'], ['gal', 'Galereya']].map(([k, t]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg(''); }}>{t}</button>
          ))}
        </div>
        {msg && <p className="toast" role="status">{msg}</p>}

        {(tab === 'res' || tab === 'ord') && (
          <div className="records">
            {!records.length && <p className="empty">Hozircha yozuv yo‘q.</p>}
            {records.map((r) => (
              <article key={r.id} className="record">
                <div>
                  <b>{r.name}</b> <a href={'tel:' + r.phone.replace(/\s/g, '')}>{r.phone}</a>
                  <p>{tab === 'res' ? `${r.date}, ${r.time} · ${r.guests} mehmon` : r.items.map((i) => `${i.name} × ${i.qty}`).join(', ') + ` · ${som(r.total)}`}</p>
                  {tab === 'ord' && <p>{r.mode === 'pickup' ? 'Olib ketish' : `Yetkazib berish: ${r.address || '-'}`} · naqd {r.lat != null && <a className="mapl" href={`https://www.google.com/maps?q=${r.lat},${r.lng}`} target="_blank" rel="noreferrer">Xaritada ochish</a>}</p>}
                  {(r.message || r.note) && <p>{r.message || r.note}</p>}
                  <small>{r.id} · {new Date(r.created).toLocaleString('ru-RU')}</small>
                </div>
                <select value={r.status} onChange={(e) => status(tab === 'res' ? 'reservations' : 'orders', r.id, e.target.value)} aria-label="Holati">
                  {STATUS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </article>
            ))}
          </div>
        )}

        {tab === 'menu' && (
          <>
            <div className="row start">
              <button className="btn line" onClick={() => setMenu([{ id: 'm' + Date.now(), cat: CATEGORIES[0], name: 'Yangi taom', desc: '', price: 0, img: '', sample: false }, ...menu])}>Taom qo‘shish</button>
              <button className="btn gold" onClick={() => save('menu', menu)}>Saqlash</button>
              <button className="link" onClick={() => setMenu(MENU)}>Namunani tiklash</button>
            </div>
            {menu.map((d) => (
              <article key={d.id} className="editor">
                <label className="upl"><Photo src={d.img} alt={d.name} note="Surat yuklash" /><input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0], (url) => setMenu((l) => l.map((x) => (x.id === d.id ? { ...x, img: url } : x))))} /></label>
                <input aria-label="Nomi" value={d.name} maxLength={80} onChange={(e) => edit(setMenu, menu, d.id, { name: e.target.value })} />
                <input aria-label="Narxi, so‘m" type="number" min="0" step="1000" value={d.price} onChange={(e) => edit(setMenu, menu, d.id, { price: Math.max(0, +e.target.value) })} />
                <select aria-label="Bo‘lim" value={d.cat} onChange={(e) => edit(setMenu, menu, d.id, { cat: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                <input className="grow" aria-label="Tavsif" placeholder="Tavsif" value={d.desc} maxLength={200} onChange={(e) => edit(setMenu, menu, d.id, { desc: e.target.value })} />
                <label className="check"><input type="checkbox" checked={d.sample} onChange={(e) => edit(setMenu, menu, d.id, { sample: e.target.checked })} /> Namuna</label>
                <button className="link danger" onClick={() => setMenu(menu.filter((x) => x.id !== d.id))}>O‘chirish</button>
              </article>
            ))}
          </>
        )}

        {tab === 'gal' && (
          <>
            <div className="row start">
              <label className="btn line">Surat qo‘shish<input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files[0], (url) => setGal((l) => [{ id: 'g' + Date.now(), src: url, title: 'Admin Palov City', sample: false }, ...l])); e.target.value = ''; }} /></label>
              <button className="btn gold" onClick={() => save('gallery', gal)}>Saqlash</button>
              <button className="link" onClick={() => setGal(GALLERY)}>Namunani tiklash</button>
            </div>
            <div className="gal-edit">
              {gal.map((g) => (
                <article key={g.id}>
                  <div className="pic"><Photo src={g.src} alt={g.title} /></div>
                  <input aria-label="Surat nomi" value={g.title} maxLength={80} onChange={(e) => edit(setGal, gal, g.id, { title: e.target.value })} />
                  <button className="link danger" onClick={() => setGal(gal.filter((x) => x.id !== g.id))}>O‘chirish</button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
