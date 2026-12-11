/* Electrocraft — motion system + interactions (vanilla JS, no deps) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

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
    const el = e.target, end = parseFloat(el.dataset.count), dur = 1400, t0 = performance.now();
    const fmt = el.dataset.fmt || '';
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt === 'sp' ? v.toLocaleString('ru-RU').replace(/ /g, ' ') : v;
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = end) : requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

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
    $('form', modal).addEventListener('submit', e => { e.preventDefault(); modal.classList.add('sent'); });
  }
  // inline forms (prototype: no backend)
  $$('form[data-lead]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const b = $('button[type=submit]', f); b.firstElementChild.textContent = 'Заявка отправлена';
    b.classList.remove('btn-white'); b.classList.add('btn-lime');
  }));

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
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || reduce) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (/\.(jpg|png|webp|pdf|svg)$/i.test(u.pathname)) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => location.href = a.href, 230);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
})();
