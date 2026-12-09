// ADMIN PALOV CITY: Cloudflare Worker varianti (server.js bilan bir xil API).
// Ma'lumotlar KV'da ("DB" bog'lanishi), sayt fayllari public/ papkasidan beriladi.

class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const phoneOk = (p) => /^\+?998\d{9}$|^\d{9}$/.test(p.replace(/[\s()-]/g, ''));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const newId = (p) => p + '-' + hex(crypto.getRandomValues(new Uint8Array(3))).toUpperCase();
const safeImg = (u) => (/^(https:\/\/|\/uploads\/)/.test(u) ? str(u, 600) : '');

const password = (env) => str(env.ADMIN_PASSWORD, 200); // Standart parol yo'q: Cloudflare'da ADMIN_PASSWORD secret qo'yilishi shart
const norm = (env, s) => (password(env) === 'DEMO' ? str(s, 200).toUpperCase() : str(s, 200));
const hmac = async (env, text) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode((env.SESSION_SECRET || password(env)) + '|apc'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)));
};
const sameHash = async (a, b) => {
  const h = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
};
async function authed(req, env) {
  if (!env.SESSION_SECRET && !password(env)) return false;
  const t = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const [exp, sig] = t.split('.');
  return !!sig && Number(exp) > Date.now() && (await sameHash(sig, await hmac(env, exp)));
}

// Oddiy tezlik cheklovi (KV, taxminiy): bir IP uchun
async function limited(req, env, key, max, minutes) {
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const k = `rl:${key}:${ip}`;
  const n = Number(await env.DB.get(k)) || 0;
  if (n >= max) return true;
  await env.DB.put(k, String(n + 1), { expirationTtl: Math.max(60, minutes * 60) });
  return false;
}
async function body(req, max = 20000) {
  const text = await req.text();
  if (text.length > max) throw new Bad('Ma’lumot juda katta', 413);
  try { const v = JSON.parse(text || '{}'); if (v && typeof v === 'object') return v; } catch { /* pastga */ }
  throw new Bad('Noto‘g‘ri so‘rov');
}
async function notify(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) console.error('Telegram xatosi', r.status);
  } catch (e) { console.error('Telegramga yuborilmadi', e.message); }
}
// Yozuvlar alohida kalitlarda: bir vaqtda kelgan arizalar bir-birini o'chirmaydi
const putRec = (env, kind, rec) => env.DB.put(`${kind}:${String(9e15 - Date.now())}:${rec.id}`, JSON.stringify(rec));
// Faqat so'nggi 60 ta yozuv (KV bepul tarifini tejash uchun)
async function listRecs(env, kind) {
  const page = await env.DB.list({ prefix: kind + ':', limit: 60 });
  return (await Promise.all(page.keys.map((k) => env.DB.get(k.name, 'json')))).filter(Boolean);
}
const getMenu = async (env, origin) => (await env.DB.get('menu', 'json')) || (await (await env.ASSETS.fetch(new Request(origin + '/sample-menu.json'))).json());

async function api(req, env, url) {
  const p = url.pathname, m = req.method;

  if (m === 'GET' && p === '/api/content') return json(200, { menu: await env.DB.get('menu', 'json'), gallery: await env.DB.get('gallery', 'json') });

  if (m === 'POST' && p === '/api/reservations') {
    if (await limited(req, env, 'r', 6, 10)) throw new Bad('Juda ko‘p urinish. Birozdan keyin qayta yuboring.', 429);
    const b = await body(req);
    const r = { name: str(b.name, 60), phone: str(b.phone, 20), guests: Number(b.guests), date: str(b.date, 10), time: str(b.time, 5), message: str(b.message, 500) };
    const when = Date.parse(`${r.date}T${r.time}:00+05:00`);
    if (r.name.length < 2 || !phoneOk(r.phone) || !Number.isInteger(r.guests) || r.guests < 1 || r.guests > 100) throw new Bad('Ma’lumotlarni tekshiring');
    if (!/^\d{4}-\d\d-\d\d$/.test(r.date) || !/^\d\d:\d\d$/.test(r.time) || !(when > Date.now())) throw new Bad('Kelgusi sana va vaqtni tanlang');
    Object.assign(r, { id: newId('R'), status: 'yangi', created: new Date().toISOString() });
    await putRec(env, 'res', r);
    await notify(env, `Yangi stol band qilish arizasi ${r.id}\nIsm: ${r.name}\nTelefon: ${r.phone}\nMehmonlar: ${r.guests}\nSana: ${r.date} ${r.time}\nIzoh: ${r.message || '-'}`);
    return json(201, { id: r.id });
  }

  if (m === 'POST' && p === '/api/orders') {
    if (await limited(req, env, 'o', 6, 10)) throw new Bad('Juda ko‘p urinish. Birozdan keyin qayta yuboring.', 429);
    const b = await body(req);
    const menu = await getMenu(env, url.origin);
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 50).map((i) => {
      const d = menu.find((x) => x.id === i?.id), qty = Number(i?.qty);
      if (!d || !Number.isInteger(qty) || qty < 1 || qty > 99) throw new Bad('Savat eskirgan. Sahifani yangilang.');
      return { id: d.id, name: d.name, price: d.price, qty };
    });
    const mode = b.mode === 'pickup' ? 'pickup' : 'delivery';
    const lat = Number(b.lat), lng = Number(b.lng);
    const hasLoc = mode === 'delivery' && b.lat != null && b.lng != null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    const o = { name: str(b.name, 60), phone: str(b.phone, 20), note: str(b.note, 300), mode, address: mode === 'delivery' ? str(b.address, 200) : '', ...(hasLoc ? { lat, lng } : {}), items };
    if (!items.length || o.name.length < 2 || !phoneOk(o.phone)) throw new Bad('Ma’lumotlarni tekshiring');
    if (mode === 'delivery' && o.address.length < 5 && !hasLoc) throw new Bad('Manzilni yozing yoki joylashuvingizni aniqlang');
    Object.assign(o, { id: newId('B'), total: items.reduce((s, i) => s + i.price * i.qty, 0), status: 'yangi', created: new Date().toISOString() });
    await putRec(env, 'ord', o);
    await notify(env, `Yangi buyurtma ${o.id}\n${items.map((i) => `${i.name} x ${i.qty}`).join('\n')}\nJami: ${o.total} so'm (naqd)\n${mode === 'delivery' ? `Yetkazib berish\nManzil: ${o.address || '-'}${hasLoc ? `\nJoylashuv: https://www.google.com/maps?q=${lat},${lng}` : ''}` : 'Olib ketish'}\nIsm: ${o.name}\nTelefon: ${o.phone}\nIzoh: ${o.note || '-'}`);
    return json(201, { id: o.id, total: o.total });
  }

  if (m === 'POST' && p === '/api/login') {
    if (await limited(req, env, 'l', 8, 15)) throw new Bad('Juda ko‘p urinish. 15 daqiqadan keyin qayta urining.', 429);
    if (!password(env)) throw new Bad('Admin paroli sozlanmagan: Cloudflare’da ADMIN_PASSWORD secret qo‘shing.', 503);
    const b = await body(req);
    if (!(await sameHash(norm(env, b.password), norm(env, password(env))))) throw new Bad('Parol noto‘g‘ri', 401);
    const exp = String(Date.now() + 12 * 3600000);
    return json(200, { token: exp + '.' + (await hmac(env, exp)) });
  }

  if (p.startsWith('/api/admin/')) {
    if (!(await authed(req, env))) throw new Bad('Qayta kiring', 401);
    if (m === 'GET' && p === '/api/admin/data') return json(200, { reservations: await listRecs(env, 'res'), orders: await listRecs(env, 'ord'), telegram: !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) });

    const patch = p.match(/^\/api\/admin\/(reservations|orders)\/([\w-]+)$/);
    if (m === 'PATCH' && patch) {
      const b = await body(req);
      const kind = patch[1] === 'orders' ? 'ord' : 'res';
      const key = (await env.DB.list({ prefix: kind + ':' })).keys.find((k) => k.name.endsWith(':' + patch[2]));
      if (!key || !['yangi', 'tasdiqlandi', 'bajarildi', 'bekor qilindi'].includes(b.status)) throw new Bad('Topilmadi', 404);
      const rec = await env.DB.get(key.name, 'json');
      rec.status = b.status; await env.DB.put(key.name, JSON.stringify(rec));
      return json(200, { ok: true });
    }
    if (m === 'PUT' && (p === '/api/admin/menu' || p === '/api/admin/gallery')) {
      const { items } = await body(req, 500000);
      if (!Array.isArray(items) || items.length > 300) throw new Bad('Noto‘g‘ri ro‘yxat');
      const kind = p.endsWith('menu') ? 'menu' : 'gallery';
      const clean = items.map((x) => (kind === 'menu'
        ? { id: str(x.id, 40), cat: str(x.cat, 40), name: str(x.name, 80), desc: str(x.desc, 200), price: Math.max(0, Math.round(Number(x.price)) || 0), img: safeImg(x.img), sample: !!x.sample }
        : { id: str(x.id, 40), src: safeImg(x.src), title: str(x.title, 80), sample: !!x.sample }));
      await env.DB.put(kind, JSON.stringify(clean));
      return json(200, { items: clean });
    }
    if (m === 'POST' && p === '/api/admin/upload') {
      const { image } = await body(req, 4e6);
      const mm = String(image).match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
      if (!mm) throw new Bad('Faqat surat yuklash mumkin');
      const bytes = Uint8Array.from(atob(mm[1]), (c) => c.charCodeAt(0));
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Bad('Faqat surat yuklash mumkin');
      const name = hex(crypto.getRandomValues(new Uint8Array(8))) + '.jpg';
      await env.DB.put('img:' + name, bytes);
      return json(201, { url: '/uploads/' + name });
    }
  }
  throw new Bad('Topilmadi', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, env, url);
      const up = url.pathname.match(/^\/uploads\/([a-f0-9]+\.jpg)$/);
      if (up) {
        const img = await env.DB.get('img:' + up[1], 'arrayBuffer');
        return img ? new Response(img, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }) : new Response('Topilmadi', { status: 404 });
      }
      const res = await env.ASSETS.fetch(req);
      const h = new Headers(res.headers);
      h.set('X-Content-Type-Options', 'nosniff'); h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      return new Response(res.body, { status: res.status, headers: h });
    } catch (e) {
      if (!e.status) console.error(e);
      return json(e.status || 500, { error: e.status ? e.message : 'Serverda xatolik' });
    }
  },
};
