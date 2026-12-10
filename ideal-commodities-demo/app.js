(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---------- loader ---------- */
  const t0 = performance.now();
  const hideLoader = () => setTimeout(() => $('#loader').classList.add('done'), Math.max(0, 900 - (performance.now() - t0)));
  window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 4000);

  /* ---------- nav ---------- */
  const nav = $('#nav'), links = $('#links'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.onclick = () => { burger.classList.toggle('on'); links.classList.toggle('open'); };
  $$('a', links).forEach(a => a.onclick = () => { burger.classList.remove('on'); links.classList.remove('open'); });
  $('#year').textContent = new Date().getFullYear();
  $('#yrs').dataset.count = new Date().getFullYear() - 2012;

  /* ---------- reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(count);
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
  function count(el) {
    const end = +el.dataset.count, dur = 1600, s = performance.now();
    const tick = n => {
      const p = Math.min(1, (n - s) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v; if (p < 1) requestAnimationFrame(tick);
    };
    still ? el.textContent = end : requestAnimationFrame(tick);
  }

  /* ---------- hero: 3D cover-flow ---------- */
  const slides = [
    { img: 'img/slideshow_2.jpg', t: 'Harvest', d: 'Ripe cherries, picked by hand.' },
    { img: 'img/EX2.jpg', t: 'Sun-drying', d: 'Natural coffee turned slowly on raised beds.' },
    { img: 'img/Replace3.jpg', t: 'Careful sorting', d: 'Every bean checked before it moves on.' },
    { img: 'img/F1.jpg', t: 'Colour sorting', d: 'Modern optical sorting removes defects.' },
    { img: 'img/Factory.jpg', t: 'Our facility', d: 'Bweyogerere, Kampala — where it all comes together.' },
    { img: 'img/Coffee-Beans-4.jpg', t: 'Packed with pride', d: 'Ideal-branded sacks, ready for export.' },
    { img: 'img/Replace4.jpg', t: 'Green coffee', d: 'Clean, uniform beans for roasters worldwide.' }
  ];
  const stage = $('#cfStage'), bg = $('#heroBg'), dots = $('#cfDots'), cap = $('.cf-cap');
  const items = slides.map((s, i) => {
    const el = document.createElement('div'); el.className = 'cf-item';
    el.innerHTML = `<img src="${s.img}" alt="${s.t}" draggable="false">`;
    el.onclick = () => { if (!moved) go(i); };
    stage.appendChild(el);
    const b = document.createElement('i'); b.style.backgroundImage = `url(${s.img})`; bg.appendChild(b);
    const d = document.createElement('button'); d.setAttribute('aria-label', 'Slide ' + (i + 1)); d.onclick = () => go(i); dots.appendChild(d);
    return el;
  });
  const bgs = $$('i', bg), dotEls = $$('button', dots);
  let cur = 0, timer, moved = false;
  function layout() {
    const n = slides.length, w = items[0].offsetWidth;
    items.forEach((el, i) => {
      let o = i - cur; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
      const a = Math.abs(o), side = Math.max(-1, Math.min(1, o));
      el.style.transform = `translate(-50%,-50%) translateX(${o * w * .56 + side * w * .12}px) translateZ(${-a * 170}px) rotateY(${-side * 42}deg)`;
      el.style.zIndex = 20 - a;
      el.style.opacity = a > 2 ? 0 : 1;
      el.style.pointerEvents = a > 2 ? 'none' : 'auto';
      el.style.filter = `brightness(${1 - Math.min(a, 2) * .28})`;
      el.classList.toggle('active', o === 0);
    });
    bgs.forEach((b, i) => b.classList.toggle('on', i === cur));
    dotEls.forEach((d, i) => d.classList.toggle('on', i === cur));
    cap.classList.add('swap');
    setTimeout(() => { $('#cfTitle').textContent = slides[cur].t; $('#cfText').textContent = slides[cur].d; cap.classList.remove('swap'); }, 220);
  }
  function go(i) { cur = (i + slides.length) % slides.length; layout(); restart(); }
  function restart() { clearTimeout(timer); if (!still) timer = setTimeout(() => go(cur + 1), 5200); }
  $('#cfPrev').onclick = () => go(cur - 1);
  $('#cfNext').onclick = () => go(cur + 1);
  addEventListener('keydown', e => { if (scrollY < innerHeight) { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); } });
  const cf = $('#cf'); let sx = null;
  cf.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; });
  addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { moved = true; go(cur + (dx < 0 ? 1 : -1)); setTimeout(() => moved = false, 50); } });
  cf.addEventListener('mouseenter', () => clearTimeout(timer));
  cf.addEventListener('mouseleave', restart);
  addEventListener('resize', layout);
  layout(); restart();

  /* ---------- 3D tilt on cards ---------- */
  if (fine && !still) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(1100px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
    $$('[data-tilt-scene]').forEach(sc => {
      const host = sc.parentElement;
      host.addEventListener('mousemove', e => {
        const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        sc.style.transform = `rotateX(${-y * 12}deg) rotateY(${x * 16}deg)`;
      });
      host.addEventListener('mouseleave', () => sc.style.transform = '');
    });
  }

  /* ---------- flip cards (tap on touch) ---------- */
  $$('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('open')));

  /* ---------- 3D ring ---------- */
  const ringImgs = [
    ['F2', 'The mill floor'], ['F3', 'Cleaning tower'], ['F4', 'Vibrating screens'], ['F5', 'Gravity separation'], ['F6', 'Processing line'],
    ['EX3', 'Sorting table'], ['EX6', 'Bagging line'], ['EX5', 'Warehouse'], ['EX4', 'Quality checks'], ['F1', 'Colour sorter']
  ];
  const ring = $('#ring'), scene = $('#ringScene');
  const panels = ringImgs.map(([f, t]) => {
    const p = document.createElement('div'); p.className = 'panel';
    p.innerHTML = `<img src="img/${f}.jpg" alt="${t}" draggable="false"><b>${t}</b>`;
    ring.appendChild(p); return p;
  });
  let rot = 0, vel = 0, drag = false, lx = 0, R = 400, inView = false;
  function ringLayout() {
    const n = panels.length, w = panels[0].offsetWidth;
    R = (w / 2) / Math.tan(Math.PI / n) + 26;
    panels.forEach((p, i) => p.style.transform = `rotateY(${i * 360 / n}deg) translateZ(${R}px)`);
  }
  function ringFrame() {
    requestAnimationFrame(ringFrame);
    if (!inView) return;
    if (!drag) { vel *= .94; rot += vel + (still ? 0 : .18); }
    const n = panels.length;
    ring.style.transform = `translateZ(${-R}px) rotateY(${rot}deg)`;
    panels.forEach((p, i) => {
      const c = Math.cos((i * 360 / n + rot) * Math.PI / 180); // 1 = facing us
      p.style.filter = `brightness(${.35 + .65 * (c + 1) / 2})`;
      p.lastChild.style.opacity = c > 0 ? 1 : 0;
    });
  }
  new IntersectionObserver(e => inView = e[0].isIntersecting).observe(scene);
  scene.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; vel = 0; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; rot += dx * .35; vel = dx * .35; });
  ['pointerup', 'pointercancel'].forEach(ev => scene.addEventListener(ev, () => drag = false));
  addEventListener('resize', ringLayout);
  ringLayout(); ringFrame();

  /* ---------- process steps ---------- */
  const steps = [
    ['Harvesting', 'slideshow_2', ['Selective picking: hand-picked, ripe cherries', 'Strip picking: all cherries from the branch']],
    ['Preliminary processing', 'Replace3', ['Dry (natural): sun-dried cherries', 'Wet (washed): pulped, fermented, washed', 'Honey (pulped natural): some mucilage left on the bean', 'Special processes']],
    ['Separation', 'F5', ['Water separation: ripe cherries sink', 'Mechanical sorting: by size and density']],
    ['Drying', 'EX2', ['Sun drying: traditional, for enhanced flavour', 'Mechanical drying: controlled heat and airflow']],
    ['Hulling', 'F6', ['Dry hulling: removes the dried fruit layer', 'Wet hulling: hulled while still wet']],
    ['Cleaning', 'F4', ['Air blowers remove dust and light debris', 'Vibrating screens eliminate lingering particles', 'Gravity tables separate beans by density']],
    ['Sorting', 'F1', ['Size sorting: larger beans, better flavour', 'Weight sorting: heavier beans, higher quality', 'Colour sorting: removes defective beans']],
    ['Polishing (optional)', 'F3', ['Removes silver skin', 'Improves appearance', 'May increase market value']],
    ['Grading', 'EX3', ['Size, weight and defects', 'Specialty grade: 80+ points', 'Moisture content checked']],
    ['Packaging', 'EX5', ['Burlap sacks or vacuum bags', 'Nitrogen-flushed for freshness', 'Stored in cool, dry places']]
  ];
  const ol = $('#steps'), pvImgs = $('#pvImgs'), info = $('.pv-info');
  steps.forEach(([t, img], i) => {
    const li = document.createElement('li');
    li.innerHTML = `<small>${String(i + 1).padStart(2, '0')}</small>${t}`;
    li.onmouseenter = li.onclick = () => showStep(i);
    ol.appendChild(li);
    const im = document.createElement('img'); im.src = `img/${img}.jpg`; im.alt = t; pvImgs.appendChild(im);
  });
  let stepNow = -1, stepTimer;
  function showStep(i, auto) {
    if (i === stepNow) return;
    stepNow = i;
    if (!auto) { clearInterval(stepTimer); stepTimer = null; }
    $$('li', ol).forEach((l, k) => l.classList.toggle('on', k === i));
    $$('img', pvImgs).forEach((m, k) => m.classList.toggle('on', k === i));
    info.classList.add('swap');
    setTimeout(() => {
      $('#pvNum').textContent = String(i + 1).padStart(2, '0');
      $('#pvTitle').textContent = steps[i][0];
      $('#pvList').innerHTML = steps[i][2].map(x => `<li>${x}</li>`).join('');
      info.classList.remove('swap');
    }, 200);
  }
  showStep(0);
  new IntersectionObserver(e => {
    if (e[0].isIntersecting && !stepTimer && !still && stepNow <= 0) stepTimer = setInterval(() => showStep((stepNow + 1) % steps.length, true), 3600);
    if (!e[0].isIntersecting) { clearInterval(stepTimer); stepTimer = null; }
  }).observe($('#process'));

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  const open = src => { lbImg.src = src; lb.classList.add('on'); };
  $('#openChart').onclick = () => open('img/Coffee-Processing-Flow-Chart-3-scaled.jpg');
  $('#openPhases').onclick = () => open('img/Project-Phases.png');
  lb.onclick = () => lb.classList.remove('on');
  addEventListener('keydown', e => e.key === 'Escape' && lb.classList.remove('on'));

  /* ---------- form (demo only) ---------- */
  $('#form').onsubmit = e => { e.preventDefault(); $('#note').textContent = 'Thank you! (Demo only — nothing was sent.)'; e.target.reset(); };

  /* ---------- gold dust ---------- */
  const cv = $('#dust'), cx = cv.getContext('2d');
  if (!still) {
    let W, H; const P = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, s: Math.random() * .00006 + .00002, a: Math.random() * .6 + .2 }));
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener('resize', size);
    (function loop() {
      cx.clearRect(0, 0, W, H);
      P.forEach(p => {
        p.y -= p.s * 16; p.x += Math.sin(p.y * 12) * .0003; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        cx.beginPath(); cx.arc(p.x * W, p.y * H, p.r, 0, 6.3); cx.fillStyle = `rgba(243,217,143,${p.a})`; cx.fill();
      });
      requestAnimationFrame(loop);
    })();
  }
})();
