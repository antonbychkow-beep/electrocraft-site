/* Electrocraft — motion system + interactions (vanilla JS, no deps) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- forms -> thank-you page (prototype: no backend) ---------- */
  const toThanks = (btn) => {
    if (btn && btn.firstElementChild) btn.firstElementChild.textContent = 'Отправляем…';
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = document.body.dataset.thanks || 'thanks/'; }, 450);
  };

  /* ---------- season (winter: Nov–Mar, summer: Apr–Oct; ?season=summer overrides) ---------- */
  (function season() {
    const q = new URLSearchParams(location.search).get('season');
    if (q === 'winter' || q === 'summer') localStorage.setItem('ec-season', q);
    if (q === 'auto') localStorage.removeItem('ec-season');
    const m = new Date().getMonth() + 1;
    const auto = (m >= 11 || m <= 3) ? 'winter' : 'summer';
    root.dataset.season = localStorage.getItem('ec-season') || auto;
  })();

  /* ---------- header: hide on scroll down ---------- */
  const hdr = $('.hdr');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (hdr) hdr.classList.toggle('hide', y > 240 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
    if (y < lastY - 4 || y < 240) hdr && hdr.classList.remove('hide');
    lastY = y;
  }, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $('.burger');
  burger && burger.addEventListener('click', () => document.body.classList.toggle('menu-open'));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal],.h-mask').forEach(el => io.observe(el));
  // auto-stagger children of [data-stagger]
  $$('[data-stagger]').forEach(p => [...p.children].forEach((c, i) => {
    c.setAttribute('data-reveal', c.getAttribute('data-reveal') || '');
    c.style.setProperty('--d', (i * 0.07) + 's');
    io.observe(c);
  }));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), from = parseFloat(el.dataset.from || 0), dur = 1600, t0 = performance.now();
    const fmt = el.dataset.fmt || '';
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt === 'sp' ? v.toLocaleString('ru-RU').replace(/ /g, ' ') : v;
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = end) : requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));
  $$('.facts').forEach(f => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { $$('.fact', f).forEach((x, i) => setTimeout(() => x.classList.add('on'), i * 180)); o.disconnect(); } }), { threshold: .4 }).observe(f));

  /* ---------- hero parallax ---------- */
  const hero = $('.hero');
  if (hero && !reduce) {
    const img = $('.hero-bg img', hero);
    let mx = 0, my = 0, tx = 0, ty = 0;
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
    });
    const loop = () => {
      tx += (mx - tx) * .06; ty += (my - ty) * .06;
      const sy = Math.min(scrollY, 900) * .12;
      if (img && innerWidth > 760) img.style.transform = `translate(${tx * -26}px,calc(-52% + ${ty * -16 + sy}px)) scale(1.04)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- steps progress ---------- */
  const steps = $('.steps');
  if (steps) new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return;
    const items = $$('.step', steps);
    items.forEach((s, i) => setTimeout(() => {
      s.classList.add('on');
      steps.style.setProperty('--prog', ((i + 1) / items.length * 100 - 6) + '%');
    }, reduce ? 0 : i * 450));
    o.disconnect();
  }), { threshold: .4 }).observe(steps);

  /* ---------- accordion ---------- */
  $$('.acc-i').forEach(i => $('.acc-q', i).addEventListener('click', () => {
    const open = i.classList.contains('open');
    $$('.acc-i', i.parentElement).forEach(x => x.classList.remove('open'));
    if (!open) i.classList.add('open');
    $('.acc-q', i).setAttribute('aria-expanded', String(!open));
  }));

  /* ---------- tabs on home (hits) + carousel ---------- */
  const hits = $('#hits');
  if (hits) {
    const track = $('.pgrid', hits);
    $$('.tabs button', hits).forEach(b => b.addEventListener('click', () => {
      $$('.tabs button', hits).forEach(x => x.classList.toggle('on', x === b));
      const k = b.dataset.f;
      $$('.pcard', track).forEach(c => c.style.display = (k === 'all' || c.dataset.g === k) ? '' : 'none');
    }));
  }

  /* ---------- category: brand filter + sort ---------- */
  const cg = $('#cat-grid');
  if (cg) {
    $$('.chips-f button').forEach(b => b.addEventListener('click', () => {
      $$('.chips-f button').forEach(x => x.classList.toggle('on', x === b));
      const k = b.dataset.b;
      $$('.pcard', cg).forEach(c => c.style.display = (k === 'all' || c.dataset.b === k) ? '' : 'none');
    }));
    const sel = $('#sort');
    sel && sel.addEventListener('change', () => {
      const cards = $$('.pcard', cg), v = sel.value;
      const key = c => +c.dataset.p;
      cards.sort((a, b) => v === 'asc' ? key(a) - key(b) : v === 'desc' ? key(b) - key(a) : +a.dataset.i - +b.dataset.i)
        .forEach(c => cg.appendChild(c));
    });
  }

  /* ---------- product page ---------- */
  const stage = $('.stage');
  if (stage) {
    const imgs = $$('.stage img');
    const th = $$('.thumbs button');
    let cur = 0;
    const show = (n) => {
      cur = (n + imgs.length) % imgs.length;
      imgs.forEach((im, i) => im.style.opacity = i === cur ? 1 : 0);
      th.forEach((t, i) => t.classList.toggle('on', i === cur));
      const bg = (stage.dataset.bgs || '').split(',')[cur]; if (bg) stage.style.background = bg;
      const c = $('.cnt', stage); c && (c.textContent = `ФОТО ${String(cur + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`);
    };
    th.forEach((t, i) => t.addEventListener('click', () => show(i)));
    $('.arr .prev', stage) && $('.arr .prev', stage).addEventListener('click', () => show(cur - 1));
    $('.arr .next', stage) && $('.arr .next', stage).addEventListener('click', () => show(cur + 1));
    show(0);
    // options
    const bp = $('#bprice');
    $$('.opt-row button').forEach(b => b.addEventListener('click', () => {
      $$('.opt-row button', b.parentElement).forEach(x => x.classList.toggle('on', x === b));
      if (bp && b.dataset.price) bp.innerHTML = b.dataset.price;
    }));
    $$('.sw').forEach(s => s.addEventListener('click', () => {
      $$('.sw').forEach(x => x.classList.toggle('on', x === s));
      const l = $('#swname'); l && (l.textContent = s.title);
    }));
  }
  // sticky tabs scrollspy
  const pt = $$('.ptabs a');
  if (pt.length) {
    const secs = pt.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const spy = () => {
      let cur = secs[0];
      secs.forEach(s => { if (s.getBoundingClientRect().top < 160) cur = s; });
      pt.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }
  // toc spy (policy)
  const toc = $$('.toc a');
  if (toc.length) {
    const secs = toc.map(a => $(a.getAttribute('href')));
    addEventListener('scroll', () => {
      let cur = secs[0]; secs.forEach(s => { if (s.getBoundingClientRect().top < 200) cur = s; });
      toc.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
    }, { passive: true });
  }

  /* ---------- carousel arrows (hits) ---------- */
  $$('[data-scroll]').forEach(b => b.addEventListener('click', () => {
    const t = $(b.dataset.scroll); t && t.scrollBy({ left: +b.dataset.dir * 360, behavior: 'smooth' });
  }));

  /* ---------- phone mask ---------- */
  $$('input[type=tel]').forEach(inp => inp.addEventListener('input', () => {
    let d = inp.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let o = '+7';
    if (d.length > 1) o += ' (' + d.slice(1, 4);
    if (d.length >= 4) o += ') ' + d.slice(4, 7);
    if (d.length >= 7) o += '-' + d.slice(7, 9);
    if (d.length >= 9) o += '-' + d.slice(9, 11);
    inp.value = o;
  }));

  /* ---------- order modal ---------- */
  const modal = $('#order-modal');
  if (modal) {
    const open = (btn) => {
      modal.classList.remove('sent');
      const p = btn && btn.dataset;
      const box = $('.m-prod', modal);
      if (p && p.name) {
        box.style.display = '';
        $('b', box).textContent = p.name; $('span', box).textContent = p.price || '';
        const im = $('img', box); im.src = p.img || ''; im.style.display = p.img ? '' : 'none';
        $('[name=product]', modal).value = p.name;
        $('.m-title', modal).textContent = 'Заявка на модель';
      } else {
        box.style.display = 'none'; $('[name=product]', modal).value = '';
        $('.m-title', modal).textContent = 'Оставить заявку';
      }
      modal.classList.add('open'); document.body.style.overflow = 'hidden';
      setTimeout(() => $('input[name=name]', modal).focus(), 400);
    };
    const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-order]');
      if (t) { e.preventDefault(); open(t); }
      if (e.target.closest('.modal-x,[data-close]') || e.target === modal) close();
    });
    addEventListener('keydown', e => e.key === 'Escape' && close());
    $('form', modal).addEventListener('submit', e => { e.preventDefault(); toThanks($('button[type=submit]', modal)); });
  }
  // inline forms (prototype: no backend)
  $$('form[data-lead]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); toThanks($('button[type=submit]', f)); }));


  /* ---------- hero slider ---------- */
  $$('[data-hs]').forEach(box => {
    const slides = $$('.hs-slide', box), dots = $$('.hs-dots button', box), bar = $('.hs-bar', box), num = $('.hs-n b', box);
    const T = 5200; let i = 0, timer = null, paused = false, visible = true;
    box.style.setProperty('--hs-t', T + 'ms');
    // place the reticle on the displayed photo (object-fit: cover aware)
    const placeRet = () => $$('.hs-photo', box).forEach(ph => {
      const img = $('img', ph), ret = $('.hs-ret', ph); if (!img || !ret || !img.naturalWidth) return;
      const bw = ph.clientWidth, bh = ph.clientHeight, sc = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
      const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc, pos = (ph.dataset.pos || '50% 50%').split(' ').map(v => parseFloat(v) / 100);
      ret.style.left = ((bw - dw) * pos[0] + dw * parseFloat(ph.dataset.hx)) + 'px';
      ret.style.top = ((bh - dh) * (pos[1] ?? .5) + dh * parseFloat(ph.dataset.hy)) + 'px';
    });
    $$('.hs-photo img', box).forEach(im => im.complete ? placeRet() : im.addEventListener('load', placeRet));
    addEventListener('resize', placeRet);
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if (num) num.textContent = String(i + 1).padStart(2, '0');
      const nx = slides[(i + 1) % slides.length].querySelector('img'); if (nx) nx.loading = 'eager';
      restart();
    };
    const restart = () => {
      clearTimeout(timer); bar.classList.remove('run'); void bar.offsetWidth;
      if (reduce || paused || !visible) return;
      bar.classList.add('run'); timer = setTimeout(() => show(i + 1), T);
    };
    $('.hs-prev', box).addEventListener('click', () => show(i - 1));
    $('.hs-next', box).addEventListener('click', () => show(i + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => show(k)));
    let x0 = null;
    box.addEventListener('dragstart', e => e.preventDefault());
    box.addEventListener('pointerdown', e => { x0 = e.clientX; });
    box.addEventListener('pointerup', e => {
      if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) { show(i + (dx < 0 ? 1 : -1)); box.dataset.swiped = '1'; setTimeout(() => delete box.dataset.swiped, 120); }
    });
    box.addEventListener('click', e => { if (box.dataset.swiped) { e.preventDefault(); e.stopPropagation(); } }, true);
    box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; restart(); }, { threshold: .2 }).observe(box);
    restart();
  });

  /* ---------- anatomy hotspots ---------- */
  $$('.anat').forEach(sec => {
    const items = $$('.anat-list li', sec), hots = $$('.hot', sec);
    let k = 0, auto = null, touched = false;
    const set = (n) => { k = n; items.forEach((li, j) => li.classList.toggle('on', j === n)); hots.forEach((h, j) => h.classList.toggle('on', j === n)); };
    items.forEach((li, n) => { li.addEventListener('mouseenter', () => { touched = true; set(n); }); li.addEventListener('click', () => { touched = true; set(n); }); });
    hots.forEach((h, n) => { h.addEventListener('mouseenter', () => { touched = true; set(n); }); h.addEventListener('click', () => { touched = true; set(n); }); });
    if (!reduce) new IntersectionObserver(es => {
      clearInterval(auto);
      if (es[0].isIntersecting) auto = setInterval(() => { if (!touched) set((k + 1) % items.length); }, 3200);
    }, { threshold: .35 }).observe(sec);
  });

  /* ---------- delivery dotted map ---------- */
  $$('[data-reach]').forEach(box => {
    const cv = $('canvas', box), ctx = cv.getContext('2d'), ul = $('.reach-cities', box);
    const RU = [[28,69.5],[33,69.4],[41,67.5],[44,68.3],[44,66],[48,67.5],[53,68.3],[60,69.6],[66,69],[68,72],[73,73.5],[80,73.6],[87,75],[100,76.5],[104,77.7],[113,73.7],[128,73.2],[140,72.5],[150,71.5],[160,69.7],[170,70],[179,68.9],[179,65],[177,64.5],[170,60],[163,58.7],[162,56],[156.5,51],[155,57],[160,61.5],[154,59.4],[143,59.3],[137,54.5],[141,53],[140.5,48.5],[135,43.5],[131,42.5],[131,45],[133,48],[127,50],[120,53],[117,49.5],[107,50],[98,50.2],[90,50.5],[87,49.2],[80,50.9],[73,53.3],[61,50.7],[50,51.6],[47,50],[48,46.5],[47.5,41.7],[40,43.4],[37.5,45],[39,47.2],[38,47.8],[40,49.5],[35,51],[32,52],[31.5,53.5],[28,56],[27.5,57.5],[28,59.5],[30,60]];
    // [name, lon, lat, label?]  label: 1 = show, 2 = origin
    const CITY = [['Москва', 37.6, 55.75, 2], ['Санкт-Петербург', 30.3, 59.9, 1], ['Нижний Новгород', 44, 56.3], ['Казань', 49.1, 55.8, 1], ['Самара', 50.1, 53.2], ['Уфа', 56, 54.7], ['Пермь', 56.2, 58], ['Екатеринбург', 60.6, 56.8, 1], ['Челябинск', 61.4, 55.2], ['Омск', 73.4, 55], ['Новосибирск', 82.9, 55, 1], ['Красноярск', 92.9, 56, 1], ['Воронеж', 39.2, 51.7], ['Ростов-на-Дону', 39.7, 47.2], ['Краснодар', 39, 45.04, 1], ['Волгоград', 44.5, 48.7], ['Иркутск', 104.3, 52.3, 1], ['Хабаровск', 135.1, 48.5], ['Владивосток', 131.9, 43.1, 1]];
    const LON0 = 26, LON1 = 182, LAT0 = 78.5, LAT1 = 41;
    let W, H, dots = [], pts = [], t0 = null, started = false, raf = 0;
    const proj = (lo, la) => [(lo - LON0) / (LON1 - LON0) * W, (LAT0 - la) / (LAT0 - LAT1) * H];
    const inside = (x, y) => { let c = false; for (let a = 0, b = RU.length - 1; a < RU.length; b = a++) { const [xi, yi] = RU[a], [xj, yj] = RU[b]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const build = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const step = W < 500 ? 7 : 9; dots = [];
      for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
        const lo = LON0 + x / W * (LON1 - LON0), la = LAT0 - y / H * (LAT0 - LAT1);
        if (inside(lo, la)) dots.push([x, y, Math.random()]);
      }
      pts = CITY.map(([n, lo, la, m]) => ({ n, m: m || 0, p: proj(lo, la) }));
      ul.innerHTML = pts.filter(c => c.m).map(c => `<li class="${c.m === 2 ? 'msk' : ''}" style="left:${c.p[0] / W * 100}%;top:${c.p[1] / H * 100}%">${c.n}</li>`).join('');
    };
    const arc = (a, b, u) => { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]) * .2; return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]]; };
    const route = (a, b) => { ctx.beginPath(); for (let s = 0; s <= 48; s++) { const q = arc(a, b, s / 48); s ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); };
    const draw = (ts) => {
      if (!t0) t0 = ts; const t = (ts - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      dots.forEach(([x, y, r]) => { const tw = reduce ? .4 : .42 + .1 * Math.sin(t * .8 + r * 20); ctx.fillStyle = `rgba(255,255,255,${tw})`; ctx.fillRect(x - 1, y - 1, 2, 2); });
      const msk = pts[0], lime = '198,255,61';
      pts.forEach((c, k) => {
        if (!k) return;
        const a = reduce ? 1 : Math.min(Math.max((t - .3 - k * .12) / .9, 0), 1);
        if (a <= 0) return;
        ctx.lineWidth = 1; ctx.setLineDash([]); ctx.strokeStyle = `rgba(${lime},${.16 * a})`; route(msk.p, c.p);
        ctx.setLineDash([5, 9]); ctx.lineDashOffset = reduce ? 0 : -t * 14; ctx.strokeStyle = `rgba(${lime},${.75 * a})`; route(msk.p, c.p);
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(c.p[0], c.p[1], c.m ? 2.8 : 2, 0, 7); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill();
      });
      [...ul.children].forEach(li => li.classList.toggle('on', reduce || t > 1.2));
      ctx.beginPath(); ctx.arc(msk.p[0], msk.p[1], 7, 0, 7); ctx.strokeStyle = `rgba(${lime},.5)`; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(msk.p[0], msk.p[1], 4, 0, 7); ctx.fillStyle = `rgb(${lime})`; ctx.fill();
      raf = requestAnimationFrame(draw);
    };
    build(); addEventListener('resize', () => { build(); });
    new IntersectionObserver(es => {
      if (es[0].isIntersecting) { if (!started) { started = true; t0 = null; } cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
      else cancelAnimationFrame(raf);
    }, { threshold: .15 }).observe(box);
  });

  /* ---------- article TOC highlight ---------- */
  const artToc = $$('.art-toc a[href^="#h"]');
  artToc.forEach(a => { const h = $(a.getAttribute('href')); if (!h) return;
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) artToc.forEach(x => x.classList.toggle('on', x === a)); }), { rootMargin: '-15% 0px -75% 0px' }).observe(h); });
  $$('.toc-form').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const f = $('#top-q input'); $('#top-q').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => f && f.focus({ preventScroll: true }), 500); }));

  /* ---------- form validation hint ---------- */
  $$('form').forEach(f => f.addEventListener('invalid', () => f.classList.add('tried'), true));

  /* ---------- quiz ---------- */
  const quiz = $('#quiz');
  if (quiz) {
    const data = JSON.parse($('#quiz-data').textContent);
    const steps = $$('.qstep', quiz), bars = $$('.qprog i', quiz);
    const ans = { task: new Set(), season: new Set(), budget: new Set() };
    let n = 0;
    const go = (i) => {
      n = i;
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      bars.forEach((b, k) => b.classList.toggle('on', k <= i));
      $('#qnum').textContent = `Шаг ${i + 1} / ${steps.length}`;
      $('#qback').style.visibility = i ? 'visible' : 'hidden';
      $('#qnext span').textContent = i === steps.length - 1 ? 'Показать подходящие' : 'Дальше';
    };
    $$('.qopt', quiz).forEach(o => o.addEventListener('click', () => {
      const k = o.dataset.k, v = o.dataset.v;
      o.classList.toggle('on');
      ans[k][o.classList.contains('on') ? 'add' : 'delete'](v);
    }));
    $('#qback').addEventListener('click', () => go(Math.max(0, n - 1)));
    $('#qnext').addEventListener('click', () => {
      if (n < steps.length - 1) return go(n + 1);
      // filter
      const sea = ans.season.size ? ans.season : null;
      let res = data.filter(p => {
        if (ans.task.size && ![...ans.task].some(t => p.tasks.includes(t))) return false;
        if (sea && ![...sea].some(s => p.season.includes(s) || p.season.includes('all'))) return false;
        if (ans.budget.size && ![...ans.budget].some(b => { const [a, z] = b.split('-').map(Number); return p.price >= a && p.price < z; })) return false;
        return true;
      }).slice(0, 6);
      const rs = $('#result');
      $('#rcount', rs).textContent = res.length ? `Вам подойдут ${res.length} ${res.length === 1 ? 'модель' : res.length < 5 ? 'модели' : 'моделей'}` : 'Точных совпадений нет';
      $('#rgrid', rs).innerHTML = res.length ? res.map(p => `
        <a class="pcard" href="${p.href}"><div class="ph"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
        <div class="pb"><span class="br">${p.brand}</span><h3>${p.name}</h3><div class="price">${p.pricetxt}</div>
        <div class="act"><span class="btn btn-blue">Смотреть модель</span></div></div></a>`).join('')
        : '<p class="muted" style="grid-column:1/-1">Ослабьте условия — или напишите менеджеру, подберём вручную.</p>';
      quiz.classList.add('done'); rs.classList.add('on'); rs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#qreset') && $('#qreset').addEventListener('click', () => { $('#result').classList.remove('on'); quiz.classList.remove('done'); go(0); scrollTo({ top: 0, behavior: 'smooth' }); });
    go(0);
  }

  /* ---------- smooth page transition ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (e.defaultPrevented || !a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || reduce) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (/\.(jpg|png|webp|pdf|svg)$/i.test(u.pathname)) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => location.href = a.href, 230);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));

  /* ---------- v5: extra motion on every page ---------- */
  (function motion() {
    const bar = document.createElement('i'); bar.className = 'sprog'; document.body.appendChild(bar);
    let queued = false;
    const upd = () => { queued = false; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')'; };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
    if (reduce) return;

    // 1) auto reveal + stagger for common blocks (skips those already animated)
    const SEL = '.specs>*,.pgrid>.pcard,.mlist>.mrow,.catblock,.acc-i,.help3>div,.feat3>div,.cat-stats>div,.pluses>span,.strip,.acard,.dcard,.qopts>*,.thx-card,.thx-steps>*,.seo>div,.sec-head,.crumbs,.page-head>.lead,.page-head>.eyebrow,.page-head .chips-f,.toolbar,.field';
    $$(SEL).forEach(el => {
      if (el.hasAttribute('data-reveal') || el.closest('[data-reveal]') || el.closest('.hero') || el.closest('.hdr')) return;
      const sibs = [...el.parentElement.children].filter(c => c.matches(SEL));
      const i = Math.max(0, sibs.indexOf(el));
      el.setAttribute('data-reveal', ''); el.style.setProperty('--d', Math.min(i, 9) * 0.06 + 's'); io.observe(el);
    });

    // 2) headings: line mask reveal on every page (home already has its own)
    $$('main h1, main h2').forEach(h => {
      if (h.closest('.hero') || h.querySelector('.h-mask') || h.closest('.h-mask') || h.closest('[data-reveal]')) return;
      h.innerHTML = '<span class="h-mask"><span>' + h.innerHTML + '</span></span>';
      io.observe(h.firstElementChild);
    });

    // 3) soft parallax on cover photos
    const par = $$('.tile>img,.catcard>img,.art-cover img,.cover img').map(el => (el.classList.add('par'), el));
    // 4) pointer glow + magnetic buttons (mouse only)
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (fine) {
      $$('.pcard,.tile,.mrow,.catcard,.acard,.dcard').forEach(el => el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }));
      $$('.btn-blue,.btn-lime,.btn-white').forEach(b => {
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * .06) + 'px ' + ((e.clientY - r.top - r.height / 2) * .12) + 'px'; });
        b.addEventListener('pointerleave', () => { b.style.translate = ''; });
      });
    }
    let pq = false;
    const parTick = () => {
      pq = false; const vh = innerHeight;
      par.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; el.style.translate = '0 ' + (((r.top + r.height / 2) - vh / 2) * -.05).toFixed(1) + 'px'; });
    };
    if (par.length) { addEventListener('scroll', () => { if (!pq) { pq = true; requestAnimationFrame(parTick); } }, { passive: true }); parTick(); }

    /* marquee keeps its own steady speed */
    const mq = $('.marq-t');
    if (false && mq) { let v = 0, last = scrollY, t; addEventListener('scroll', () => { v = Math.min(3, Math.abs(scrollY - last) / 12 + 1); last = scrollY; mq.style.animationDuration = (40 / v) + 's'; clearTimeout(t); t = setTimeout(() => { mq.style.animationDuration = ''; }, 250); }, { passive: true }); }
  })();

  /* ---------- v6: journey, footer logo, product price ---------- */
  (function v6() {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // journey
    $$('[data-journey]').forEach(sec => {
      const svg = $('.j-road svg', sec), path = $('.j-prog', sec), car = $('.j-car', sec), road = $('.j-road', sec);
      const steps = $$('.j-step', sec), cps = $$('.j-cp', sec), cnt = $('.j-count b', sec);
      const m = $$('.j-m', sec), word = $('.j-word', sec), wheels = $$('.j-car .wh', sec);
      const len = path.getTotalLength();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      const mobile = () => matchMedia('(max-width:760px)').matches || reduce;
      const map = (L) => { const p = path.getPointAtLength(L), w = road.clientWidth / 1440, h = road.clientHeight / 240; return [p.x * w, p.y * h]; };
      let cum = [0], pxLen = 1;
      const measure = () => { cum = [0]; let [px, py] = map(0); for (let i = 1; i <= 240; i++) { const [x, y] = map(len * i / 240); cum.push(cum[i - 1] + Math.hypot(x - px, y - py)); px = x; py = y; } pxLen = cum[240]; path.style.strokeDasharray = pxLen + ' ' + pxLen; };
      const pxAt = (L) => { const f = L / len * 240, i = Math.floor(f); return i >= 240 ? pxLen : cum[i] + (cum[i + 1] - cum[i]) * (f - i); };
      const placeCps = () => { measure(); cps.forEach(c => { const [x, y] = map(len * parseFloat(c.dataset.at)); c.style.left = x + 'px'; c.style.top = y + 'px'; }); };
      let last = -1, queued = false;
      const frame = () => {
        queued = false;
        const r = sec.getBoundingClientRect(), vh = innerHeight;
        if (mobile()) {
          const p = clamp((vh * .62 - r.top) / r.height, 0, 1);
          sec.style.setProperty('--jp', p.toFixed(3));
          steps.forEach((s, i) => s.classList.toggle('on', p > i / steps.length - .02 || reduce));
          return;
        }
        const p = clamp(-r.top / (r.height - vh), 0, 1);
        sec.classList.toggle('moving', p > .02);
        document.body.classList.toggle('j-on', r.top <= 1 && r.bottom > vh + 1);
        const L = len * (.03 + .92 * p);
        path.style.strokeDashoffset = (pxLen - pxAt(L)).toFixed(1);
        const [x, y] = map(L), [x2, y2] = map(Math.min(len, L + 6));
        const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
        car.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
        wheels.forEach(w => { w.style.transformOrigin = 'center'; w.style.transformBox = 'fill-box'; w.style.transform = `rotate(${(p * 2200).toFixed(0)}deg)`; });
        cps.forEach(c => c.classList.toggle('on', .03 + .92 * p >= parseFloat(c.dataset.at) - .01));
        const idx = Math.max(0, Math.min(steps.length - 1, cps.filter(c => .03 + .92 * p >= parseFloat(c.dataset.at) - .01).length - 1));
        if (idx !== last) { last = idx; steps.forEach((s, i) => s.classList.toggle('on', i <= idx)); if (cnt) cnt.textContent = String(idx + 1).padStart(2, '0'); }
        m.forEach((el, i) => { el.style.transform = `translateX(${(-p * (12 + i * 14)).toFixed(2)}%)`; });
        if (word) word.style.transform = `translateX(${(20 - p * 60).toFixed(2)}%)`;
      };
      const req = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
      placeCps(); frame();
      addEventListener('scroll', req, { passive: true });
      addEventListener('resize', () => { placeCps(); req(); });
      if (window.ResizeObserver) new ResizeObserver(() => { placeCps(); req(); }).observe(road);
    });

    // page head: soft cursor light + slight title drift
    if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) $$('[data-imm]').forEach(h => {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const step = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; h.style.setProperty('--tx', cx.toFixed(2) + 'px'); h.style.setProperty('--ty', cy.toFixed(2) + 'px');
        raf = (Math.abs(tx - cx) > .05 || Math.abs(ty - cy) > .05) ? requestAnimationFrame(step) : 0; };
      h.addEventListener('pointermove', e => { const r = h.getBoundingClientRect();
        h.style.setProperty('--mx', (e.clientX - r.left) + 'px'); h.style.setProperty('--my', (e.clientY - r.top) + 'px'); h.classList.add('hov');
        tx = ((e.clientX - r.left) / r.width - .5) * 14; ty = ((e.clientY - r.top) / r.height - .5) * 8; if (!raf) raf = requestAnimationFrame(step); });
      h.addEventListener('pointerleave', () => { h.classList.remove('hov'); tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(step); });
    });
    // footer logo: scan reveal + cursor-following glow
    $$('[data-logo]').forEach(w => {
      if (reduce) { w.classList.add('in'); return; }
      new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { w.classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe(w);
      const g = $('.ftr-glow', w);
      w.addEventListener('pointermove', e => { const r = g.getBoundingClientRect(); w.classList.add('hov'); g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
      w.addEventListener('pointerleave', () => { w.classList.remove('hov'); g.style.removeProperty('--mx'); g.style.removeProperty('--my'); });
    });

    // product: price counts up on load
    const bp = $('#bprice');
    if (bp && !reduce) {
      const node = [...bp.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent));
      if (node) {
        const raw = node.textContent, end = parseInt(raw.replace(/\D/g, ''), 10), t0 = performance.now(), dur = 1300;
        const fmt = v => v.toLocaleString('ru-RU').replace(/\s/g, ' ');
        const tick = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3))); node.textContent = raw.replace(/[\d\s ]+(?=\s*₽)/, fmt(v) + ' '); if (k < 1) requestAnimationFrame(tick); else node.textContent = raw; };
        requestAnimationFrame(tick);
      }
    }
  })();
})();
