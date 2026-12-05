(() => {
  const fine = matchMedia('(pointer:fine)').matches;
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sel = '.svc,.stat,.chip-note,.q,.finder,.calc,.rev';
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest(sel);
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--sx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--sy', (e.clientY - r.top) + 'px');
  }, { passive: true });
  if (rm || !window.gsap) return;
  const hero = document.querySelector('.hero');

  if (hero && fine) {
    const mx = gsap.quickSetter(hero, '--mx', 'px'), my = gsap.quickSetter(hero, '--my', 'px');
    const pos = { x: innerWidth * .7, y: 300 }, tgt = { x: pos.x, y: pos.y };
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); tgt.x = e.clientX - r.left; tgt.y = e.clientY - r.top; }, { passive: true });
    gsap.ticker.add(() => { pos.x += (tgt.x - pos.x) * .08; pos.y += (tgt.y - pos.y) * .08; mx(pos.x); my(pos.y); });

    const pw = hero.querySelector('.paper-wrap');
    if (pw) {
      gsap.set(pw, { transformPerspective: 1100 });
      const rx = gsap.quickTo(pw, 'rotationX', { duration: .9, ease: 'power3.out' });
      const ry = gsap.quickTo(pw, 'rotationY', { duration: .9, ease: 'power3.out' });
      hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 18); rx(-((e.clientY - r.top) / r.height - .5) * 14); }, { passive: true });
      hero.addEventListener('pointerleave', () => { ry(0); rx(0); });
    }
  }

  if (fine) {
    document.querySelectorAll('.stat').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - .5) * 10, rotationX: -((e.clientY - r.top) / r.height - .5) * 10, transformPerspective: 700, duration: .4, overwrite: 'auto' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotationX: 0, rotationY: 0, duration: .6, ease: 'power3.out' }));
    });
    document.querySelectorAll('.btn').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), qy = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .22); qy((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  if (window.ScrollTrigger) {
    const tr = document.querySelector('.marquee-track');
    const an = tr && tr.getAnimations && tr.getAnimations()[0];
    if (an) {
      let boost = 1;
      ScrollTrigger.create({ onUpdate: (s) => { boost = Math.max(boost, 1 + Math.min(Math.abs(s.getVelocity()) / 220, 8)); } });
      gsap.ticker.add(() => { boost += (1 - boost) * .05; an.playbackRate += (boost - an.playbackRate) * .12; });
    }
    document.querySelectorAll('.art h2,.contact h2').forEach((h) => {
      gsap.fromTo(h, { clipPath: 'inset(-20% 100% -25% -2%)' }, { clipPath: 'inset(-20% -2% -25% -2%)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    const fig = document.querySelector('.hl-fig');
    if (fig) gsap.fromTo(fig, { yPercent: 8 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '#tartib', start: 'top bottom', end: 'bottom top', scrub: .6 } });
  }
})();
