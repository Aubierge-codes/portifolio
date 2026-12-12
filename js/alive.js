// The page reacts to you. One canvas holds a particle field (mouse parallax in depth, cursor repulsion,
// a little constellation around the pointer), wine ink that swirls behind the cursor and ripples on click.
// Buttons lean toward the pointer, and a small wine buddy follows the cursor around.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const cv = document.querySelector('.field'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dots = [], ink = [], rings = [], sparks = [];
  const m = { x: -9999, y: -9999, on: false };
  const par = { x: 0, y: 0 };
  let theme = {};
  const readTheme = () => {
    const dark = root.dataset.theme === 'dark';
    theme = { dot: dark ? '255,255,255' : '0,0,0', wine: dark ? '176,74,88' : '114,47,55', dark };
  };
  readTheme();
  new MutationObserver(() => { readTheme(); if (reduce) draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(170, (W * H) / (W < 700 ? 9000 : 7500)));
    dots = Array.from({ length: n }, () => {
      const z = Math.random() ** 1.6;                 // depth: most far away, a few close
      const d = { hx: Math.random() * W, hy: Math.random() * H, z, r: 0.7 + z * 2, ph: Math.random() * 6.3, vx: 0, vy: 0 };
      d.x = d.hx; d.y = d.hy; return d;
    });
  }

  // where a dot wants to be: its home, moved by scroll and by the mouse, more so the closer it is
  const home = (d, t) => {
    const k = 0.04 + d.z * 0.3;
    let y = d.hy - scrollY * k + Math.sin(t / 1400 + d.ph) * 4;
    y = ((y % H) + H) % H;
    return [d.hx + par.x * (4 + d.z * 34) + Math.cos(t / 1700 + d.ph) * 4, y + par.y * (4 + d.z * 26)];
  };

  function step(t) {
    // mouse parallax eases toward the pointer
    const tx = m.on ? (m.x / W - 0.5) * 2 : 0, ty = m.on ? (m.y / H - 0.5) * 2 : 0;
    par.x += (tx - par.x) * 0.05; par.y += (ty - par.y) * 0.05;
    root.style.setProperty('--mx', par.x.toFixed(3)); root.style.setProperty('--my', par.y.toFixed(3));
    for (const d of dots) {
      const [hx, hy] = home(d, t);
      if (Math.abs(hy - d.y) > H / 2) { d.y = hy; d.vy = 0; }   // wrapped round the screen
      d.vx += (hx - d.x) * 0.03; d.vy += (hy - d.y) * 0.03;
      const dx = d.x - m.x, dy = d.y - m.y, dist = Math.hypot(dx, dy), R = 120;
      if (dist < R && dist > 0.1) { const f = (1 - dist / R) * 2.2; d.vx += (dx / dist) * f; d.vy += (dy / dist) * f; }
      d.vx *= 0.84; d.vy *= 0.84; d.x += d.vx; d.y += d.vy;
    }
    for (const p of ink) { p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy *= 0.94; p.vy -= 0.02; p.r += 0.8; p.life -= 0.013; }
    ink = ink.filter(p => p.life > 0);
    for (const r of rings) { r.r += 3 + r.life * 5; r.life -= 0.018; }
    rings = rings.filter(r => r.life > 0);
    for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.vx *= 0.92; s.vy = s.vy * 0.92 + 0.08; s.life -= 0.025; }
    sparks = sparks.filter(s => s.life > 0);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (reduce) for (const d of dots) { d.x = d.hx; d.y = d.hy; }
    // ink: soft wine smoke that drifts and spreads
    for (const p of ink) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(${theme.wine},${(p.life * (theme.dark ? 0.22 : 0.14)).toFixed(3)})`);
      g.addColorStop(1, `rgba(${theme.wine},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    // constellation: threads from the pointer to the dots it is pushing
    ctx.lineWidth = 1;
    for (const d of dots) {
      const dist = Math.hypot(d.x - m.x, d.y - m.y);
      if (dist < 170) {
        ctx.strokeStyle = `rgba(${theme.wine},${((1 - dist / 170) * 0.45).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    }
    for (const d of dots) {
      const near = Math.hypot(d.x - m.x, d.y - m.y) < 170;
      ctx.fillStyle = near ? `rgba(${theme.wine},.9)` : `rgba(${theme.dot},${(0.12 + d.z * 0.3).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (near ? 1.4 : 1), 0, 6.283); ctx.fill();
    }
    for (const r of rings) {
      ctx.strokeStyle = `rgba(${theme.wine},${(r.life * 0.7).toFixed(3)})`; ctx.lineWidth = 2 * r.life + 0.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke();
    }
    for (const s of sparks) {
      ctx.fillStyle = `rgba(${theme.wine},${s.life.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * s.life + 0.4, 0, 6.283); ctx.fill();
    }
  }

  let running = true;
  const loop = t => { if (!running) return; step(t); draw(); requestAnimationFrame(loop); };
  size();
  if (reduce) { draw(); addEventListener('resize', () => { size(); draw(); }); }
  else {
    requestAnimationFrame(loop);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(loop); });

    let lx = 0, ly = 0;
    addEventListener('pointermove', e => {
      const dx = e.clientX - lx, dy = e.clientY - ly, sp = Math.hypot(dx, dy);
      if (m.on && sp > 2 && ink.length < 90) ink.push({ x: e.clientX, y: e.clientY, vx: dx * 0.2, vy: dy * 0.2, r: 8 + Math.min(sp, 40) * 0.7, life: 1 });
      m.x = lx = e.clientX; m.y = ly = e.clientY; m.on = true;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { m.on = false; m.x = m.y = -9999; });
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { m.on = false; m.x = m.y = -9999; } });
    // a click sends a ripple through the field
    addEventListener('pointerdown', e => {
      const x = e.clientX, y = e.clientY;
      rings.push({ x, y, r: 4, life: 1 }, { x, y, r: 0, life: 0.7 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + Math.random() * 0.4, v = 3 + Math.random() * 4; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 }); }
      for (const d of dots) {
        const dx = d.x - x, dy = d.y - y, dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 0.1) { const f = (1 - dist / 260) * 16; d.vx += (dx / dist) * f; d.vy += (dy / dist) * f; }
      }
    }, { passive: true });
  }

  if (!fine || reduce) return;

  // ---------- magnetic controls ----------
  const MAG = '.btn, .more, .road-end, .road-filter button, .toggle, .nav a, .mark, .scroll-cue, .st-close';
  let held = null;
  const release = () => { if (held) { held.classList.remove('pull'); held.style.translate = ''; held = null; } };
  addEventListener('pointermove', e => {
    const el = e.target.closest?.(MAG);
    if (el !== held) release();
    if (!el) return;
    held = el; el.classList.add('magnet', 'pull');
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.3, dy = (e.clientY - (r.top + r.height / 2)) * 0.4;
    el.style.translate = `${Math.max(-10, Math.min(10, dx)).toFixed(1)}px ${Math.max(-8, Math.min(8, dy)).toFixed(1)}px`;
  }, { passive: true });
  document.addEventListener('pointerleave', release);
  document.querySelectorAll(MAG).forEach(el => el.classList.add('magnet'));

  // ---------- the buddy: trails the cursor, watches it, blinks, hops when you click near it ----------
  const buddy = document.querySelector('.buddy'), body = buddy.querySelector('.b-body'), pupils = buddy.querySelector('.b-pupils');
  let bx = innerWidth / 2, by = innerHeight / 2, bvx = 0, bvy = 0, face = 1, still = 0, last = performance.now();
  addEventListener('pointermove', () => buddy.classList.add('on'), { passive: true });
  document.addEventListener('pointerleave', () => buddy.classList.remove('on'));
  addEventListener('pointerdown', e => {
    if (Math.hypot(e.clientX - bx, e.clientY - by) < 70) {
      buddy.classList.remove('hop'); void buddy.offsetWidth; buddy.classList.add('hop', 'wow');
      bvx += (bx - e.clientX) * 0.6 + face * -6; bvy -= 4;           // startled, it leaps away
      setTimeout(() => buddy.classList.remove('hop', 'wow'), 600);
    }
  });
  (function blink() { buddy.classList.add('blink'); setTimeout(() => buddy.classList.remove('blink'), 140); setTimeout(blink, 2200 + Math.random() * 3200); })();
  (function walk(now) {
    const dt = Math.min(2, (now - last) / 16.7); last = now;
    if (m.on) {
      const tx = m.x - face * 38, ty = m.y + 26;                       // keeps a step behind the cursor
      bvx += (tx - bx) * 0.012 * dt; bvy += (ty - by) * 0.012 * dt;
    }
    bvx *= 0.86; bvy *= 0.86; bx += bvx * dt; by += bvy * dt;
    const sp = Math.hypot(bvx, bvy);
    if (Math.abs(m.x - bx) > 24) face = m.x > bx ? 1 : -1;
    still = sp < 0.3 ? still + dt : 0;
    const squash = Math.min(sp / 30, 0.18), wobble = sp > 0.6 ? Math.sin(now / 70) * Math.min(sp, 8) : 0;
    buddy.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) scaleX(${face})`;
    if (!buddy.classList.contains('hop')) body.style.transform = `rotate(${(wobble * face).toFixed(1)}deg) scale(${(1 + squash).toFixed(3)}, ${(1 - squash).toFixed(3)})`;
    const ex = m.x - bx, ey = m.y - by, el = Math.hypot(ex, ey) || 1;
    pupils.setAttribute('transform', `translate(${((ex / el) * 1.4 * face).toFixed(2)} ${((ey / el) * 1.4).toFixed(2)})`);
    requestAnimationFrame(walk);
  })(last);
})();
