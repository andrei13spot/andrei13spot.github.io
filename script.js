// Andrei Nañola · portfolio interactions (no libraries)
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Greeting intro: home page, once per visit
  const loader = document.getElementById('loader');
  if (loader) {
    if (sessionStorage.getItem('greeted') || reduce) {
      loader.remove();
    } else {
      sessionStorage.setItem('greeted', '1');
      const words = ['Hello', 'Kumusta', 'Hola', 'Hello'];
      const el = loader.querySelector('p');
      let i = 0;
      const t = setInterval(() => {
        i++;
        if (i < words.length) { el.textContent = words[i]; }
        else { clearInterval(t); loader.classList.add('out'); setTimeout(() => loader.remove(), 1000); }
      }, 380);
    }
  }

  // Menu drawer
  const body = document.body;
  document.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    b.setAttribute('aria-expanded', open);
  }));
  document.querySelectorAll('.drawer a').forEach(a => a.addEventListener('click', () => body.classList.remove('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') body.classList.remove('menu-open'); });
  const onScroll = () => body.classList.toggle('scrolled', scrollY > innerHeight * 0.6);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Clocks
  const fmt = tz => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz });
  function clocks() {
    document.querySelectorAll('[data-clock="naples"]').forEach(e => { e.innerHTML = fmt('America/New_York') + '<br>Naples'; });
    document.querySelectorAll('[data-clock="manila"]').forEach(e => { e.textContent = fmt('Asia/Manila') + ' in Manila'; });
  }
  clocks(); setInterval(clocks, 30000);

  // Word by word reveal on scroll
  document.querySelectorAll('.reveal').forEach(s => {
    s.innerHTML = s.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const ws = [...s.querySelectorAll('.w')];
    const run = () => {
      const r = s.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      ws.forEach((w, k) => w.classList.toggle('on', reduce || k < p * ws.length + 1));
    };
    addEventListener('scroll', run, { passive: true }); run();
  });

  // Fade up on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.up').forEach(e => io.observe(e));

  // Count up numbers marked data-count
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), dur = 1400;
    if (reduce) { el.textContent = pre + end.toLocaleString('en-US', { minimumFractionDigits: dec }) + suf; return; }
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(e => cio.observe(e));

  // Hover peek card that follows the cursor
  const pk = document.getElementById('peek');
  if (pk && matchMedia('(hover: hover)').matches) {
    const pimg = pk.querySelector('img');
    document.querySelectorAll('.row[data-n], .sk[data-n], .sk[data-img]').forEach(r => {
      r.addEventListener('mouseenter', () => {
        if (r.dataset.img) {
          pimg.src = r.dataset.img; pk.classList.add('is-img');
        } else {
          pk.classList.remove('is-img');
          pk.style.background = r.dataset.c || '';
          pk.querySelector('b').textContent = r.dataset.n;
          pk.querySelector('span').textContent = r.dataset.s || '';
        }
        pk.classList.add('show');
      });
      r.addEventListener('mouseleave', () => pk.classList.remove('show'));
    });
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; pk.style.left = cx + 'px'; pk.style.top = cy + 'px'; requestAnimationFrame(loop); })();
  }

  // Magnetic round buttons
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.round, .magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }
})();

// AI Lab: show only the systems for the problem picked
(function () {
  const chips = document.querySelectorAll('.chip[data-f]');
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.f;
    chips.forEach(x => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
    document.querySelectorAll('.lab-card[data-tags]').forEach(card => {
      card.hidden = f !== 'all' && !card.dataset.tags.split(' ').includes(f);
      if (!card.hidden) card.classList.add('in');
    });
    document.querySelectorAll('.lab-group').forEach(g => { g.hidden = !g.querySelector('.lab-card:not([hidden])'); });
    const row = c.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: row.scrollLeft + c.getBoundingClientRect().left - row.getBoundingClientRect().left - row.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' });
  }));
})();
