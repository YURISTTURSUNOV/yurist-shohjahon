/* ====== NARXLAR: narxni faqat shu yerda o'zgartiring ====== */
const NARXLAR = {
  oddiy:     [60000],
  shikoyat:  [120000, 150000],
  davo:      [150000, 250000],
  shartnoma: [170000, 300000],
  korib:     [100000, 180000],
  shoshilinchFoiz: 50
};
/* ========================================================= */

/* til: sahifaning <html lang> qiymatidan olinadi (uz / ru / en) */
const LANG = (document.documentElement.lang || 'uz').slice(0, 2);
const TEXTS = {
  uz: { free: 'Bepul', cur: "so'm", sep: '\u00a0', approx: 'Taxminiy narx: ',
        nFree: 'Qisqa maslahat matnda, Telegram orqali, bepul.',
        nUrgent: p => `Shoshilinch: asosiy narxga +${p}%. Aniq summa Telegramda kelishiladi.`,
        nBase: 'Oraliqdagi aniq summa Telegramda kelishiladi.' },
  ru: { free: 'Бесплатно', cur: 'сум', sep: '\u00a0', approx: 'Ориентировочная цена: ',
        nFree: 'Краткая консультация в текстовом виде, через Telegram, бесплатно.',
        nUrgent: p => `Срочно: +${p}% к основной цене. Точная сумма согласовывается в Telegram.`,
        nBase: 'Точная сумма в этом диапазоне согласовывается в Telegram.' },
  en: { free: 'Free', cur: 'UZS', sep: ',', approx: 'Estimated price: ',
        nFree: 'A short consultation by text message on Telegram is free.',
        nUrgent: p => `Urgent: +${p}% on the base price. The exact amount is agreed on Telegram.`,
        nBase: 'The exact amount within the range is agreed on Telegram.' }
};
const T = TEXTS[LANG] || TEXTS.uz;
const hasGsap = !!(window.gsap && window.ScrollTrigger);
const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, T.sep);
const mult = urgent => urgent ? 1 + NARXLAR.shoshilinchFoiz / 100 : 1;
function range(key, urgent){
  if (key === 'maslahat') return null;
  const k = mult(urgent);
  return NARXLAR[key].map(v => v * k);
}
function label(r){
  const sp = LANG === 'en' ? ' ' : '\u00a0';
  if (!r) return T.free;
  return r.length === 1 ? `${fmt(r[0])}${sp}${T.cur}` : `${fmt(r[0])}–${fmt(r[1])}${sp}${T.cur}`;
}

/* narxlarni sahifaga yozish (bitta manba) */
document.querySelectorAll('[data-price]').forEach(el => { el.textContent = label(range(el.dataset.price, false)); });
document.querySelectorAll('[data-urgent-pct]').forEach(el => { el.textContent = NARXLAR.shoshilinchFoiz; });

/* hisoblagich */
const big = document.getElementById('big'), live = document.getElementById('live'),
      urgentBox = document.getElementById('urgent'), outnote = document.getElementById('outnote');
let shown = null;
function current(){
  const key = document.querySelector('input[name="tur"]:checked').value;
  urgentBox.disabled = key === 'maslahat';
  if (urgentBox.disabled) urgentBox.checked = false;
  return { key, urgent: urgentBox.checked };
}
function renderCalc(){
  const { key, urgent } = current();
  const r = range(key, urgent);
  outnote.textContent = key === 'maslahat'
    ? T.nFree
    : (urgent ? T.nUrgent(NARXLAR.shoshilinchFoiz) : T.nBase);
  live.textContent = T.approx + label(r);
  const to = r ? r.slice() : null;
  if (!hasGsap || reduceMq.matches || !shown || !to || shown.length !== to.length){
    big.textContent = label(r); shown = to; return;
  }
  const o = { a: shown[0], b: shown[1] ?? 0 };
  gsap.to(o, { a: to[0], b: to[1] ?? 0, duration: .55, ease: 'power3.out', overwrite: true,
    onUpdate: () => { big.textContent = label(to.length === 1 ? [o.a] : [o.a, o.b]); },
    onComplete: () => { big.textContent = label(r); } });
  shown = to;
}
document.querySelectorAll('input[name="tur"], #urgent').forEach(i => i.addEventListener('change', renderCalc));
shown = (range(current().key, false) || null);
renderCalc();

/* vaziyat yordamchisi */
(function(){
  const finder = document.getElementById('finder'); if (!finder) return;
  const fout = document.getElementById('fout'), btns = [...finder.querySelectorAll('.fbtn')];
  const clear = () => { btns.forEach(x => x.setAttribute('aria-pressed', 'false')); fout.hidden = true; fout.textContent = ''; };
  btns.forEach(b => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true'){ clear(); return; }
    btns.forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    const radio = document.getElementById('t-' + b.dataset.doc);
    if (radio && !radio.checked){ radio.checked = true; renderCalc(); }
    fout.innerHTML = document.getElementById(b.dataset.fo).innerHTML;
    fout.hidden = false;
    if (hasGsap && !reduceMq.matches) gsap.from(fout.children, { y: 12, opacity: 0, duration: .45, stagger: .06, ease: 'power3.out', clearProps: 'all' });
  }));
  document.querySelectorAll('input[name="tur"]').forEach(i => i.addEventListener('change', () => {
    const p = btns.find(x => x.getAttribute('aria-pressed') === 'true');
    if (p && p.dataset.doc !== i.value) clear();
  }));
})();

/* til almashtirganda bo'lim (#) saqlansin */
document.querySelectorAll('.lang a').forEach(a => a.addEventListener('click', () => { if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash; }));

/* savol-javob */
document.querySelectorAll('.q button').forEach(btn => {
  btn.addEventListener('click', () => {
    const q = btn.closest('.q');
    const open = q.dataset.open === 'true';
    q.dataset.open = String(!open);
    btn.setAttribute('aria-expanded', String(!open));
    if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 420);
  });
});
document.querySelector('.q').dataset.open = 'true';
document.querySelector('.q button').setAttribute('aria-expanded', 'true');

/* ====== GSAP effektlar ====== */
if (hasGsap){
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add({ ok: '(prefers-reduced-motion: no-preference)', fine: '(prefers-reduced-motion: no-preference) and (pointer: fine)' }, (ctx) => {
        const cleanups = [];
    /* o'qish chizig'i */
    gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

    /* hero ketma-ketligi */
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero h1 .w > span', { yPercent: 115, duration: 1.05, stagger: .08, ease: 'power4.out' })
      .from('.hero .lead', { y: 20, opacity: 0, duration: .7 }, '-=.55')
      .from('.hero .cta > *', { y: 16, opacity: 0, stagger: .1, duration: .6 }, '-=.45')
      .from('#paper', { y: 70, rotation: -8, opacity: 0, duration: 1.1, ease: 'power4.out' }, .25)
      .from('#paper .ln', { scaleX: 0, transformOrigin: '0 50%', stagger: .07, duration: .55 }, '-=.6')
      .from('.stamp', { scale: 2.4, rotation: -28, opacity: 0, duration: .5, ease: 'back.out(2.2)' }, '-=.1')
      .from('.stat', { y: 22, opacity: 0, stagger: .1, duration: .6 }, '-=.6')
      .from('.fchip', { y: 30, opacity: 0, scale: .8, stagger: .15, duration: .8, ease: 'back.out(2)' }, 1.4);

    /* raqamlar sanaladi */
    document.querySelectorAll('[data-count]').forEach(el => {
      const end = +el.dataset.count, suf = el.dataset.suffix || '', o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: () => {
        el.textContent = fmt(0) + suf;
        gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', delay: .5,
          onUpdate: () => { el.textContent = fmt(o.v) + suf; },
          onComplete: () => { el.textContent = fmt(end) + suf; } });
      }});
    });

    /* sarlavhalar va bo'lim matni */
    gsap.utils.toArray('.art-h, .art-p, .calc, .rev, .src, .rule-note, .cbox').forEach(el => {
      gsap.from(el, { y: 34, opacity: .2, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    /* yopishuvchi xizmat kartalari */
    const cards = gsap.utils.toArray('.svc');
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      gsap.to(c, { scale: .93, ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top 88%', end: 'top 28%', scrub: true } });
    });

    /* qadamlar */
    gsap.fromTo('#fill', { scaleY: 0 }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '#steps', start: 'top 70%', end: 'bottom 75%', scrub: .4 } });
    gsap.utils.toArray('.steps li').forEach(li => {
      gsap.from(li, { x: -22, opacity: .25, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%', once: true } });
      ScrollTrigger.create({ trigger: li, start: 'top 62%', toggleClass: { targets: li, className: 'on' } });
    });

    /* savollar */
    ScrollTrigger.batch('.q', { start: 'top 92%', once: true,
      onEnter: els => gsap.from(els, { y: 26, opacity: .2, stagger: .08, duration: .7, ease: 'power3.out' }) });

    /* yakuniy chaqiriq */
    gsap.from('.contact h2 .w > span', { yPercent: 115, duration: 1, stagger: .1, ease: 'power4.out',
      scrollTrigger: { trigger: '.contact h2', start: 'top 85%', once: true } });
    gsap.from('.contact .cta, .contact .socials', { y: 20, opacity: .2, stagger: .12, duration: .7, ease: 'power3.out',
      scrollTrigger: { trigger: '.contact .cta', start: 'top 92%', once: true } });

    return () => { cleanups.forEach(f => f()); };
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
