// A simple bird that flies around the page, with a few butterflies fluttering after it.
// Purely decorative: it never blocks a click, and it stays still for people who turn motion off.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
    </svg></div>
    ${[0, 1, 2].map(i => `<div class="fly fly-${i}"><svg viewBox="0 0 40 32">
      <g class="fw" style="animation-duration:${(.14 + i * .035).toFixed(3)}s"><path class="fore" d="M20 13C14 3 5 0 2 4.5C-.5 9 5 15 19.5 16Z"/><path class="hind" d="M20 16.5C12 17 5.5 22 7.5 27C9.5 31.5 17 26.5 20 18.5Z"/><circle cx="6.5" cy="6.5" r="1.3"/><circle cx="9.8" cy="4.6" r=".9"/><circle cx="10.5" cy="24" r="1"/></g>
      <g class="fw r" style="animation-duration:${(.14 + i * .035).toFixed(3)}s"><g transform="matrix(-1 0 0 1 40 0)"><path class="fore" d="M20 13C14 3 5 0 2 4.5C-.5 9 5 15 19.5 16Z"/><path class="hind" d="M20 16.5C12 17 5.5 22 7.5 27C9.5 31.5 17 26.5 20 18.5Z"/><circle cx="6.5" cy="6.5" r="1.3"/><circle cx="9.8" cy="4.6" r=".9"/><circle cx="10.5" cy="24" r="1"/></g></g>
      <ellipse class="f-body" cx="20" cy="17.5" rx="1.25" ry="7"/><circle class="f-body" cx="20" cy="9.6" r="1.5"/>
      <path class="f-ant" d="M19.4 8.8Q17.4 4 14.8 2.2M20.6 8.8Q22.6 4 25.2 2.2"/><circle class="f-body" cx="14.8" cy="2.2" r=".75"/><circle class="f-body" cx="25.2" cy="2.2" r=".75"/>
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
