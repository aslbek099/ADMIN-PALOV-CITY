// Namuna ma'lumotlar. Haqiqiy menyu va narxlar admin panel orqali kiritiladi.
const commons = (f) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1400`;
export const FILES = {
  plov: 'Plov.jpg', urazmat: 'Urazmat-Plov.jpg', tashkent: 'Plov Tashkent.jpg', zigir: 'Samarkand Zigir-pilaf.jpg',
  salad: "'Achchiq-chuchuk' - uzbek salad.jpg", shashlik: 'Shashlik.jpg', qozon: 'Qozon kabob (Uzbek national cuisine).jpg',
  samsa: 'Uzbek samsa.jpg', tea: 'Piyola-choynak 1.jpg', non: 'Uzbek bread (Nonvoy non).jpg',
};
export const IMG = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, commons(f)]));
export const CREDITS = Object.values(FILES).map((f) => ({ name: f, url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}` }));

export const CATEGORIES = ['Palovlar', 'Salatlar', 'Go‘shtli taomlar', 'Ichimliklar', 'Qo‘shimchalar'];

const m = (id, cat, name, desc, price, img) => ({ id, cat, name, desc, price, img, sample: true });
export const MENU = [
  m('p1', 'Palovlar', 'To‘y oshi', 'Sabzi, no‘xat va mol go‘shti bilan damlangan an’anaviy osh.', 40000, IMG.plov),
  m('p2', 'Palovlar', 'Choyxona palovi', 'Qozonda sekin damlangan, xushbo‘y ziravorli palov.', 45000, IMG.urazmat),
  m('p3', 'Palovlar', 'Zig‘ir oshi', 'Zig‘ir yog‘ida tayyorlangan to‘yimli palov.', 48000, IMG.zigir),
  m('s1', 'Salatlar', 'Achchiq-chuchuk', 'Yupqa to‘g‘ralgan pomidor, piyoz va rayhon.', 15000, IMG.salad),
  m('g1', 'Go‘shtli taomlar', 'Shashlik', 'Cho‘g‘da pishirilgan marinadlangan go‘sht.', 25000, IMG.shashlik),
  m('g2', 'Go‘shtli taomlar', 'Qozon kabob', 'Qozonda qovurilgan go‘sht va kartoshka.', 60000, IMG.qozon),
  m('g3', 'Go‘shtli taomlar', 'Somsa', 'Tandirda yopilgan, go‘sht va piyozli somsa.', 12000, IMG.samsa),
  m('i1', 'Ichimliklar', 'Ko‘k choy', 'Choynakda damlab beriladi.', 5000, IMG.tea),
  m('q1', 'Qo‘shimchalar', 'Tandir non', 'Issiq, qarsildoq non.', 5000, IMG.non),
];

export const GALLERY = [
  { id: 'a', src: IMG.urazmat, title: 'O‘zbek palovi', sample: true },
  { id: 'b', src: IMG.shashlik, title: 'Yangi pishirilgan shashlik', sample: true },
  { id: 'c', src: '', title: 'Restoran interyeri', sample: true },
  { id: 'd', src: IMG.tashkent, title: 'Dasturxonga tortilgan osh', sample: true },
  { id: 'e', src: IMG.non, title: 'Tandir noni', sample: true },
  { id: 'f', src: '', title: 'Restoranning tashqi ko‘rinishi', sample: true },
  { id: 'g', src: IMG.tea, title: 'Choy va mehmondo‘stlik', sample: true },
  { id: 'h', src: IMG.salad, title: 'Dasturxon bezagi', sample: true },
  { id: 'i', src: IMG.samsa, title: 'Issiq somsa', sample: true },
];

export const INFO = {
  address: 'HJ27+628, Urganch, Xorazm, O‘zbekiston',
  phones: ['+998 88 604 77 70', '+998 90 435 77 70'],
  instagram: 'admin_palov_city',
  telegram: 'admiin_palov_city',
  lat: 41.550544,
  lng: 60.6125826,
};
