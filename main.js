(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // Smooth scroll
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.09 });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // Split text into visual lines
  const splitLines = (el) => {
    const text = el.dataset.src ?? el.textContent.trim();
    el.dataset.src = text;
    el.innerHTML = text.split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    el.querySelectorAll('.w').forEach(w => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map((l, i) => `<span class="ln"><span style="--i:${i}">${l.join(' ')}</span></span>`).join('');
  };

  const texts = [...document.querySelectorAll('[data-reveal="text"]')];
  const run = () => texts.forEach(splitLines);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    run();
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

    // Re-split on width change (keeps revealed state)
    let w = innerWidth, t;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { if (innerWidth !== w) { w = innerWidth; run(); } }, 200);
    });
  });
})();
