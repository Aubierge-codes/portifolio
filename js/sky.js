// A swallow that follows the flow of the cursor, and butterflies resting on the photo.
// Purely decorative: it never blocks a click. With motion turned off, the bird stays away and the butterflies sit still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sky = document.createElement('div');
  sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = `
    <div class="bird"><svg viewBox="0 -4 64 46">
      <path class="w-far" d="M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z"><animate attributeName="d" dur=".42s" begin="-.06s" repeatCount="indefinite" values="M30 20C31 10 37 3 47 -3C44 7 41 15 39 21Z;M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z;M30 21C33 30 38 36 45 41C43 33 41 27 39 22Z;M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z;M30 20C31 10 37 3 47 -3C44 7 41 15 39 21Z" keyTimes="0;.3;.5;.7;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"/></path>
      <path class="b-back" d="M14 22L2 16.5 12 22.6 3 30 16 25C24 28 40 28 48 25.5C53 24 56 22.5 58 21.3L63.5 21.6 58 19.6C56 16.2 51 15 46 16C36 17 22 19 14 22Z"/>
      <path class="b-belly" d="M22 25.6C30 27.6 41 27.6 48 25.5C53 24 56 22.6 58 21.4C53 22 46 23.4 38 23.6C31 23.8 26 24.6 22 25.6Z"/>
      <path class="b-throat" d="M52 21.8C54.5 21.6 56.5 21.3 58 21.3 56.5 23 54.5 24 52 24.6Z"/>
      <circle class="b-eye" cx="54.2" cy="18.9" r="1.15"/><circle cx="54.5" cy="18.6" r=".35" fill="#fff"/>
      <path class="w-near flap" d="M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z"><animate attributeName="d" dur=".42s" begin="0s" repeatCount="indefinite" values="M30 20C31 10 37 3 47 -3C44 7 41 15 39 21Z;M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z;M30 21C33 30 38 36 45 41C43 33 41 27 39 22Z;M30 20C38 15 47 13 57 13C49 18 43 21 39 22Z;M30 20C31 10 37 3 47 -3C44 7 41 15 39 21Z" keyTimes="0;.3;.5;.7;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"/></path>
      <path class="w-near glide" d="M30 20C38 17 48 16.5 58 18C49 21 43 22 38 22.6Z"/>
    </svg></div>`;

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

  let glide = 0, last = performance.now();
  (function frame(now) {
    const dt = Math.min(2.5, (now - last) / 16.7); last = now;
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
    const tilt = Math.max(-20, Math.min(20, b.vy * 6)) * b.face;
    bird.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) scaleX(${b.face}) rotate(${tilt.toFixed(1)}deg)`;
    requestAnimationFrame(frame);
  })(last);
})();
