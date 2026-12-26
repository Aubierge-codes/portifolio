// A little round bird that follows the flow of the cursor, and butterflies resting on the photo.
// Purely decorative: it never blocks a click. With motion turned off, the bird stays away and the butterflies sit still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sky = document.createElement('div');
  sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = `
    <div class="bird"><svg viewBox="0 0 60 50">
      <g class="pose-fly">
        <path class="sp" d="M9 37h-6M11 41h-7M8 45h-4"/>
        <path class="tail" d="M14 28C9 26 4 24 0 24C3 27 4 29 3 31C7 31 11 31 15 31Z"/>
        <ellipse class="body" cx="28" cy="27" rx="16" ry="13.5"/>
        <ellipse class="belly" cx="31" cy="32.5" rx="10" ry="6.8"/>
        <path class="leg" d="M23 39.5l-5 3.5M26.5 40.5l-4 4.5"/>
        <path class="beak" d="M42.6 22.4L49 24.4 42.4 26.6Z"/>
        <path class="eye" d="M35 21.2q2.1-2.3 4.2 0"/>
        <ellipse class="cheek" cx="39.5" cy="26.4" rx="2" ry="1.2"/>
        <path class="wing" transform="translate(-4 1)" d="M20 24C17 14 21 5 31 1C34 4 35 7 33 10C37 10 39 13 37 15C40 17 39 20 35 22C31 24 27 25 24 26Z"><animate attributeName="d" dur=".34s" repeatCount="indefinite" values="M20 24C17 14 21 5 31 1C34 4 35 7 33 10C37 10 39 13 37 15C40 17 39 20 35 22C31 24 27 25 24 26Z;M20 26C15 31 13 37 14 42C17 40 19 41 20 44C22 41 25 42 26 44C28 40 30 36 30 32C30 29 28 27 24 26Z;M20 24C17 14 21 5 31 1C34 4 35 7 33 10C37 10 39 13 37 15C40 17 39 20 35 22C31 24 27 25 24 26Z" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></path>
        <path class="wing2" transform="translate(-4 1)" d="M22 23C20 16 23 9 30 5C31 8 31 11 30 13C32 14 33 16 31 18C29 20 26 22 24 24Z"><animate attributeName="d" dur=".34s" repeatCount="indefinite" values="M22 23C20 16 23 9 30 5C31 8 31 11 30 13C32 14 33 16 31 18C29 20 26 22 24 24Z;M22 27C19 30 18 34 18 38C20 37 21 38 22 40C24 37 26 35 27 31C27 29 26 28 24 27Z;M22 23C20 16 23 9 30 5C31 8 31 11 30 13C32 14 33 16 31 18C29 20 26 22 24 24Z" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></path>
      </g>
      <g class="pose-land">
        <ellipse class="shadow" cx="29" cy="48.6" rx="12" ry="1.6"/>
        <path class="sp" d="M15 42l-4-3M14 46.5h-5"/>
        <path class="tail" d="M15 29C10 27 5 26 1 26C4 29 5 31 4 33C8 33 12 33 16 32Z"/>
        <path class="wing back" d="M25 21C19 15 18 8 22 2C24 4 25 6 25 9C27 8 29 10 28 13C30 15 30 18 29 22Z"/>
        <ellipse class="body" cx="29" cy="27" rx="15" ry="13"/>
        <ellipse class="belly" cx="32" cy="32.5" rx="9.5" ry="6.5"/>
        <path class="leg" d="M26 39.5l-2 7.5M33 39.5l1.4 7.5M20.6 47h6M31.6 47h6"/>
        <path class="beak" d="M42.8 22.6L49.2 24.6 42.6 26.8Z"/>
        <path class="eye" d="M35.4 21.4q2.1-2.3 4.2 0"/>
        <ellipse class="cheek" cx="39.8" cy="26.6" rx="2" ry="1.2"/>
        <path class="wing" d="M30 22C29 13 35 5 45 2C46 5 46 8 44 10C48 10 49 13 47 15C49 17 48 20 44 21C40 23 36 24 33 25Z"/>
      </g>
      <g class="pose-stand">
        <ellipse class="shadow" cx="30" cy="48.6" rx="11" ry="1.6"/>
        <path class="tail" d="M41 34C46 36 50 38 54 39C50 40 46 40 41 39Z"/>
        <ellipse class="body" cx="30" cy="25" rx="13.5" ry="15.5"/>
        <ellipse class="belly" cx="30" cy="31.5" rx="8.5" ry="8"/>
        <path class="wing" d="M18.4 25C14 28.5 13.6 34 15.4 39C16.4 37.4 17.2 37.4 18.2 39C19 36.6 20 36.6 21 37.6C21.4 33 21 28.6 18.4 25Z"/>
        <path class="wing" d="M41.6 25C46 28.5 46.4 34 44.6 39C43.6 37.4 42.8 37.4 41.8 39C41 36.6 40 36.6 39 37.6C38.6 33 39 28.6 41.6 25Z"/>
        <path class="leg" d="M26.6 40.4v7.4M33.4 40.4v7.4M24 47.8h5M31 47.8h5"/>
        <circle class="dot" cx="25.2" cy="20" r="1.5"/><circle class="dot" cx="34.8" cy="20" r="1.5"/>
        <ellipse class="cheek" cx="22.6" cy="24" rx="1.8" ry="1.1"/><ellipse class="cheek" cx="37.4" cy="24" rx="1.8" ry="1.1"/>
        <path class="beak" d="M27.4 23.2h5.2L30 25Z"/>
        <path class="mouth" d="M27.9 25.2h4.2L30 29Z"/>
      </g>
    </svg><span class="note n1">♪</span><span class="note n2">♫</span></div>`;

  // the butterflies rest on the edges of the photo, slowly opening and closing their wings
  const portrait = document.querySelector('.portrait');
  if (portrait) {
    const perch = document.createElement('div');
    perch.className = 'perch'; perch.setAttribute('aria-hidden', 'true');
    perch.innerHTML = [0, 1, 2].map(i => `<div class="fly fly-${i}"><svg viewBox="0 0 40 32">
      <g class="fw" style="animation-delay:${(-i * 1.3).toFixed(1)}s"><path class="fore" d="M20 13C14 3 5 0 2 4.5C-.5 9 5 15 19.5 16Z"/><path class="hind" d="M20 16.5C12 17 5.5 22 7.5 27C9.5 31.5 17 26.5 20 18.5Z"/><circle cx="6.5" cy="6.5" r="1.3"/><circle cx="9.8" cy="4.6" r=".9"/><circle cx="10.5" cy="24" r="1"/></g>
      <g class="fw r" style="animation-delay:${(-i * 1.3).toFixed(1)}s"><g transform="matrix(-1 0 0 1 40 0)"><path class="fore" d="M20 13C14 3 5 0 2 4.5C-.5 9 5 15 19.5 16Z"/><path class="hind" d="M20 16.5C12 17 5.5 22 7.5 27C9.5 31.5 17 26.5 20 18.5Z"/><circle cx="6.5" cy="6.5" r="1.3"/><circle cx="9.8" cy="4.6" r=".9"/><circle cx="10.5" cy="24" r="1"/></g></g>
      <ellipse class="f-body" cx="20" cy="17.5" rx="1.25" ry="7"/><circle class="f-body" cx="20" cy="9.6" r="1.5"/>
      <path class="f-ant" d="M19.4 8.8Q17.4 4 14.8 2.2M20.6 8.8Q22.6 4 25.2 2.2"/><circle class="f-body" cx="14.8" cy="2.2" r=".75"/><circle class="f-body" cx="25.2" cy="2.2" r=".75"/>
    </svg></div>`).join('');
    portrait.append(perch);
  }
  if (still) return;
  document.body.append(sky);

  const bird = sky.querySelector('.bird');
  let W = innerWidth, H = innerHeight;
  addEventListener('resize', () => { W = innerWidth; H = innerHeight; }, { passive: true });

  // the bird follows the cursor's flow: it trails a little behind it, and circles slowly when the cursor rests
  const fine = matchMedia('(pointer: fine)').matches;
  const m = { x: W * 0.7, y: H * 0.25, vx: 0, vy: 0, t: 0 };
  addEventListener('pointermove', e => {
    m.vx = m.vx * 0.7 + (e.clientX - m.x) * 0.3; m.vy = m.vy * 0.7 + (e.clientY - m.y) * 0.3;
    m.x = e.clientX; m.y = e.clientY; m.t = performance.now();
  }, { passive: true });
  // on phones there is no cursor, so it follows the last touch and otherwise drifts near the top
  if (!fine) addEventListener('touchstart', e => { const t = e.touches[0]; m.x = t.clientX; m.y = t.clientY; m.t = performance.now(); }, { passive: true });
  const b = { x: -60, y: H * 0.2, vx: 0, vy: 0, face: 1, tx: W * 0.5, ty: H * 0.3 };
  // it keeps flying freely: each new waypoint is picked somewhere around the cursor, so it drifts along with it
  const pick = () => {
    const a = Math.random() * 6.283, r = 120 + Math.random() * 180;
    b.tx = m.x + Math.cos(a) * r; b.ty = m.y - 40 + Math.sin(a) * r * 0.6;
  };

  // now and then it lands on a project logo or a section heading that is on screen, rests, and flies off again
  const perches = () => [...document.querySelectorAll('.projects li:not([hidden]) .ico, main h2')];
  const spotOf = el => {
    let r = el.getBoundingClientRect();
    if (el.tagName === 'H2') { const rg = document.createRange(); rg.selectNodeContents(el); const t = rg.getBoundingClientRect(); if (t.width) r = t; }
    return { x: r.left + Math.min(r.width * 0.5, 60), y: r.top - bird.offsetHeight * 0.45, r };
  };
  const onScreen = r => r.top > 50 && r.bottom < H - 20 && r.left > 0 && r.right < W && r.width > 0;
  let mode = 'fly', target = null, until = performance.now() + 3000 + Math.random() * 3000;
  const takeOff = now => { mode = 'fly'; target = null; until = now + 4000 + Math.random() * 4000; b.vy = -2.5; bird.classList.remove('perched', 'landing', 'touch', 'sing'); pick(); };
  // it lands when you stop scrolling, and sings while the page stays still
  let scrolledAt = 0, perchedAt = 0;
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });

  let glide = 0, last = performance.now();
  (function frame(now) {
    const dt = Math.min(2.5, (now - last) / 16.7); last = now;
    const calm = now - scrolledAt > 900;
    if (mode === 'fly' && now > until && calm) {
      const opts = perches().map(el => [el, spotOf(el)]).filter(([, s]) => onScreen(s.r))
        .sort((a, c) => Math.hypot(a[1].x - b.x, a[1].y - b.y) - Math.hypot(c[1].x - b.x, c[1].y - b.y)).slice(0, 4);
      if (opts.length) { target = opts[Math.floor(Math.random() * opts.length)][0]; mode = 'land'; }
      else until = now + 2000;
    }
    if (mode !== 'fly') {
      const sp = spotOf(target);
      if (!onScreen(sp.r) || (mode === 'perch' && Math.hypot(m.x - b.x, m.y - b.y) < 45 && now - m.t < 300)) takeOff(now);   // scrolled away, or the cursor came too close
      else if (mode === 'perch') {
        b.x = sp.x; b.y = sp.y; b.vx = b.vy = 0; b.face = 1;
        bird.classList.toggle('touch', now - perchedAt < 450);
        bird.classList.toggle('sing', calm && now - perchedAt > 700);
        if (calm) until = Math.max(until, Math.min(now + 1500, perchedAt + 14000));   // keep singing while the page is still, up to 14 s
        else if (now - scrolledAt < 100 && until > now + 2500) until = now + 2500;   // scrolling again: fly off soon
        if (now > until) takeOff(now);
      } else {
        const dx = sp.x - b.x, dy = sp.y - b.y, d = Math.hypot(dx, dy);
        if (d < 4) { mode = 'perch'; perchedAt = now; until = now + 6000 + Math.random() * 5000; bird.classList.add('perched', 'touch'); bird.classList.remove('glide', 'landing'); }
        else {
          bird.classList.toggle('landing', d < 70);                      // legs out, wings up for the last stretch
          const speed = Math.min(W < 600 ? 2.4 : 3.2, 0.6 + d * 0.04);      // slow down to land
          b.vx += (dx / d * speed - b.vx) * 0.08 * dt; b.vy += (dy / d * speed - b.vy) * 0.08 * dt;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (Math.abs(b.vx) > 0.2) b.face = b.vx > 0 ? 1 : -1;
        }
      }
      if (mode !== 'fly') {
        const tilt = mode === 'perch' ? 0 : Math.max(-10, Math.min(10, b.vy * 3)) * b.face;
        bird.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) scaleX(${b.face}) rotate(${tilt.toFixed(1)}deg)`;
        requestAnimationFrame(frame); return;
      }
    }
    if (Math.hypot(b.tx - b.x, b.ty - b.y) < 50 || Math.hypot(b.tx - m.x, b.ty - m.y) > 340) pick();
    let tx = b.tx, ty = b.ty;
    // never fly across the photo: go over it instead
    if (portrait) {
      const r = portrait.getBoundingClientRect();
      if (tx > r.left - 30 && tx < r.right + 30 && ty > r.top - 20 && ty < r.bottom + 20) ty = b.ty = r.top - 40;
    }
    tx = Math.max(20, Math.min(W - 20, tx)); ty = Math.max(20, Math.min(H - 20, ty));
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1, speed = W < 600 ? 2.2 : 3;
    b.vx += (dx / d * speed - b.vx) * 0.03 * dt; b.vy += (dy / d * speed - b.vy) * 0.03 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(now / 420) * 0.2;
    if (Math.abs(b.vx) > 0.35) b.face = b.vx > 0 ? 1 : -1;
    if (glide > 0) glide -= dt; else if (Math.random() < 0.005 && Math.abs(b.vy) < 0.9) glide = 50 + Math.random() * 50;
    bird.classList.toggle('glide', glide > 0);   // glides now and then when flying level
    const tilt = Math.max(-10, Math.min(10, b.vy * 3)) * b.face;
    bird.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) scaleX(${b.face}) rotate(${tilt.toFixed(1)}deg)`;
    requestAnimationFrame(frame);
  })(last);
})();
