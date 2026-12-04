// Motion layer: reveal, counters, cursor, spotlight, tilt, magnetic buttons, progress, menu.
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');
  requestAnimationFrame(() => setTimeout(() => root.classList.add('loaded'), 60));

  // Header state + scroll progress
  const top = d.querySelector('.top'), bar = d.querySelector('.progress');
  const onScroll = () => {
    top && top.classList.toggle('scrolled', scrollY > 30);
    if (bar) { const h = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const btn = d.querySelector('.menu-btn'), nav = d.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  }

  // Count-up
  const count = el => {
    const to = +el.dataset.to; if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); };
    el.textContent = 0; requestAnimationFrame(step);
  };

  // Reveal on scroll
  const items = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); e.target.querySelectorAll('.count').forEach(count); io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));

  if (reduce || !fine) return;

  // Custom cursor + ambient glow
  const cur = d.querySelector('.cursor'), dot = d.querySelector('.cursor-dot'), glow = d.querySelector('.glow');
  let mx = -999, my = -999, cx = mx, cy = my, gx = mx, gy = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot && (dot.style.transform = `translate3d(${mx}px,${my}px,0)`); }, { passive: true });
  const loop = () => {
    cx += (mx - cx) * .18; cy += (my - cy) * .18; gx += (mx - gx) * .06; gy += (my - gy) * .06;
    cur && (cur.style.transform = `translate3d(${cx}px,${cy}px,0)`);
    glow && (glow.style.transform = `translate3d(${gx}px,${gy}px,0)`);
    requestAnimationFrame(loop);
  };
  loop();
  d.querySelectorAll('a,button,.spot').forEach(el => {
    el.addEventListener('mouseenter', () => cur && cur.classList.add('hover'));
    el.addEventListener('mouseleave', () => cur && cur.classList.remove('hover'));
  });

  // Spotlight follow on cards
  d.querySelectorAll('.spot').forEach(el => el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true }));

  // 3D tilt
  d.querySelectorAll('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    }, { passive: true });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // Magnetic buttons
  d.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    }, { passive: true });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();
