// Server bo'lsa haqiqiy API ishlaydi; bo'lmasa sayt "demo" rejimida ishlaydi.
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('apc_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('apc_' + k, JSON.stringify(v)); return true; } catch { return false; } },
};

export async function api(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new Error('Server bilan bog‘lanib bo‘lmadi. Internetni tekshiring.'); }
  let data = null;
  try { data = await res.json(); } catch { /* JSON emas */ }
  if (!res.ok || !data) throw Object.assign(new Error(data?.error || 'Server bilan bog‘lanib bo‘lmadi'), { status: res.status });
  return data;
}

export const som = (n) => new Intl.NumberFormat('ru-RU').format(n).replace(/ /g, ' ') + ' so‘m';
export const validPhone = (p) => /^\+?998\d{9}$|^\d{9}$/.test(p.replace(/[\s()-]/g, ''));
export const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
