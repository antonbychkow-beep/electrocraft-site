// Electrocraft static prototype builder. No dependencies: `node build.mjs`
// BASE=/electrocraft-site/ node build.mjs   -> for GitHub Pages
// BASE=/ node build.mjs                     -> for local preview / production root
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.REL ? '\u0001ROOT\u0001' : (process.env.BASE || '/electrocraft-site/');
const OUT = process.env.OUT || 'docs';
const REL = !!process.env.REL; // relative links (for hosting under an unknown path)
const TOK = '\u0001ROOT\u0001';
const P = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
const SPX = JSON.parse(fs.readFileSync('data/specs_extra.json', 'utf8'));
const FAQ = JSON.parse(fs.readFileSync('data/faq.json', 'utf8'));
const ART = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
const PHONE = '+7 (499) 110-00-22', PHONE_RAW = '+74991100022';
const MAIL = 'electrocraft24.7@gmail.com';
const WA = 'https://wa.me/79639245426', TG = 'https://t.me/Elektro_onik', YT = 'https://www.youtube.com/channel/UCdqbUuSqQd9L1pVieiXEqtw', VK = 'https://vk.com/club220658175';

/* ---------------- helpers ---------------- */
const NB = ' ';
const fmt = n => n.toLocaleString('ru-RU').replace(/ | /g, NB);
const rub = n => fmt(n) + NB + '₽';
const url = (p = '') => BASE + (process.env.REL && (p === '' || p.endsWith('/')) ? p + 'index.html' : p);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// typography: glue short words to the next word, glue dashes to the previous word (no hanging prepositions)
const SHORT = 'и|в|во|с|со|к|ко|о|об|у|по|на|за|до|от|не|ни|из|без|для|а|но|да|или|же|бы|ли|то|что|как|при|под|над|про|об|их|им|её|ее|он|мы|вы|я|ты';
function tp(html) {
  return html.replace(/(<(script|style)[\s\S]*?<\/\2>)|>([^<]+)</g, (m, blk, _t, txt) => {
    if (blk) return blk;
    let t = txt;
    for (let i = 0; i < 2; i++) t = t.replace(new RegExp(`(^|[\\s(«"—–-])(${SHORT}) (?=\\S)`, 'gi'), `$1$2${NB}`);
    t = t.replace(/ ([—–]) /g, `${NB}$1 `).replace(/(\d) (км|кг|кВт|л\.с\.|мм|см|дней|дня|день|%|₽|ч)\b/g, `$1${NB}$2`);
    return '>' + t + '<';
  });
}
const I = { // icons
  arr: '<svg viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.5"/></svg>',
  l: '<svg viewBox="0 0 20 20" fill="none"><path d="M16 10H4m5-5-5 5 5 5" stroke="currentColor" stroke-width="1.5"/></svg>',
  r: '<svg viewBox="0 0 20 20" fill="none"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5"/></svg>',
  tick: '<svg viewBox="0 0 12 12" fill="none"><path d="M2 6.5 5 9l5-6" stroke="#0B0C10" stroke-width="1.4"/></svg>',
};
const photo = (f) => url('assets/img/products/' + f);
const lum = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 1; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const plate = (p, i = 0) => lum(p.bgs[i]) < 0.1 ? 'radial-gradient(circle at 50% 38%,#5a6275 0,#2a2f3b 55%,#171a21 100%)' : p.bgs[i];

/* ---------------- taxonomy ---------------- */
const CATS = [
  { s: 'electric-snowmobiles', t: 'Электроснегоходы', one: 'снегоход', g: 'winter', cover: url('assets/img/cover/snow.webp'), desc: 'Тихие снегоходы для охоты, рыбалки, базы отдыха и заповедников: не пугают зверя, не пахнут бензином, заводятся в мороз.', tasks: ['hunt', 'farm', 'winter', 'rent'], season: ['winter'], seo: ['Электроснегоход работает без шума и выхлопа: не пугает зверя на охоте и не мешает отдыхающим на базе. Нет выхлопа и запаха бензина — можно ездить в заповедных зонах, а обслуживание проще: нет масла, свечей и карбюратора.', 'Линейка Taiga — до 180 л.с. и до 140 км запаса хода. SE Alaska и R3 Sirius — доступные модели для хозяйства и отдыха. Большинство моделей не требует регистрации и прав.'] },
  { s: 'snowbayk', t: 'Сноубайки', one: 'сноубайк', g: 'winter', cover: url('assets/img/products/snowbike-snegir-sportm-1.webp'), desc: 'Мотоцикл на лыже и гусенице: зимой катается как байк, но проходит там, где вязнет колесо.', tasks: ['winter'], season: ['winter'] },
  { s: 'electrosnoybord', t: 'Электросноуборды', one: 'сноуборд', g: 'winter', cover: url('assets/img/cover/board.webp'), desc: 'Электрический сноуборд: заезд в гору без подъёмника и катание по целине.', tasks: ['winter'], season: ['winter'] },
  { s: 'electrobagu', t: 'Электробагги и UTV', one: 'багги', g: 'offroad', cover: url('assets/img/products/elektricheskij-utv-kandi-cowboy-1.webp'), desc: 'Багги, кросс-карты и UTV: для хозяйства, охоты, баз отдыха и просто для драйва. Ездят и зимой.', tasks: ['hunt', 'farm', 'rent'], season: ['all'] },
  { s: 'electric-quads', t: 'Электроквадроциклы', one: 'квадроцикл', g: 'offroad', cover: url('assets/img/cover/quad.webp'), desc: 'Полноприводные электроквадроциклы: тишина, момент с места и минимум обслуживания.', tasks: ['hunt', 'farm'], season: ['all'] },
  { s: 'pickup', t: 'Электропикапы', one: 'пикап', g: 'offroad', cover: url('assets/img/cover/pickup.webp'), desc: 'Рабочие электропикапы Pickman для хозяйства, территорий и перевозки грузов.', tasks: ['farm', 'rent'], season: ['all'] },
  { s: 'electric-motorcycles', t: 'Электромотоциклы', one: 'мотоцикл', g: 'offroad', cover: url('assets/img/products/alrendo-ts-bravo-1.webp'), desc: 'Электрические эндуро и дорожные мотоциклы: динамика электро и запас хода на день поездки.', tasks: ['rent'], season: ['summer'] },
  { s: 'water-transport', t: 'Водная техника', one: 'водная техника', g: 'water', cover: url('assets/img/cover/water.webp'), desc: 'Электрические лодки, джетсерф, фойл и подводные скутеры. Тихо и без бензина на воде.', tasks: ['water'], season: ['summer'] },
  { s: 'golfkary', t: 'Гольфкары', one: 'гольфкар', g: 'leisure', cover: url('assets/img/cover/golf.webp'), desc: 'Электрические гольфкары Kandi на 2, 4 и 6 мест для полей, баз отдыха и территорий.', tasks: ['rent'], season: ['all'] },
  { s: 'detskij', t: 'Для детей', one: 'детский багги', g: 'leisure', cover: url('assets/img/cover/kids.webp'), desc: 'Детские электробагги Kandi: безопасно, тихо, с ограничением скорости.', tasks: ['kids'], season: ['summer'] },
  { s: 'other', t: 'Прочее', one: 'аксессуар', g: 'leisure', cover: url('assets/img/cover/station.webp'), desc: 'Зарядные станции и аксессуары для электротехники.', tasks: ['farm'], season: ['all'] },
];
const CAT = Object.fromEntries(CATS.map(c => [c.s, c]));
const GROUPS = [
  ['winter', 'Зима', 'снег, лёд, охота и рыбалка'],
  ['offroad', 'Бездорожье', 'багги, квадроциклы, пикапы и мото'],
  ['water', 'Вода', 'лодки, серф, фойл, подводные скутеры'],
  ['leisure', 'Отдых и дети', 'гольфкары, детская техника, зарядка'],
];
P.forEach((p, i) => { p.i = i; p.c = CAT[p.cat]; p.href = url(p.slug + '/'); p.pricetxt = (p.from_ ? 'от' + NB : '') + rub(p.price); p.disc = p.old ? Math.round((p.old - p.price) / p.old * 100) : 0; });
const SEG = P.find(p => p.slug.startsWith('elektrobaggi-segway'));
if (SEG) { SEG.imgs = ['noimg-segway.svg', ...SEG.imgs]; SEG.bgs = ['#232733', ...SEG.bgs]; }
const byCat = s => P.filter(p => p.cat === s);
const minPrice = s => Math.min(...byCat(s).map(p => p.price));

/* ---------------- shared components ---------------- */
const NAV = [['catalog/', 'Каталог'], ['quiz/', 'Подбор'], ['showroom/', 'Шоурум'], ['delivery/', 'Доставка и оплата'], ['faq/', 'Вопросы']];
const IC = {
  tel: '<svg viewBox="0 0 24 24" fill="none"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  tg: '<svg viewBox="0 0 24 24" fill="none"><path d="m21 4-3 16-6-4.5-3 3v-5L19 6 7 12.5 3 11l18-7Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 20l1.2-4.2A8 8 0 1 1 8.3 19L4 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8.5c0 3 3.5 6.5 6.5 6.5l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5Z" fill="currentColor"/></svg>',
};
function header(active) {
  return `<header class="hdr"><div class="hdr-in">
  <a class="logo" href="${url()}" aria-label="Electrocraft"><img src="${url('assets/img/logo-white.svg')}" alt="Electrocraft"></a>
  <nav class="nav">${NAV.map(([h, t], i) => `<a href="${url(h)}" class="${active === h ? 'on' : ''}"><i>0${i + 1}</i>${t}</a>`).join('')}</nav>
  <a class="hdr-phone" href="tel:${PHONE_RAW}"><small>Москва, ежедневно</small><b>${PHONE}</b></a>
  <a class="hdr-cta" href="${url('quiz/')}">Подобрать технику <svg viewBox="0 0 16 16" fill="none" width="13"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.5"/></svg></a>
  <div class="hdr-ics"><a href="tel:${PHONE_RAW}" aria-label="Позвонить">${IC.tel}</a><a href="${TG}" target="_blank" rel="noopener" aria-label="Telegram">${IC.tg}</a><a href="${WA}" target="_blank" rel="noopener" aria-label="WhatsApp">${IC.wa}</a></div>
  <button class="burger" aria-label="Меню"><span></span></button></div></header>
  <div class="mmenu">${NAV.map(([h, t], i) => `<a class="m-link" href="${url(h)}">${t}<i>0${i + 1}</i></a>`).join('')}
  <a class="btn btn-blue" href="${url('quiz/')}">Подобрать технику ${I.arr}</a>
  <a class="btn btn-ghost" href="tel:${PHONE_RAW}">${PHONE}</a></div>`;
}
function footer() {
  const L = s => `<li><a href="${url(s + '/')}">${CAT[s].t}</a></li>`;
  return `<section class="marq" aria-hidden="true"><div class="marq-t">${'<span>Тихо</span><i></i><span class="o">Мощно</span><i></i><span>Без бензина</span><i></i><span class="o">Шоурум в Москве</span><i></i>'.repeat(4)}</div></section>
  <footer class="ftr"><div class="wrap">
  <div class="ftr-logo-wrap" data-logo><img class="ftr-logo" src="${url('assets/img/logo-white.svg')}" alt="Electrocraft"><i class="ftr-glow" style="-webkit-mask-image:url(${url('assets/img/logo-white.svg')});mask-image:url(${url('assets/img/logo-white.svg')})"></i><i class="ftr-scan"></i></div>
  <div class="ftr-cols">
    <div><h5>Бездорожье</h5><ul>${['electrobagu', 'electric-quads', 'pickup', 'electric-motorcycles'].map(L).join('')}</ul></div>
    <div><h5>Зима</h5><ul>${['electric-snowmobiles', 'snowbayk', 'electrosnoybord'].map(L).join('')}</ul></div>
    <div><h5>Вода и отдых</h5><ul>${['water-transport', 'golfkary', 'detskij', 'other'].map(L).join('')}</ul></div>
    <div><h5>Покупателям</h5><ul><li><a href="${url('catalog/')}">Весь каталог</a></li><li><a href="${url('quiz/')}">Подбор техники</a></li><li><a href="${url('delivery/')}">Доставка и оплата</a></li><li><a href="${url('showroom/')}">Шоурум</a></li><li><a href="${url('faq/')}">Вопросы</a></li><li><a href="${url('blog/')}">Статьи</a></li></ul></div>
    <div class="ftr-contact"><h5>Связаться</h5><a class="ftr-phone" href="tel:${PHONE_RAW}">${PHONE}</a><a class="muted" href="mailto:${MAIL}">${MAIL}</a><p class="muted" style="font-size:14px;margin-top:8px">г. Москва, ул. Летчика Бабушкина, д. 1, к. 3</p>
      <div class="ftr-btns"><a class="btn btn-ghost" href="${WA}" target="_blank" rel="noopener">WhatsApp ${I.arr}</a><a class="btn btn-ghost" href="${TG}" target="_blank" rel="noopener">Telegram ${I.arr}</a></div>
      <div class="ftr-soc"><a href="${YT}" target="_blank" rel="noopener">YouTube ${I.arr}</a><a href="${VK}" target="_blank" rel="noopener">ВКонтакте ${I.arr}</a></div></div>
  </div>
  <div class="ftr-bot"><span class="cp">© Electrocraft, электротехника для активного отдыха</span><div class="ftr-links"><a href="#">Создание сайта</a><a href="${url('policy/')}">Политика конфиденциальности</a></div></div></div></footer>`;
}
function modal() {
  return `<div class="modal" id="order-modal" aria-hidden="true"><div class="modal-box dark-form">
  <button class="modal-x" data-close aria-label="Закрыть">✕</button>
  <div class="frm"><span class="mono eyebrow m-title">Заявка на модель</span>
  <div class="m-prod"><div class="im"><img alt=""></div><div><b></b><span></span></div></div>
  <p class="muted" style="font-size:14px;margin-bottom:10px">Уточним детали и рассчитаем доставку. Перезвоним в рабочее время.</p>
  <form><input type="hidden" name="product">
    <label class="field"><input name="name" placeholder="Имя"></label>
    <label class="field"><input type="tel" name="phone" placeholder="+7 (___) ___-__-__" required></label>
    <label class="field"><input name="city" placeholder="Город доставки (необязательно)"></label>
    <div class="pills"><span>Как связаться:</span>
      <label><input type="radio" name="how" value="call"><span>Звонок</span></label>
      <label><input type="radio" name="how" value="wa" checked><span>WhatsApp</span></label>
      <label><input type="radio" name="how" value="tg"><span>Telegram</span></label></div>
    <label class="check"><input type="checkbox" required> <span style="color:var(--gray)">Согласен с <a href="${url('policy/')}" style="text-decoration:underline">политикой обработки данных</a></span></label>
    <button class="btn btn-blue btn-block" type="submit"><span>Отправить заявку</span>${I.arr}</button></form></div>
  <div class="ok"><div class="tick">${I.tick}</div><h3>Заявка принята</h3>
    <p class="muted">Менеджер свяжется с вами в рабочее время удобным способом. А пока — скидка 10% на первую покупку за подписку в Telegram.</p>
    <div style="display:flex;gap:8px;width:100%"><a class="btn btn-lime" style="flex:1" href="${TG}" target="_blank" rel="noopener">Подписаться в Telegram ${I.arr}</a><button class="btn btn-ghost" data-close>Закрыть</button></div></div>
  </div></div>`;
}
function page({ title, desc = '', body, active = '', cls = '', noindex = false }) {
  const html = `<!doctype html><html lang="ru" data-season="winter"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="claude:search" content="Кликабельный прототип сайта магазина электротехники Electrocraft: главная, каталог, разделы, карточки товаров, статьи, вопросы, доставка, шоурум, подбор техники. Тёмный дизайн с анимацией, адаптивная вёрстка."><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#0B0C10"><link rel="icon" href="${url('assets/img/favicon.svg')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fira+Sans+Extra+Condensed:wght@700;800;900&family=Golos+Text:wght@400;500;600&family=IBM+Plex+Mono&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${url('assets/css/site.css')}"><script>(function(){try{var q=new URLSearchParams(location.search).get('season');if(q==='winter'||q==='summer')localStorage.setItem('ec-season',q);if(q==='auto')localStorage.removeItem('ec-season');var m=new Date().getMonth()+1;document.documentElement.dataset.season=localStorage.getItem('ec-season')||((m>=11||m<=3)?'winter':'summer')}catch(e){}})()</script>
</head><body class="${cls}" data-thanks="${url('thanks/')}">${header(active)}<main class="page-fade">${body}</main>${footer()}${modal()}<script src="${url('assets/js/site.js')}" defer></script></body></html>`;
  return tp(html);
}
function write(rel, html) {
  const f = path.join(OUT, rel.endsWith('.html') ? rel : path.join(rel, 'index.html'));
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (REL) html = html.split(TOK).join(path.dirname(f) === OUT ? '' : '../');
  fs.writeFileSync(f, html);
}
const crumbs = (arr) => `<nav class="crumbs">${arr.map(([h, t], i) => i === arr.length - 1 ? `<span class="cur">${t}</span>` : `<a href="${h}">${t}</a><span>/</span>`).join('')}</nav>`;

function pcard(p, i = 0, opts = {}) {
  const fit = !['electric-snowmobiles', 'snowbayk', 'electrosnoybord', 'water-transport', 'electric-motorcycles'].includes(p.cat);
  return `<article class="pcard" data-b="${esc(p.brand)}" data-g="${p.c.g}" data-p="${p.price}" data-i="${p.i}" data-reveal style="--d:${(i % 4) * .07}s">
  <a class="ph${lum(p.bgs[0]) < 0.1 ? ' dk' : ''}" style="background:${plate(p)}" href="${p.href}" aria-label="${esc(p.name)}"><img src="${photo(p.imgs[0])}" alt="${esc(p.name)}" loading="lazy">${p.disc ? `<span class="badge">−${p.disc}%</span>` : ''}${opts.idx ? `<span class="idx">${String(i + 1).padStart(2, '0')}</span>` : ''}</a>
  <div class="pb"><span class="br">${esc(p.c.t)} · ${esc(p.brand)}</span><h3><a href="${p.href}">${esc(p.name)}</a></h3>
  <div class="short">${esc(p.short)}</div>
  <div class="price">${p.pricetxt.replace(/^от /, '<small>от</small>')}</div><div class="old">${p.old ? rub(p.old) : ''}</div>
  <div class="act"><a class="btn btn-blue" href="${p.href}">Подробнее ${I.arr}</a></div></div></article>`;
}
const leadForm = (h = 'Подберём технику под вашу задачу', ph = 'Для чего техника: охота, вода, хозяйство…', btn = 'Подобрать технику') => `<form class="form" data-lead>
  <span class="mono">Заявка</span><h3>${h}</h3>
  <label class="field"><input name="name" placeholder="Имя"></label><label class="field"><input type="tel" name="phone" placeholder="+7 (___) ___-__-__" required></label>
  <label class="field"><input name="msg" placeholder="${ph}"></label>
  <label class="check"><input type="checkbox" name="tg"> Хочу скидку 10% за подписку в Telegram</label>
  <label class="check agree"><input type="checkbox" name="agree" required> <span>Согласен с <a href="${url('policy/')}">политикой обработки данных</a></span></label>
  <button class="btn btn-white btn-block" type="submit"><span>${btn}</span>${I.arr}</button>
  <div class="callme"><span class="mono">Или позвоните</span><a href="tel:${PHONE_RAW}">${PHONE}</a></div></form>`;
const mapSvg = `<svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" fill="none" stroke="rgba(255,255,255,.35)"><circle cx="180" cy="130" r="40"/><circle cx="180" cy="130" r="80"/><circle cx="180" cy="130" r="120"/><circle cx="180" cy="130" r="165"/><path d="M180 -40V300M0 130H360M40 -10 320 270M320 -10 40 270"/><path d="M20 210C100 190 150 110 340 40" stroke="rgba(255,255,255,.22)" stroke-width="12" stroke-linecap="round"/></svg>`;
const pin = `<svg class="pinbig" viewBox="0 0 46 60"><path d="M23 0C10 0 0 10 0 23c0 17 23 37 23 37s23-20 23-37C46 10 36 0 23 0Z" fill="#C6FF3D"/><circle cx="23" cy="22" r="8" fill="#3D4BFF"/></svg>`;
const sun = `<svg class="sun" viewBox="0 0 120 120" fill="none" stroke="#9aa3ff" stroke-width="3"><circle cx="60" cy="60" r="24"/><path d="M60 8v16M60 96v16M8 60h16M96 60h16M23 23l11 11M86 86l11 11M97 23 86 34M34 86 23 97"/></svg>`;
const YMAP = `<iframe title="Шоурум Electrocraft на карте" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://yandex.ru/map-widget/v1/?ll=37.6715%2C55.8542&z=16&l=map&pt=37.6715%2C55.8542%2Cpm2blm"></iframe>`;
const flake = `<svg class="sun" viewBox="0 0 120 120" fill="none" stroke="#9aa3ff" stroke-width="3"><path d="M60 8v104M15 34l90 52M15 86l90-52M48 16l12 12 12-12M48 104l12-12 12 12"/></svg>`;

/* ---------------- HOME ---------------- */
function home() {
  const tile = (c, cls, extra = '') => `<a class="tile ${cls}" href="${url(c.s + '/')}" data-reveal><img src="${c.cover}" alt="" loading="lazy">${extra}<span class="go">${I.arr}</span></a>`;
  const T = (s, cls, no, label, o = {}) => {
    const c = CAT[s];
    return `<a class="tile ${cls} ${o.mod || ''}" href="${url(s + '/')}" data-reveal style="--d:${o.d || 0}s"><img src="${c.cover}" alt="" loading="lazy"><span class="no">${no}</span><span class="go">${I.arr}</span>
    <h3>${o.title || c.t}</h3>${o.noprice ? '' : `<div class="pr">от${NB}${rub(minPrice(s))}</div>`}${o.chips ? `<div class="chips">${o.chips.map(x => `<i>${x}</i>`).join('')}</div>` : ''}</a>`;
  };
  const flat = (s, no, sub, cls = '') => `<a class="tile flat half ${cls}" href="${url(s + '/')}" data-reveal><img src="${CAT[s].cover}" alt="" loading="lazy"><span class="no">${no}</span><span class="go">${I.arr}</span><h3>${CAT[s].t}</h3><small>${sub}</small></a>`;
  const hitsList = P.filter(p => p.disc).sort((a, b) => b.disc - a.disc);
  const hg = p => ({ 'water': 'water', 'electric-motorcycles': 'moto', 'electrobagu': 'buggy', 'electric-quads': 'buggy', 'pickup': 'buggy' }[p.c.g === 'water' ? 'water' : p.cat] || 'other');
  hitsList.forEach(p => p.hg = hg(p));
  const HSF = [
    ['detskoe-baggi-kandi-cyber3000-1.webp', .5, .6, '80% 50%'],
    ['taiga-ts2-1.webp', .76, .36, '100% 50%'],
    ['elektromotoczikl-dwx250-2.webp', .56, .42, '50% 50%'],
    ['jetsurf-2.webp', .5, .62, '50% 50%'],
    ['elektrosnegohod-se-alaska-1.webp', .5, .52, '50% 50%'],
    ['golfkar-elektricheskij-kandi-kruiser-6p-1.webp', .78, .62, '100% 50%'],
    ['elektricheskij-utv-kandi-cowboy-1.webp', .46, .56, '50% 50%']
  ];
  const HS = HSF.map(([f, x, y, pos]) => [P.find(p => p.imgs.includes(f)), f, x, y, pos]);
  const lucky = P.find(p => p.slug === 'elektricheskij-baggi-kandi-innovator-e10k');
  const NODES = [['Грузовая платформа', 'Кузов для груза: грузоподъёмность до 3 500 фунтов (около 1,6 т).', 24, 40], ['Каркас и крыша', 'Жёсткая рама и крыша; тент доступен как опция.', 50, 11], ['Электроусилитель руля', 'EPS в комплекте: руль лёгкий на любой скорости.', 75, 44], ['Два мотора и батарея', '21 кВт суммарно, литиевая батарея 15,35 кВт·ч. Полная зарядка за 8 часов от розетки 120 В.', 50, 57], ['Независимая подвеска', 'Double A-Arm спереди и сзади, дорожный просвет 30 см.', 78, 63], ['Шины и диски', 'Шины AT/EXPO R14, алюминиевые диски и дисковые тормоза на обеих осях.', 25, 76]];
  return page({
    title: 'Electrocraft — электротехника для бездорожья, воды и снега',
    desc: 'Электробагги, квадроциклы, мотоциклы, джетсерфы и снегоходы. Шоурум в Москве, доставка по всей России.', active: '', body: `
<section class="hero"><div class="hero-bg"><i class="hg"></i></div>
  <div class="hero-stage"><div class="hslider" data-hs aria-roledescription="carousel">
    <div class="hs-track">${HS.map(([p, f, x, y, pos], k) => `<a class="hs-slide${k ? '' : ' on'}" href="${p.href}" aria-label="${esc(p.name)}"><div class="hs-photo" data-hx="${x}" data-hy="${y}" data-pos="${pos}"><div class="hs-zoom"><img src="${photo(f)}" alt="${esc(p.name)}" style="object-position:${pos}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'}><i class="hs-ret"><b></b></i></div></div>
      <div class="wrap hs-wrap"><div class="hs-card"><span class="mono">Фиг. ${String(k + 1).padStart(2, '0')} · на фото</span><b>${esc(p.name)}</b><div class="p">${p.pricetxt}</div><em>Смотреть модель ${I.arr}</em></div></div></a>`).join('')}</div>
    <div class="hs-ui wrap"><span class="hs-n mono"><b>01</b> / ${String(HS.length).padStart(2, '0')}</span><div class="hs-dots">${HS.map((_, k) => `<button class="${k ? '' : 'on'}" aria-label="Слайд ${k + 1}"></button>`).join('')}</div><div class="hs-arr"><button class="hs-prev" aria-label="Назад">${I.l}</button><button class="hs-next" aria-label="Вперёд">${I.r}</button></div></div>
    <div class="hs-bar"><i></i></div></div>
  <div class="hero-lines"><i></i><i></i><i></i></div>
  <div class="wrap hero-body"><div class="hero-l"><span class="mono muted">[ Электротранспорт для бездорожья, воды и снега ]</span>
    <h1><span><b>Тихо.</b></span><span><b>Мощно.</b></span><span><b>Без бензина.</b></span></h1>
    <p class="lead">Багги, квадроциклы, мотоциклы, джетсерфы и снегоходы на электричестве. Шоурум в Москве, доставка по всей России.</p>
    <div class="hero-cta"><button class="btn btn-blue" data-order>Оставить заявку ${I.arr}</button><a class="btn btn-ghost" href="${url('catalog/')}"><span>Каталог</span><small>${CATS.length} видов техники</small></a></div>
    <div class="promo"><b>−10%</b><span>на первую покупку за подписку в Telegram</span><a class="promo-btn" href="${TG}" target="_blank" rel="noopener">Подписаться</a></div></div></div></div>
  <div class="wrap facts-wrap"><div class="facts">
    <div class="fact"><div class="n"><span data-count="5" data-from="1">5</span>–<span data-count="14" data-from="1">14</span><sup>дней</sup></div><p>доставка транспортной компанией по России</p></div>
    <div class="fact"><div class="n"><span data-count="0" data-from="25000" data-fmt="sp">0</span><sup>₽</sup></div><p>до терминала транспортной компании в Москве</p></div>
    <div class="fact"><div class="n"><span data-count="80" data-from="0">80</span>/<span data-count="20" data-from="100">20</span><sup>%</sup></div><p>предоплата и оплата при получении</p></div>
    <div class="fact"><div class="n"><span data-count="${CATS.length}">${CATS.length}</span><sup>видов</sup></div><p>техники: от багги до снегоходов</p></div></div></div></section>

<section class="sec" id="catalog"><div class="wrap">
  <div class="sec-head"><div><span class="mono eyebrow">02 / Каталог</span><h2 class="h-xl" style="margin-top:14px"><span class="h-mask"><span>Каталог</span></span></h2></div>
    <div class="box dark-form pick-box"><span class="mono">Не знаете, что выбрать?</span><b class="h-s" style="font-size:36px">Подбор по задаче</b><p style="font-size:14px">Три вопроса — и покажем подходящие модели.</p><a class="btn btn-blue" href="${url('quiz/')}" style="align-self:flex-start">Подобрать технику ${I.arr}</a></div></div>
  <div class="tiles">
    <!-- сезонный большой блок -->
    <span class="only-w">${T('electric-snowmobiles', 'xl span-6 row-2', '01 / сезон зима', '', { title: 'Снегоходы', chips: ['Электроснегоходы', 'Сноубайки', 'Сноуборды'] })}</span>
    <span class="only-s">${T('water-transport', 'xl span-6 row-2', '01 / сезон лето', '', { title: 'Водная техника', chips: ['Джетсерф', 'Фойл', 'Лодки'] })}</span>
    ${T('electric-quads', 'span-3', '02', '', { title: 'Квадроциклы<br>и UTV', d: .05 }).replace(minPrice('electric-quads') + '', minPrice('electric-quads') + '')}
    ${T('pickup', 'span-3', '03', '', { d: .1, title: 'Электро&shy;пикапы' })}
    ${flat('detskij', '08', 'детская электротехника', 'span-3')}
    ${flat('golfkary', '07', 'на 2, 4 и 6 мест', 'span-3')}
    ${T('electric-motorcycles', 'span-3', '04', '', { title: 'Электро&shy;мотоциклы' })}
    ${T('electrobagu', 'span-6', '05 / хит — ездят и зимой', '', { title: 'Электробагги', chips: ['Kandi', 'Segway', 'Tuatara'], d: .05 })}
    <a class="tile blue span-3" href="${url('water-transport/')}" data-reveal data-seasoncard><span class="no">06</span><span class="go">${I.arr}</span>
      <span class="only-w">${sun}<h3>Лето</h3><small style="color:#dfe2ff">водная техника для сезона</small></span>
      <span class="only-s">${flake}<h3>Зима</h3><small style="color:#dfe2ff">снегоходы для сезона</small></span></a>
    ${flat('other', '09', 'аксессуары и зарядки', 'span-3')}
    <a class="tile t-all span-9" href="${url('catalog/')}" data-reveal><div style="display:flex;align-items:baseline"><h3>Весь каталог</h3><span class="mono">${P.length} моделей · ${CATS.length} разделов</span></div><span class="btn btn-lime">Смотреть всё ${I.arr}</span></a>
  </div></div></section>

<section class="sec" id="hits" style="padding-top:20px"><div class="wrap">
  <span class="mono eyebrow">03 / Хиты сезона</span>
  <h2 class="h-xl" style="margin:14px 0 40px"><span class="h-mask"><span>Сейчас со скидкой</span></span></h2>
  <div class="sec-head" style="margin-bottom:28px"><div class="tabs"><button class="on" data-f="all">Все</button><button data-f="water">Водная техника</button><button data-f="moto">Мотоциклы</button><button data-f="buggy">Багги и пикапы</button></div>
    <div class="arrows"><button data-scroll="#hits .pgrid" data-dir="-1" aria-label="Назад">${I.l}</button><button data-scroll="#hits .pgrid" data-dir="1" aria-label="Вперёд">${I.r}</button></div></div>
  <div class="pgrid">${hitsList.map((p, i) => pcard(p, i, { idx: true }).replace('data-g="' + p.c.g + '"', 'data-g="' + p.hg + '"')).join('')}</div></div></section>

<section class="sec anat" id="anatomy" style="padding-top:20px"><div class="wrap anat-in">
  <div class="anat-l"><span class="mono eyebrow">04 / Анатомия</span><h2 class="h-xl" style="margin:14px 0 22px"><span class="h-mask"><span>Всё на виду</span></span></h2>
    <p class="lead" style="margin-bottom:30px">Разбираем модель по узлам. Наведите на точку на фото или выберите пункт в списке.</p>
    <ol class="anat-list">${NODES.map(([t, d], k) => `<li data-node="${k + 1}"${k ? '' : ' class="on"'}><span class="n">0${k + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
    <a class="btn btn-ghost" style="margin-top:26px" href="${lucky.href}">${esc(lucky.name)}: смотреть модель ${I.arr}</a></div>
  <figure class="anat-ph" data-reveal><i class="br tl"></i><i class="br tr"></i><i class="br bl"></i><i class="br brr"></i><div class="anat-stage"><img src="${photo(lucky.imgs[2])}" alt="${esc(lucky.name)}" loading="lazy">${NODES.map(([t], k) => `<button class="hot${k ? '' : ' on'}" style="left:${NODES[k][2]}%;top:${NODES[k][3]}%" data-node="${k + 1}" aria-label="${k + 1}. ${t}">0${k + 1}</button>`).join('')}</div></figure></div></section>

<section class="journey" id="how" data-journey><div class="j-pin">
  <div class="j-sky" aria-hidden="true">
    <svg class="j-m j-m1" viewBox="0 0 2400 300" preserveAspectRatio="none"><path d="M0 300V190l140-70 120 60 170-120 160 110 120-50 190 120 150-90 170 70 140-110 180 130 150-60 160 80 130-70 180 100 140-60 100 40V300Z"/></svg>
    <svg class="j-m j-m2" viewBox="0 0 2400 300" preserveAspectRatio="none"><path d="M0 300V230l200-60 160 50 220-90 200 100 180-40 240 70 200-80 220 60 180-50 200 70 200-40 200 50V300Z"/></svg>
    <svg class="j-m j-m3" viewBox="0 0 2400 300" preserveAspectRatio="none"><path d="M0 300V262l300-30 260 30 300-40 280 36 320-26 300 30 340-34 300 30V300Z"/></svg>
  </div>
  <div class="wrap j-head"><div><span class="mono eyebrow">05 / Как купить</span><h2 class="h-xl" style="margin-top:14px"><span class="h-mask"><span>От звонка</span></span><span class="h-mask"><span style="--d:.1s">до ваших ворот</span></span></h2></div>
    <div class="j-count"><b>01</b><span>/ 04</span><small class="mono">Прокрутите вниз</small></div></div>
  <div class="j-road" aria-hidden="true"><svg viewBox="0 0 1440 240" preserveAspectRatio="none"><path class="j-base" d="M-20 180C200 180 250 80 470 90S760 200 960 160S1250 50 1460 80"/><path class="j-dash" d="M-20 180C200 180 250 80 470 90S760 200 960 160S1250 50 1460 80"/><path class="j-prog" d="M-20 180C200 180 250 80 470 90S760 200 960 160S1250 50 1460 80"/></svg>
    <span class="j-cp" data-at=".05"><i></i><em class="mono">Шоурум</em></span><span class="j-cp" data-at=".35"><i></i><em class="mono">Договор</em></span><span class="j-cp" data-at=".64"><i></i><em class="mono">Транспортная</em></span><span class="j-cp j-end" data-at=".95"><i></i><em class="mono">Ваши ворота</em></span>
    <div class="j-car"><svg viewBox="0 0 120 64"><path class="body" d="M14 40l8-14h18l10-14h30l12 14h14l6 14z"/><path class="cage" d="M40 26l12-16h26l10 16" fill="none"/><g class="wh w1"><circle cx="30" cy="46" r="13"/><path d="M30 35v22M19 46h22"/></g><g class="wh w2"><circle cx="92" cy="46" r="13"/><path d="M92 35v22M81 46h22"/></g></svg></div></div>
  <div class="wrap j-steps">
    <div class="j-step on"><span class="no">01</span><h4>Подбор</h4><p>По телефону, в WhatsApp или вживую в шоуруме в Москве. Поможем выбрать под задачу и бюджет.</p></div>
    <div class="j-step"><span class="no">02</span><h4>Договор и 80%</h4><p>Заключаем договор, вносите предоплату 80%. В комплекте гарантийный талон и сертификаты.</p></div>
    <div class="j-step"><span class="no">03</span><h4>Доставка</h4><p>Отправляем транспортной компанией по всей России. Даём трек-номер.</p></div>
    <div class="j-step"><span class="no">04</span><h4>Получение и 20%</h4><p>Остаток оплачиваете при получении. Сервис через партнёрские центры по всей России.</p></div></div>
</div></section>

<section class="sec" style="padding-top:10px"><div class="wrap">
  <div class="duo"><div class="map ymap" data-reveal>${YMAP}<span class="mono">Москва · ул. Летчика Бабушкина, 1к3</span></div>
    <div class="box" data-reveal style="--d:.08s"><span class="mono">Шоурум и склад</span><h3 class="h-m">Посмотрите технику вживую</h3><p>Посидеть в багги, сравнить модели и задать вопросы. Москва, ул. Летчика Бабушкина, 1к3. Приезжайте по записи.</p><a class="btn btn-white" style="align-self:flex-start" href="${url('showroom/')}">Записаться в шоурум ${I.arr}</a></div>
    <div class="box out" data-reveal style="--d:.16s"><span class="mono">Частый вопрос</span><h3 class="h-m">Регистрация в ГИБДД не нужна</h3><p>Для большинства моделей: скорость до 50 км/ч, езда по бездорожью. По конкретной модели уточним при подборе.</p></div></div></div></section>

<section class="sec reach" id="reach" style="padding-top:20px"><div class="wrap reach-in">
  <div class="reach-l"><span class="mono eyebrow">06 / Доставка</span><h2 class="h-xl" style="margin:14px 0 24px"><span class="h-mask"><span>Из Москвы</span></span><span class="h-mask"><span style="--d:.1s">по всей России</span></span></h2>
    <div class="outline-num" data-reveal aria-hidden="true"><span data-count="5" data-from="1">5</span>–<span data-count="14" data-from="1">14</span></div><p class="mono muted" style="margin:6px 0 20px">дней в пути транспортной компанией</p>
    <p class="lead">Отправляем из Москвы любой транспортной компанией. Доставка до терминала в Москве бесплатно, остаток 20% оплачиваете при получении.</p>
    <a class="btn btn-ghost" style="margin-top:26px" href="${url('delivery/')}">Условия доставки ${I.arr}</a></div>
  <div class="reach-map" data-reach><canvas></canvas><ul class="reach-cities mono"></ul></div></div></section>

<section class="sec" style="padding-top:20px"><div class="wrap faq-grid">
  <div><span class="mono eyebrow">07 / Вопросы</span><h2 class="h-xl" style="margin:14px 0 50px"><span class="h-mask"><span>Спрашивают</span></span><span class="h-mask"><span style="--d:.1s">чаще всего</span></span></h2>
  <div class="acc">${FAQ.slice(2, 7).map((f, i) => acc(f, i === 0)).join('')}</div>
  <a class="btn btn-ghost" style="margin-top:30px" href="${url('faq/')}">Все вопросы ${I.arr}</a></div>
  <div data-reveal>${leadForm()}</div></div></section>`
  }).replace('<html lang="ru" data-season="winter">', '<html lang="ru" data-season="winter">');
}
function acc(f, open) {
  const lines = f.a.split(/(?<=[.:!?])(?=[А-ЯA-Z•])|•/).map(s => s.trim()).filter(Boolean);
  return `<div class="acc-i ${open ? 'open' : ''}"><button class="acc-q" aria-expanded="${!!open}">${esc(f.q)}<i></i></button><div class="acc-a"><div>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div></div>`;
}

/* ---------------- CATALOG (all, by groups) ---------------- */
function catalog() {
  const body = `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Каталог']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">${P.length} моделей · ${CATS.length} разделов</span><h1 class="h-xxl" style="margin:16px 0 20px">Каталог</h1>
  <p class="lead">Вся техника по сезонам — зима, бездорожье, вода и отдых. Откройте раздел и сравните модели.</p>
  <div class="chips-f" style="margin-top:30px">${GROUPS.map(([k, t]) => `<a href="#g-${k}" class="btn btn-ghost" style="padding:11px 18px;font-size:14px">${t}</a>`).join('')}</div></section>
  <section class="wrap" style="padding-bottom:100px">${GROUPS.map(([g, t, sub]) => `<div class="group" id="g-${g}"><div class="group-h" data-reveal><h2>${t}</h2><span class="mono muted">${sub}</span></div>
  ${CATS.filter(c => c.g === g).map(c => {
    const ms = byCat(c.s);
    return `<div class="catblock" data-reveal><a class="catcard" href="${url(c.s + '/')}"><img src="${c.cover}" alt="" loading="lazy"><span class="mono muted">${ms.length} ${ms.length === 1 ? 'модель' : ms.length < 5 ? 'модели' : 'моделей'}</span><h3>${c.t}</h3><p>${c.desc}</p><div class="pr">от${NB}${rub(minPrice(c.s))}</div></a>
    <div class="mlist">${ms.map(p => `<a class="mrow" href="${p.href}"><div class="im${lum(p.bgs[0]) < 0.1 ? ' dk' : ''}" style="background:${plate(p)}"><img src="${photo(p.imgs[0])}" alt="" loading="lazy"></div><div><b>${esc(p.name)}</b><small>${esc(p.short)}</small></div><div class="pp">${p.pricetxt}${p.old ? `<s>${rub(p.old)}</s>` : ''}</div>${I.arr}</a>`).join('')}</div></div>`;
  }).join('')}</div>`).join('')}
  <div class="strip blue" data-reveal style="margin-top:70px"><div><span class="mono">Подбор</span><h4>Не знаете, что выбрать?</h4><p>Ответьте на 3 вопроса — покажем подходящие модели.</p></div><a class="btn btn-lime" href="${url('quiz/')}">Подобрать технику ${I.arr}</a></div></section>`;
  write('catalog', page({ title: 'Каталог электротехники — Electrocraft', desc: 'Все модели электротехники по сезонам: снегоходы, багги, квадроциклы, мотоциклы, водная техника.', body, active: 'catalog/' }));
}

/* ---------------- CATEGORY ---------------- */
const CAT_STATS = {
  'electric-snowmobiles': [['до 140', 'км', 'запас хода'], ['до 180', 'л.с.', 'мощность'], ['от 990', 'тыс. ₽', 'цена']],
};
function category(c) {
  const ms = byCat(c.s), brands = [...new Set(ms.map(p => p.brand))];
  const filters = brands.length > 1 ? `<div class="chips-f"><button class="on" data-b="all">Все<em>${ms.length}</em></button>${brands.map(b => `<button data-b="${esc(b)}">${esc(b)}<em>${ms.filter(p => p.brand === b).length}</em></button>`).join('')}</div>` : `<span class="mono muted">${ms.length === 1 ? '1 модель' : ''}</span>`;
  const stats = CAT_STATS[c.s] || [[String(ms.length), '', ms.length === 1 ? 'модель' : 'моделей'], [String(brands.length), '', brands.length === 1 ? 'бренд' : 'бренда'], ['от ' + fmt(Math.round(minPrice(c.s) / 1000)), 'тыс. ₽', 'цена']];
  const grpName = GROUPS.find(g => g[0] === c.g)[1];
  const body = `<section class="wrap page-head">${crumbs([[url(), 'Главная'], [url('catalog/'), 'Каталог'], ['', c.t]])}
  <div class="cat-head" style="margin-top:34px"><div><span class="mono eyebrow">${grpName} · ${ms.length} ${ms.length === 1 ? 'модель' : ms.length < 5 ? 'модели' : 'моделей'}</span><h1 class="h-xl" style="margin:16px 0 0">${c.t}</h1></div>
  <div><p class="muted" style="margin-bottom:22px">${c.desc}</p><div class="cat-stats">${stats.map(([a, u, l]) => `<div><b>${a} <small>${u}</small></b><span>${l}</span></div>`).join('')}</div></div></div>
  <div class="toolbar">${filters}${ms.length > 1 ? `<label class="sort">Сортировать: <select id="sort"><option value="pop">сначала популярные</option><option value="asc">сначала дешевле</option><option value="desc">сначала дороже</option></select></label>` : ''}</div>
  <div class="pgrid" id="cat-grid">${ms.map((p, i) => pcard(p, i)).join('')}</div>
  <div class="strip blue" data-reveal style="margin-top:20px"><div><span class="mono">Подбор</span><h4>Поможем выбрать</h4><p>Подскажем модель и комплектацию под вашу задачу и бюджет.</p></div><a class="btn btn-lime" href="${url('quiz/')}">Подобрать технику ${I.arr}</a></div>
  <div class="help3" data-reveal><div><span class="mono">01</span><h4>Подбор по задаче</h4><p>Охота, база отдыха, прокат — подскажем модель и комплектацию.</p></div><div><span class="mono">02</span><h4>Шоурум в Москве</h4><p>Приезжайте посмотреть технику вживую. Запись по телефону.</p></div><div><span class="mono">03</span><h4>Без регистрации</h4><p>Модели до 50 км/ч не требуют ГИБДД и прав. Подскажем, что подходит вам.</p></div></div></section>
  ${c.seo ? `<section class="wrap"><div class="seo"><div><span class="mono eyebrow">Подробнее о разделе</span><h2 class="h-m" style="margin-top:14px">${c.t}: зачем они нужны</h2></div><div>${c.seo.map(t => `<p>${t}</p>`).join('')}</div></div></section>` : ''}`;
  write(c.s, page({ title: `${c.t} — купить в Москве | Electrocraft`, desc: c.desc, body, active: 'catalog/' }));
}

/* ---------------- PRODUCT ---------------- */
const USES = [['Охота и рыбалка', 'Бесшумность и отсутствие запаха — явное преимущество перед ДВС.'], ['Хозяйство и участок', 'Работа на частной территории без шума и выхлопа.'], ['Охрана территорий', 'Тишина и экологичность оценят в элитных посёлках.'], ['Заповедные зоны', 'Там, где техника с ДВС запрещена, электро — помощник.']];
const PLUS = ['Бесшумность', 'Экологичность', 'Эксплуатация в заповедниках', 'Надёжность', 'Экономичность', 'Лёгкое управление', 'Динамика', 'Права и регистрация'];
const SPEC_OVERRIDE = {
  'elektrosnegohod-taiga-atlas': [['Запас хода', '103 / 140 км'], ['Мощность двигателя', '120 / 180 л.с.'], ['Разгон 0–100 км/ч', '3,7 / 2,9 с'], ['Масса', '247 / 271 кг'], ['Гусеница', "146\" × 15\" × 1,6\""], ['Передняя подвеска', 'Double wishbone, ход 230 мм'], ['Задняя подвеска', 'Rad-X Multilink, ход 300 мм'], ['Трансмиссия', 'композитный ремень'], ['Дисплей', 'HD с GPS'], ['Амортизаторы', 'регулируемые, с щелчком'], ['Тормоза', 'рекуперация + диск Hayes']],
  'elektrosnegohod-se-alaska': [['Запас хода', '90 км'], ['Максимальная скорость', '75 км/ч'], ['Мощность', '10 кВт']],
  'elektro-snegohod-r3-sirius': [['Запас хода', '55 км'], ['Пиковая мощность', '15 кВт'], ['Масса', '160 кг']],
};
const MINI = {
  'elektrosnegohod-taiga-atlas': [['140', 'км', 'запас хода'], ['180', 'л.с.', 'мощность'], ['2,9', 'с', '0–100 км/ч']],
};
function product(p) {
  const c = p.c, sim = byCat(c.s).filter(x => x.slug !== p.slug).slice(0, 4);
  const land = ['electric-snowmobiles', 'electrobagu', 'electric-quads', 'pickup', 'snowbayk'].includes(c.s);
  const isHead = l => !l.includes(':') && l.length < 40 && !/[.!]$/.test(l);
  let rows = (SPX[p.slug] || p.specs).map((l0, ix, arr) => {
    const l = l0.replace(/^✓\s*/, '').trim();
    const nxt = (arr[ix + 1] || '').replace(/^✓\s*/, '');
    const isHead = x => !x.includes(':') && x.length < 40 && !/[.!]$/.test(x) && nxt.includes(':');
    if (!l || /^(Откройте для себя|Характеристики$)/.test(l)) return '';
    if (isHead(l)) return `<h4 class="sgrp">${esc(l[0] + l.slice(1).toLowerCase())}</h4>`;
    const m = l.match(/^([^:]{2,60}):\s*(.+)$/);
    if (m && m[2].length < 110) return `<div class="srow"><span>${esc(m[1])}</span><span>${esc(m[2])}</span></div>`;
    if (m) return `<div class="srow wide"><span>${esc(m[1])}</span><span>${esc(m[2])}</span></div>`;
    if (l.length < 70) return `<div class="srow"><span>${esc(l)}</span></div>`;
    return `<p class="snote">${esc(l)}</p>`;
  }).filter(Boolean);
  const specs = rows.length ? `<div class="specs">${rows.join('')}</div>` : `<p class="muted" style="max-width:520px">Полные характеристики модели пришлём по запросу — напишите нам в WhatsApp или оставьте заявку.</p>`;
  const mini = MINI[p.slug];
  const body = `<section class="wrap">${crumbs([[url(), 'Главная'], [url('catalog/'), 'Каталог'], [url(c.s + '/'), c.t], ['', esc(p.name)]])}
  <div class="pp-top" style="padding-top:28px">
    <div class="thumbs">${p.imgs.map((f, i) => `<button class="${i ? '' : 'on'}" aria-label="Фото ${i + 1}"><img src="${photo(f)}" alt=""></button>`).join('')}</div>
    <div class="stage" style="background:${p.bgs[0]}" data-bgs="${p.bgs.join(',')}">${p.imgs.map((f, i) => `<img src="${photo(f)}" alt="${esc(p.name)} — фото ${i + 1}" ${i ? 'style="opacity:0"' : ''}>`).join('')}<span class="cnt">ФОТО 01 / ${String(p.imgs.length).padStart(2, '0')}</span>
      <div class="arr"><button class="prev" aria-label="Назад">${I.l}</button><button class="next" aria-label="Вперёд">${I.r}</button></div></div>
    <div class="buy"><div class="tagrow"><span class="tag">${esc(c.t)}</span><span class="tag">${esc(p.brand)}</span></div>
      <h1>${esc(p.name)}</h1><p class="muted" style="font-size:17px">${esc(p.short)}</p>
      ${p.slug === 'elektrosnegohod-taiga-atlas' ? `<div class="opt"><span class="mono">Аккумулятор</span><div class="opt-row"><button class="on">Стандартная<span>103 км · 247 кг</span></button><button>Расширенная<span>140 км · 271 кг</span></button></div></div>` : ''}
      <div class="bp" id="bprice">${p.from_ ? '<small>от</small>' : ''}${fmt(p.price)} ₽</div><div class="old">${p.old ? rub(p.old) : ''}</div>
      <div class="buy-btns"><button class="btn btn-blue" data-order data-name="${esc(p.name)}" data-price="${p.pricetxt}" data-img="${photo(p.imgs[0])}">Заказать ${I.arr}</button><a class="btn btn-ghost" href="${WA}" target="_blank" rel="noopener">Спросить в WhatsApp ${I.arr}</a></div>
      <div class="gift"><b>−10%</b><span>на первую покупку за подписку в Telegram</span><a class="gift-btn" href="${TG}" target="_blank" rel="noopener">Подписаться</a></div>
      ${mini ? `<div class="cat-stats" style="margin-top:22px">${mini.map(([a, u, l]) => `<div><b>${a} <small>${u}</small></b><span>${l}</span></div>`).join('')}</div>` : ''}</div></div></section>
  <div class="ptabs"><div class="wrap"><a href="#specs">Характеристики</a>${land ? '<a href="#uses">Где пригодится</a>' : ''}<a href="#order">Доставка и оплата</a>${sim.length ? '<a href="#similar">Похожие</a>' : ''}<div class="r"><b>${p.pricetxt}</b><button class="btn btn-blue" data-order data-name="${esc(p.name)}" data-price="${p.pricetxt}" data-img="${photo(p.imgs[0])}">Заказать</button></div></div></div>
  <section class="sec" id="specs"><div class="wrap"><span class="mono eyebrow">01 / Спецификация</span><h2 class="h-l" style="margin:14px 0 40px">Характеристики</h2>${specs}
    ${SPEC_OVERRIDE[p.slug] ? '' : ''}</div></section>
  ${land ? `<section class="sec" id="uses" style="padding-top:20px"><div class="wrap"><span class="mono eyebrow">02 / Применение</span><h2 class="h-l" style="margin:14px 0 40px">Где пригодится</h2>
    <div class="uses" data-reveal>${USES.map(([t, d], i) => `<div><span class="mono">0${i + 1}</span><h4>${t}</h4><p>${d}</p></div>`).join('')}</div>
    <div class="pluses">${PLUS.map(x => `<span>${x}</span>`).join('')}</div></div></section>` : ''}
  <section id="order" class="wrap"><div class="feat3"><div><b>80 / 20<small> %</small></b><p>80% — предоплата по договору, 20% — при получении техники.</p></div><div><b>0 ₽<small></small></b><p>доставка до терминала транспортной компании в Москве.</p></div><div><b>Москва</b><p>шоурум и склад: ул. Летчика Бабушкина, д. 1, к. 3.</p></div></div></section>
  ${sim.length ? `<section class="sec" id="similar"><div class="wrap"><div class="sec-head"><h2 class="h-l">Похожие модели</h2><a class="btn btn-ghost" href="${url(c.s + '/')}">Весь раздел ${I.arr}</a></div>
  <div class="pgrid">${sim.map((x, i) => pcard(x, i)).join('')}</div></div></section>` : ''}`;
  write(p.slug, page({ title: `${p.name} — купить в Москве | Electrocraft`, desc: p.short, body, active: 'catalog/' }));
}

/* ---------------- BLOG ---------------- */
const artCard = (a, i = 0) => `<a class="acard" href="${url(a.slug + '/')}" data-reveal style="--d:${(i % 3) * .08}s"><div class="ph"><img src="${url('assets/img/blog/' + a.cover)}" alt="" loading="lazy"></div><div class="tx"><span class="mono eyebrow">Статья</span><h3>${esc(a.title)}</h3><p>${esc(a.lead)}</p><div class="meta">${a.min} мин чтения</div></div></a>`;
function blog() {
  const arts = ART.filter(a => a.cover);
  write('blog', page({ title: 'Статьи об электротехнике — Electrocraft', desc: 'Обзоры электроснегоходов, багги, квадроциклов, мотоциклов и водной техники.', active: '', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Статьи']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">${arts.length} статей</span><h1 class="h-xxl" style="margin:16px 0 20px">Статьи</h1><p class="lead">Обзоры техники, советы по выбору и новости электротранспорта.</p></section>
  <section class="wrap" style="padding-bottom:100px"><div class="agrid">${arts.map(artCard).join('')}</div></section>` }));
  arts.forEach((a, k) => {
    const rest = arts.filter(x => x.slug !== a.slug).slice(0, 3);
    const body = a.body.map(t => (t.length < 70 && !/[.!]$/.test(t)) ? `<h2 class="h-m" style="margin:40px 0 18px">${esc(t)}</h2>` : `<p>${esc(t)}</p>`).join('');
    const heads = a.body.filter(t => t.length < 70 && !/[.!]$/.test(t));
    const body2 = a.body.map(t => (t.length < 70 && !/[.!]$/.test(t)) ? `<h2 class="h-m" id="h${heads.indexOf(t) + 1}" style="margin:40px 0 18px">${esc(t)}</h2>` : `<p>${esc(t)}</p>`).join('');
    write(a.slug, page({ title: `${a.title} — Electrocraft`, desc: a.lead.slice(0, 150), body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], [url('blog/'), 'Статьи'], ['', esc(a.title)]])}
    <span class="mono eyebrow" style="display:block;margin-top:30px">Статья · ${a.min} мин чтения</span><h1 class="h-xl" style="margin:16px 0 0;max-width:1100px">${esc(a.title)}</h1>
    <div class="article-cover" data-reveal="scale"><img src="${url('assets/img/blog/' + a.cover)}" alt=""></div>
    <div class="art-grid"><div class="prose"><p class="lead2">${esc(a.lead)}</p>${body2}
    <div class="share"><span class="mono muted" style="margin-right:10px">Поделиться</span><a href="https://t.me/share/url?url=${encodeURIComponent(a.slug)}" target="_blank" rel="noopener">Telegram</a><a href="https://vk.com/share.php?url=${encodeURIComponent(a.slug)}" target="_blank" rel="noopener">VK</a><a href="https://wa.me/?text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener">WhatsApp</a></div></div>
    <aside class="art-side"><div id="top-q">${leadForm('Вопрос по технике?', 'Что хотите узнать', 'Отправить')}</div></aside></div></section>
    <section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2 class="h-l">Читайте также</h2></div><div class="agrid">${rest.map(artCard).join('')}</div></div></section>` }));
  });
}

/* ---------------- FAQ ---------------- */
function faq() {
  write('faq', page({ title: 'Популярные вопросы — Electrocraft', desc: 'Оплата, доставка, гарантия, регистрация техники — ответы на частые вопросы.', active: 'faq/', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Вопросы']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">${FAQ.length} ответов</span><h1 class="h-xxl" style="margin:16px 0 0">Вопросы</h1></section>
  <section class="wrap" style="padding-bottom:100px"><div class="faq-grid"><div class="acc">${FAQ.map((f, i) => acc(f, i === 0)).join('')}</div><div style="position:sticky;top:100px">${leadForm('Не нашли ответ? Спросите нас', 'Ваш вопрос', 'Отправить вопрос')}</div></div></section>` }));
}

/* ---------------- DELIVERY ---------------- */
function delivery() {
  const g = q => FAQ.find(f => f.q.startsWith(q));
  const lines = f => f ? f.a.split(/(?<=[.:!?])(?=[А-ЯA-Z•])|•/).map(s => s.trim()).filter(Boolean) : [];
  write('delivery', page({ title: 'Доставка и оплата — Electrocraft', desc: 'Оплата 80/20, доставка транспортными компаниями по всей России, документы и гарантия.', active: 'delivery/', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Доставка и оплата']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">Покупателям</span><h1 class="h-xxl" style="margin:16px 0 20px">Доставка<br>и оплата</h1><p class="lead">Работаем по договору. Предоплата 80%, остаток — при получении техники.</p>
  <div class="steps" style="margin-top:60px"><div class="step"><div class="no">01</div><h4>Подбор</h4><p>Определяем модель и комплектацию.</p></div><div class="step"><div class="no">02</div><h4>Договор и 80%</h4><p>Предоплата для бронирования и подготовки к отправке.</p></div><div class="step"><div class="no">03</div><h4>Доставка</h4><p>Отправляем транспортной компанией по России.</p></div><div class="step"><div class="no">04</div><h4>Получение и 20%</h4><p>Остаток оплачиваете при получении груза.</p></div></div></section>
  <section class="wrap" style="padding:40px var(--pad) 100px"><div class="dgrid">
   <div class="dcard" data-reveal><span class="no">80/20</span><h3>Оплата</h3><ul>${lines(g('Какие способы')).slice(0, 8).map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>
   <div class="dcard" data-reveal style="--d:.08s"><span class="no">ТК</span><h3>Доставка</h3><ul>${lines(g('Как осуществляется')).map(l => `<li>${esc(l)}</li>`).join('')}</ul><p>${lines(g('Какими транспортными')).slice(0, 1).join('')}</p></div>
   <div class="dcard" data-reveal style="--d:.16s"><span class="no">5–14</span><h3>Сроки</h3><ul>${lines(g('Сколько времени занимает доставка')).map(l => `<li>${esc(l)}</li>`).join('')}</ul><p>${lines(g('Как отследить')).join(' ')}</p></div></div>
  <div class="strip blue" style="margin-top:40px"><div><span class="mono">Остались вопросы</span><h4>Расскажем про доставку в ваш город</h4><p>Рассчитаем стоимость по тарифам транспортной компании.</p></div><button class="btn btn-lime" data-order>Рассчитать доставку ${I.arr}</button></div></section>` }));
}

/* ---------------- SHOWROOM ---------------- */
function showroom() {
  write('showroom', page({ title: 'Шоурум в Москве — Electrocraft', desc: 'Посмотрите электротехнику вживую: запишитесь в шоурум в Москве.', active: 'showroom/', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Шоурум']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">Москва · по записи</span><h1 class="h-xxl" style="margin:16px 0 20px">Шоурум</h1><p class="lead">Посидеть в багги, сравнить модели и задать вопросы. Москва, ул. Летчика Бабушкина, 1к3. Приезжайте по записи.</p></section>
  <section class="wrap" style="padding-bottom:100px"><div class="split"><div class="mapfull ymap" data-reveal>${YMAP}<span class="mono lab">г. Москва, ул. Летчика Бабушкина, д. 1, к. 3</span><a class="mapbtn btn btn-lime" href="https://yandex.ru/maps/?text=${encodeURIComponent('Москва, улица Лётчика Бабушкина, 1к3')}" target="_blank" rel="noopener">Открыть в Яндекс Картах ${I.arr}</a></div><div data-reveal style="--d:.1s">${leadForm('Записаться в шоурум', 'Что хотите посмотреть', 'Записаться')}</div></div>
  <div class="help3" style="margin-top:16px"><div><span class="mono">01</span><h4>Запись по телефону</h4><p>${PHONE}, ежедневно.</p></div><div><span class="mono">02</span><h4>Или в мессенджере</h4><p><a href="${WA}" target="_blank" rel="noopener" class="lime">WhatsApp</a> · <a href="${TG}" target="_blank" rel="noopener" class="lime">Telegram</a></p></div><div><span class="mono">03</span><h4>Адрес</h4><p>г. Москва, ул. Летчика Бабушкина, д. 1, к. 3.</p></div></div></section>` }));
}

/* ---------------- QUIZ ---------------- */
function quiz() {
  const qd = P.map(p => ({ name: p.name, brand: p.brand, price: p.price, pricetxt: p.pricetxt, href: p.href, img: photo(p.imgs[0]), tasks: p.c.tasks, season: p.c.season }));
  const opt = (k, v, t, d) => `<button class="qopt" data-k="${k}" data-v="${v}"><b>${t}</b><span>${d}</span></button>`;
  write('quiz', page({ title: 'Подбор техники — Electrocraft', desc: 'Ответьте на 3 вопроса — покажем подходящие модели.', active: 'quiz/', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Подбор техники']])}
  <span class="mono eyebrow" style="display:block;margin-top:30px">3 вопроса · 1 минута</span><h1 class="h-xxl" style="margin:16px 0 20px">Подбор техники</h1><p class="lead">Ответьте на 3 вопроса — покажем подходящие модели сразу, а менеджер пришлёт расчёт доставки.</p></section>
  <section class="wrap" style="padding-bottom:80px"><div class="quiz" id="quiz"><div class="qbox"><div class="qprog"><i></i><i></i><i></i></div>
    <div class="qstep"><span class="mono muted" id="qnum">Шаг 1 / 3</span><h2>Для чего нужна техника?</h2><div class="qopts">
      ${opt('task', 'hunt', 'Охота и рыбалка', 'тихо, по снегу и бездорожью')}${opt('task', 'farm', 'Хозяйство и участок', 'возить груз, чистить снег')}${opt('task', 'rent', 'База отдыха, прокат', 'для гостей, много мест')}${opt('task', 'water', 'Отдых на воде', 'джетсерф, фойл, лодка')}${opt('task', 'winter', 'Покататься зимой', 'снегоходы, сноубайки')}${opt('task', 'kids', 'Для детей', 'детские багги')}</div></div>
    <div class="qstep"><span class="mono muted">Сезон</span><h2>Когда будете ездить?</h2><div class="qopts">${opt('season', 'winter', 'Зимой', 'снег и лёд')}${opt('season', 'summer', 'Летом', 'земля и вода')}${opt('season', 'all', 'Круглый год', 'вся техника')}</div></div>
    <div class="qstep"><span class="mono muted">Бюджет</span><h2>На какую сумму рассчитываете?</h2><div class="qopts">${opt('budget', '0-1000000', 'до 1 млн ₽', '')}${opt('budget', '1000000-2000000', '1–2 млн ₽', '')}${opt('budget', '2000000-4000000', '2–4 млн ₽', '')}${opt('budget', '4000000-99999999', 'от 4 млн ₽', '')}</div></div>
    <div class="qnav"><button class="btn btn-ghost" id="qback">${I.l.replace('<svg', '<svg width="14"')} Назад</button><button class="btn btn-lime" id="qnext"><span>Дальше</span>${I.arr}</button></div></div>
    <aside class="qside"><div class="card"><span class="mono muted">Или сразу</span><h3 class="h-s" style="margin:14px 0 16px;font-size:30px">Напишите менеджеру — подберёт модель под задачу</h3><div style="display:flex;gap:8px"><a class="btn btn-ghost" style="flex:1" href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-ghost" style="flex:1" href="${TG}" target="_blank" rel="noopener">Telegram</a></div></div>
    <a class="btn btn-blue" href="${url('catalog/')}">Открыть весь каталог ${I.arr}</a></aside></div>
  <div class="result" id="result" style="margin-top:80px"><span class="mono eyebrow">Результат</span><h2 class="h-xl" id="rcount" style="margin:14px 0 0">Вам подойдут</h2><div class="rgrid" id="rgrid"></div>
   <div style="display:flex;gap:12px;margin-top:30px;flex-wrap:wrap"><button class="btn btn-ghost" id="qreset">Изменить ответы</button><button class="btn btn-blue" data-order>Получить расчёт доставки ${I.arr}</button></div></div></section>
  <script type="application/json" id="quiz-data">${JSON.stringify(qd)}</script>` }));
}

/* ---------------- POLICY / 404 ---------------- */
function policy() {
  const S = [['Общие положения', 'Настоящая политика определяет порядок обработки персональных данных пользователей сайта Electrocraft. Используя сайт и отправляя заявки, вы соглашаетесь с её условиями.'], ['Какие данные собираем', 'Имя, номер телефона, город доставки и сообщение из формы заявки. Технические данные: cookie, IP-адрес, сведения о браузере.'], ['Цели обработки', 'Связь по заявке, подбор и расчёт доставки техники, исполнение договора, информирование о статусе заказа.'], ['Правовые основания', 'Согласие пользователя, выраженное отправкой формы, и исполнение договора.'], ['Передача третьим лицам', 'Данные могут передаваться транспортным компаниям и партнёрам только в объёме, необходимом для доставки и сервиса.'], ['Хранение и защита', 'Принимаем организационные и технические меры защиты. Данные хранятся не дольше, чем требуется для целей обработки.'], ['Права пользователя', 'Вы можете запросить сведения об обработке, уточнение, блокирование или удаление данных, написав на электронную почту.'], ['Cookies', 'Сайт использует cookie для работы и аналитики. Их можно отключить в настройках браузера.'], ['Контакты оператора', `Электронная почта: ${MAIL}. Телефон: ${PHONE}.`]];
  write('policy', page({ title: 'Политика обработки персональных данных — Electrocraft', desc: '', body: `<section class="wrap page-head">${crumbs([[url(), 'Главная'], ['', 'Политика конфиденциальности']])}<h1 class="h-xl" style="margin:30px 0 14px;max-width:1100px">Политика обработки персональных данных</h1><span class="mono muted">Текстовый шаблон — финальную редакцию предоставит юрист</span></section>
  <section class="wrap" style="padding-bottom:100px"><div class="cols2"><nav class="toc">${S.map(([t], i) => `<a href="#p${i + 1}">${i + 1}. ${t}</a>`).join('')}</nav><div class="legal prose" style="max-width:820px">${S.map(([t, d], i) => `<h2 id="p${i + 1}">${i + 1}. ${t}</h2><p>${d}</p>`).join('')}</div></div></section>` }));
}
function notfound() {
  write('404.html', page({ title: 'Страница не найдена — Electrocraft', body: `<section class="wrap nf">
  <div><span class="mono eyebrow">Ошибка 404</span><div class="big404">404</div><h1 class="h-l" style="margin:20px 0 14px">Такой страницы нет</h1><p class="lead">Возможно, модель сняли с продажи или ссылка устарела. Посмотрите каталог или напишите нам — найдём нужную технику.</p>
  <div style="display:flex;gap:12px;margin-top:30px;flex-wrap:wrap"><a class="btn btn-lime" href="${url('catalog/')}">В каталог ${I.arr}</a><a class="btn btn-ghost" href="${url()}">На главную ${I.arr}</a></div></div>
  <div style="border:1px solid var(--line)"><div class="mono muted" style="padding:24px">Популярные разделы</div>${['electric-snowmobiles', 'electrobagu', 'electric-quads', 'water-transport', 'golfkary'].map(s => `<a href="${url(s + '/')}" style="display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-top:1px solid var(--line);font:800 28px var(--f-head)">${CAT[s].t}<span class="lime" style="width:14px">${I.arr}</span></a>`).join('')}</div></section>` }));
}

/* ---------------- THANKS ---------------- */
function thanks() {
  const steps = [['Звонок или сообщение', 'Менеджер уточнит задачу, бюджет и город доставки.'], ['Подбор и расчёт', 'Подберём модель и комплектацию, посчитаем доставку транспортной компанией.'], ['Договор и предоплата', 'Заключаем договор, вносите 80%. Остаток 20% — при получении.']];
  write('thanks', page({ title: 'Заявка принята — Electrocraft', noindex: true, body: `<section class="wrap thx">
  <div class="thx-l"><svg class="thx-tick" viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="54"/><path d="M34 62l17 17 36-40"/></svg>
    <span class="mono eyebrow">Заявка принята</span><h1 class="h-xxl" style="margin:16px 0 22px"><span class="h-mask"><span>Спасибо!</span></span></h1>
    <p class="lead" style="max-width:480px">Менеджер свяжется с вами в рабочее время удобным способом: звонком, в WhatsApp или в Telegram.</p>
    <div class="thx-btns"><a class="btn btn-lime" href="${url('catalog/')}">Смотреть каталог ${I.arr}</a><a class="btn btn-ghost" href="${url()}">На главную ${I.arr}</a></div></div>
  <div class="thx-r"><span class="mono muted">Что дальше</span><ol class="thx-steps">${steps.map(([t, d], i) => `<li style="--d:${.5 + i * .18}s"><span class="n">0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
    <div class="promo thx-promo"><b>−10%</b><span>на первую покупку за подписку в Telegram</span><a class="promo-btn" href="${TG}" target="_blank" rel="noopener">Подписаться</a></div></div></section>
  <div class="thx-lines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  <section class="sec" style="padding-top:60px"><div class="wrap"><span class="mono eyebrow">Пока ждёте</span>
    <div class="thx-cards" style="margin-top:22px"><a href="${url('quiz/')}" data-reveal><span class="mono">01</span><h3>Подобрать технику</h3><p>Три вопроса — и покажем подходящие модели.</p>${I.arr}</a><a href="${url('showroom/')}" data-reveal style="--d:.08s"><span class="mono">02</span><h3>Шоурум в Москве</h3><p>Приезжайте посмотреть технику вживую.</p>${I.arr}</a><a href="${url('blog/')}" data-reveal style="--d:.16s"><span class="mono">03</span><h3>Статьи</h3><p>Обзоры техники и советы по выбору.</p>${I.arr}</a></div></div></section>` }));
}

/* ---------------- run ---------------- */
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
fs.copyFileSync('src/css/site.css', path.join(OUT, 'assets/css/site.css'));
fs.copyFileSync('src/js/site.js', path.join(OUT, 'assets/js/site.js'));
fs.writeFileSync(path.join(OUT, 'assets/img/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#0B0C10"/><path d="M18 4 8 18h7l-1 10 10-14h-7z" fill="#C6FF3D"/></svg>');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.mkdirSync(path.join(OUT, 'assets/img/products'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/img/products/noimg-segway.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900"><defs><radialGradient id="g" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#232733"/><stop offset="1" stop-color="#0b0c10"/></radialGradient><pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern></defs><rect width="1200" height="900" fill="url(#g)"/><rect width="1200" height="900" fill="url(#p)"/><g font-family="Arial Narrow,Impact,Arial,sans-serif" text-anchor="middle"><text x="600" y="420" font-size="150" font-weight="900" fill="#fff" letter-spacing="4">SEGWAY</text><text x="600" y="500" font-size="48" fill="#C6FF3D" letter-spacing="3">SUPER VILLAIN SX20T</text><text x="600" y="610" font-size="26" fill="#8B8F99" font-family="Consolas,monospace" letter-spacing="4">ФОТО МОДЕЛИ СКОРО ПОЯВЯТСЯ</text></g><path d="M80 120V80h40M1120 80h-40M80 780v40h40M1120 820h-40v-40" fill="none" stroke="#C6FF3D" stroke-width="3"/></svg>`);
write('index.html', home());
catalog(); CATS.forEach(category); P.forEach(product); blog(); faq(); delivery(); showroom(); quiz(); policy(); notfound(); thanks();
console.log(`built: ${P.length} products, ${CATS.length} categories, base=${BASE}`);
