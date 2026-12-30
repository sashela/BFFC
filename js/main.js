(() => {
  // live time in Putāruru, placed on the 24-hour strip
  const now = document.querySelector('[data-now]'), label = document.querySelector('[data-now-label]');
  const fmt = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', hour: 'numeric', minute: '2-digit', hour12: true });
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Pacific/Auckland', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  document.querySelectorAll('.day__bars i').forEach((b, i) => b.style.setProperty('--i', i));
  const tick = () => {
    const [h, m] = parts.format(new Date()).split(':').map(Number);
    const pct = (h + m / 60) / 24 * 100;
    now.style.left = pct + '%';
    label.style.transform = `translateX(${pct < 18 ? -8 : pct > 82 ? -92 : -50}%)`; // keep the tag inside the strip
    label.textContent = 'Now ' + fmt.format(new Date()).replace(' ', '').toLowerCase() + ', open';
  };
  tick(); setInterval(tick, 30000);


  // big screens: scale the hero evenly from its 1440 x 870 layout, led by height (16:9 and 16:10 alike)
  const fit = () => document.documentElement.style.setProperty('--hz', Math.max(1, Math.min(innerWidth / 1300, innerHeight / 870)).toFixed(4));
  fit(); addEventListener('resize', fit);

  // limited-time offers take themselves down once their data-until time has passed
  document.querySelectorAll('[data-until]').forEach(el => { if (Date.now() >= Date.parse(el.dataset.until)) el.remove(); });

  // memberships carousel (phones and tablets): opens on the offer, or Weekly when there is none, arrows loop round, turns on its own until touched
  const track = document.querySelector('[data-carousel]');
  if (track) {
    const mq = matchMedia('(max-width: 860px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
    const dotsBox = document.querySelector('.plans__dots');
    const cards = () => [...track.children].sort((a, b) => a.offsetLeft - b.offsetLeft);
    let cur = 0, auto = null, touched = false;
    const name = c => c.querySelector('.plan__name').textContent.trim();
    const paint = () => {
      cards().forEach((c, i) => c.classList.toggle('is-current', i === cur));
      [...dotsBox.children].forEach((d, i) => d.setAttribute('aria-current', i === cur));
    };
    const go = (i, smooth = true) => {
      const list = cards(); cur = (i + list.length) % list.length;
      const c = list[cur];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: smooth && !still.matches ? 'smooth' : 'auto' });
      paint();
    };
    const stop = () => { touched = true; clearInterval(auto); auto = null; };
    const build = () => {
      dotsBox.innerHTML = '';
      cards().forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'plans__dot'; b.textContent = name(c);
        b.addEventListener('click', () => { stop(); go(i); });
        dotsBox.append(b);
      });
    };
    document.querySelectorAll('.plans__arrow').forEach(a => a.addEventListener('click', () => { stop(); go(cur + Number(a.dataset.dir)); }));
    let t;
    track.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const mid = track.scrollLeft + track.clientWidth / 2, list = cards();
        let best = 0; list.forEach((c, i) => { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(list[best].offsetLeft + list[best].offsetWidth / 2 - mid)) best = i; });
        if (best !== cur) { cur = best; paint(); }
      }, 80);
    }, { passive: true });
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(e => track.addEventListener(e, stop, { passive: true }));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
    // turn only while the section is on screen, and never once the visitor has touched it
    const seen = new IntersectionObserver(([en]) => {
      clearInterval(auto); auto = null;
      if (!en.isIntersecting || !mq.matches || touched) return;
      go(0, false); // every arrival starts on the first card
      if (!still.matches) auto = setInterval(() => go(cur + 1), 5000);
    }, { threshold: .5 });
    const setup = () => {
      cards().forEach(c => c.classList.remove('is-current'));
      if (!mq.matches) { clearInterval(auto); auto = null; return; }
      build(); go(0, false);
    };
    mq.addEventListener('change', setup);
    setup(); seen.observe(track);
  }

  document.querySelectorAll('[data-year]').forEach(y => y.textContent = new Date().getFullYear());

  // FAQ: each question opens and closes its own answer
  document.querySelectorAll('.faq__q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq__item'), open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
  }));

  // 3D gym: fetched only when the visitor scrolls near it, so the first screen stays fast
  const gym = document.querySelector('[data-gym]');
  if (gym) {
    const near = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      near.disconnect(); gym.src = gym.dataset.gym;
    }, { rootMargin: '80px 0px' });
    near.observe(gym);
  }

  // rolling headline
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = [...document.querySelectorAll('[data-roll] .roll__w')];
  let i = words.length - 1;
  words[i].classList.remove('is-on');
  i = 0; words[0].classList.add('is-on');
  const step = () => {
    const prev = words[i];
    prev.classList.remove('is-on'); prev.classList.add('is-out');
    setTimeout(() => prev.classList.remove('is-out'), 600);
    i = (i + 1) % words.length;
    words[i].classList.add('is-on');
    setTimeout(step, i === words.length - 1 ? 4200 : 1500);
  };
  setTimeout(step, 1700);
})();
