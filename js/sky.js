// A simple bird that flies around the page, with a few butterflies fluttering after it.
// Purely decorative: it never blocks a click, and it stays still for people who turn motion off.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const sky = document.createElement('div');
  sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = `
    <div class="bird"><svg viewBox="0 0 60 40">
      <g class="w-back"><path d="M30 20C24 10 14 4 4 6c8 3 14 9 18 16z"/></g>
      <path class="b-body" d="M14 22c6-5 18-6 28-3l8-3-3 5c2 2 2 4 0 5-9 5-24 5-33-4z"/>
      <circle cx="44" cy="20.5" r="1.3" fill="#fff"/>
      <g class="w-front"><path d="M28 21C26 10 20 3 10 1c6 5 9 12 10 22z"/></g>
    </svg></div>
    ${[0, 1, 2].map(i => `<div class="fly fly-${i}"><svg viewBox="0 0 30 24">
      <g class="fw"><path d="M15 12C11 3 3 1 2 6c-1 5 6 7 13 6z"/><path d="M15 12c-6 1-11 4-9 8s7 1 9-8z" opacity=".75"/></g>
      <g class="fw r"><path d="M15 12c4-9 12-11 13-6 1 5-6 7-13 6z"/><path d="M15 12c6 1 11 4 9 8s-7 1-9-8z" opacity=".75"/></g>
      <path d="M15 7v11" stroke="#3d151b" stroke-width="1.6" stroke-linecap="round"/>
    </svg></div>`).join('')}`;
  document.body.append(sky);

  const bird = sky.querySelector('.bird'), flies = [...sky.querySelectorAll('.fly')];
  let W = innerWidth, H = innerHeight;
  addEventListener('resize', () => { W = innerWidth; H = innerHeight; }, { passive: true });

  // the bird wanders between random points, steering smoothly and gliding now and then
  const b = { x: -60, y: H * 0.3, vx: 2, vy: 0, tx: W * 0.5, ty: H * 0.25, face: 1 };
  const pick = () => { b.tx = 40 + Math.random() * (W - 80); b.ty = 50 + Math.random() * (H * 0.75); };
  let glide = 0;
  const bf = flies.map((el, i) => ({ el, x: b.x - 40 - i * 30, y: b.y + 20, ph: Math.random() * 6.28, r: 34 + i * 16, sp: 0.9 + i * 0.25 }));

  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(2.5, (now - last) / 16.7); last = now;
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
    if (d < 40) pick();
    const speed = W < 600 ? 1.6 : 2.3;
    b.vx += (dx / (d || 1) * speed - b.vx) * 0.02 * dt;
    b.vy += (dy / (d || 1) * speed - b.vy) * 0.02 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(now / 420) * 0.25;
    if (Math.abs(b.vx) > 0.2) b.face = b.vx > 0 ? 1 : -1;
    // glide for a moment when flying level, flap otherwise
    if (glide > 0) glide -= dt; else if (Math.random() < 0.004 && Math.abs(b.vy) < 0.8) glide = 70 + Math.random() * 60;
    bird.classList.toggle('glide', glide > 0);
    const tilt = Math.max(-18, Math.min(18, b.vy * 7)) * b.face;
    bird.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) scaleX(${b.face}) rotate(${tilt.toFixed(1)}deg)`;

    // butterflies loop around a point just behind the bird, each on its own wobbly path
    bf.forEach((f, i) => {
      f.ph += 0.035 * f.sp * dt;
      const ax = b.x - b.face * (50 + i * 22) + Math.cos(f.ph) * f.r, ay = b.y + 26 + Math.sin(f.ph * 1.7) * f.r * 0.6;
      f.x += (ax - f.x) * 0.03 * dt; f.y += (ay - f.y) * 0.03 * dt + Math.sin(now / (160 + i * 40)) * 0.5;
      f.el.style.transform = `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) rotate(${(Math.sin(f.ph * 2) * 16).toFixed(1)}deg)`;
    });
    requestAnimationFrame(frame);
  })(last);
})();
