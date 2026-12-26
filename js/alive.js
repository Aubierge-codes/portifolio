// The page reacts to you. One canvas holds a particle field (mouse parallax in depth, cursor repulsion,
// a little constellation around the pointer), wine ink that swirls behind the cursor and ripples on click.
// A small wine buddy follows the cursor around.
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
    const n = Math.round(Math.min(80, (W * H) / (W < 700 ? 18000 : 15000)));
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
    // only a few, short and faint, so the background stays calm
    dots.map(d => [d, Math.hypot(d.x - m.x, d.y - m.y)]).filter(([, dist]) => dist < 120)
      .sort((a, b) => a[1] - b[1]).slice(0, 5).forEach(([d, dist]) => {
        ctx.strokeStyle = `rgba(${theme.wine},${((1 - dist / 120) * 0.22).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      });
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

  // ---------- the buddy: trails the cursor, watches it, blinks, hops when you click near it ----------
  const buddy = document.querySelector('.buddy'), body = buddy.querySelector('.b-body'), pupils = buddy.querySelector('.b-pupils');
  let bx = innerWidth / 2, by = innerHeight / 2, bvx = 0, bvy = 0, face = 1, still = 0, last = performance.now();
  addEventListener('pointermove', () => buddy.classList.add('on'), { passive: true });
  document.addEventListener('pointerleave', () => buddy.classList.remove('on'));
  addEventListener('pointerdown', e => {
    const near = Math.hypot(e.clientX - bx, e.clientY - by);
    if (near < 22) { guideNext(); return; }                         // a tap right on it: it leads the way
    if (near < 70) {
      buddy.classList.remove('hop'); void buddy.offsetWidth; buddy.classList.add('hop', 'wow');
      bvx += (bx - e.clientX) * 0.6 + face * -6; bvy -= 4;           // startled, it leaps away
      setTimeout(() => buddy.classList.remove('hop', 'wow'), 600);
    }
  });
  // ---------- guide: a colour for every place, a tip for every section, and it leads the way when tapped ----------
  const bubble = document.createElement('div');
  bubble.className = 'b-bubble'; bubble.setAttribute('role', 'status'); bubble.setAttribute('aria-live', 'polite');
  document.body.append(bubble);
  let hideT = 0, lastSay = '', lastAt = 0;
  function say(text, ms = 3600, urgent = false) {
    if (!text || text === lastSay && bubble.classList.contains('show')) return false;
    const now = Date.now();
    if (!urgent && now - lastAt < 3500) return false;                     // never chatter: at least a few seconds between bubbles
    lastAt = now;
    lastSay = text; bubble.textContent = text;
    bubble.style.transform = `translate(${Math.max(8, Math.min(bx + 22, innerWidth - bubble.offsetWidth - 12)).toFixed(1)}px, ${Math.max(8, by - 54 - bubble.offsetHeight + 30).toFixed(1)}px)`;
    bubble.classList.add('show'); clearTimeout(hideT);
    hideT = setTimeout(() => bubble.classList.remove('show'), ms);
    return true;
  }
  window.buddySay = say;
  const tint = c => buddy.style.setProperty('--buddy', c);
  const PLACES = [
    { el: document.querySelector('.hero'), c: '#722f37', tip: 'Muraho! I’m your guide. Hover anything and I’ll explain it.' },
    { el: document.getElementById('work'), c: '#8a3a44', tip: 'This road runs oldest to newest. Hover a stop and I’ll tell you its name.' },
    { el: document.getElementById('about'), c: '#5b2430', tip: 'Here’s who she is, and the awards she has won.' },
    { el: document.getElementById('stage'), c: '#111111', tip: 'On stage: pitches and live demos, like Rwanda Mining Week.' },
    { el: document.querySelector('.beliefs'), c: '#722f37', tip: 'What she believes in. Number five is my favourite.' },
    { el: document.querySelectorAll('.tools')[1], c: '#3d151b', tip: 'Her toolbox. Hover a tool to see its colours.' },
    { el: document.getElementById('contact'), c: '#a8323f', tip: 'Say muraho! Tap the email button and it’s yours.' },
  ].filter(p => p.el);
  let here = -1;
  function guideNext() {
    const next = PLACES[Math.min(PLACES.length - 1, here + 1)] || PLACES[0];
    buddy.classList.remove('hop'); void buddy.offsetWidth; buddy.classList.add('hop');
    setTimeout(() => buddy.classList.remove('hop'), 600);
    say(here >= PLACES.length - 1 ? 'That’s the whole tour. Thanks for visiting!' : 'Follow me!', 1600, true);
    if (here < PLACES.length - 1) next.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // which section are we in? the one under the middle of the screen
  addEventListener('scroll', () => {
    const mid = innerHeight * 0.45;
    const i = PLACES.findIndex(p => { const r = p.el.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (i !== -1 && i !== here) { here = i; tint(PLACES[i].c); if (m.on && !PLACES[i].told && say(PLACES[i].tip)) PLACES[i].told = true; }
  }, { passive: true });
  // whatever you hover, it explains; on the road it also wears each project's colour
  const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const short = (t, n = 110) => t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t;
  const NAV = { '#work': 'Jump to the road: all her projects, oldest first.', '#about': 'Who she is, and the awards she has won.', '#stage': 'Where she pitches and demos her work.', '#contact': 'How to reach her.', '#top': 'Back to the top.' };
  const RULES = [
    ['.mark', () => 'Her logo. Click it to go back to the top.'],
    ['[data-search]', () => 'Search: jump to any project or section. Shortcut: Ctrl K.'],
    ['#theme', () => 'Switch between light and dark.'],
    ['nav a[href^="#"]', el => NAV[el.getAttribute('href')]],
    ['.road-filter button, .road-filter [data-filter]', el => /every/i.test(txt(el)) ? 'Show every stop on the road.' : `Show only her ${txt(el)} projects.`],
    ['.sign', el => `A chapter sign: ${txt(el).toLowerCase()}.`],
    ['.projects .links a', el => /live/i.test(txt(el)) ? 'Open the live site.' : /code|frontend|backend/i.test(txt(el)) ? `See the ${txt(el).replace(/\s*↗/, '')} on GitHub.` : `Open ${txt(el)}.`],
    ['.projects [data-detail]', el => `Read the full story of ${txt(el.closest('li').querySelector('.name'))}.`],
    ['.projects .tech', el => `${txt(el)}: one of the tools behind this project.`],
    ['.projects .when', () => 'When she built it.'],
    ['.projects > li', li => { const n = txt(li.querySelector('.name')), w = txt(li.querySelector('.when')), d = txt(li.querySelector('.desc')); return `${n}${w ? ` (${w})` : ''}: ${short(d)}`; }],
    ['.side-builds a', el => `${txt(el.querySelector('b'))}: ${txt(el.querySelector('span'))}. Click to see the code.`],
    ['.awards [data-detail], .stage [data-detail]', el => `Open the story of the project behind it.`],
    ['.awards li', li => `${txt(li.querySelector('span'))}: ${short(txt(li).replace(txt(li.querySelector('span')), '').replace(txt(li.querySelector('button')), ''))}`],
    ['.stage > li', li => `${txt(li.querySelector('.st-what'))}: ${short(txt(li.querySelector('.st-how')))}`],
    ['.beliefs li', li => `Belief ${[...li.parentElement.children].indexOf(li) + 1} of 6: “${txt(li)}”`],
    ['#toolbox .pill, .tools .pill.tech', el => `${txt(el)}: one of the tools she builds with.`],
    ['#stage .tools .pill', el => `A people skill: ${txt(el)}.`],
    ['a[href^="mailto:"]', () => 'Write her an email. It’s the fastest way to reach her.'],
    ['[data-copy]', () => 'Copy her email address.'],
    ['.social.gh', () => 'Her code on GitHub.'],
    ['.social.li', () => 'Her LinkedIn profile.'],
    ['.portrait', () => 'That’s Aubierge! A developer from Kigali.'],
    ['.tag .pill', el => txt(el) + '.'],
    ['h2, h3.sub', el => { const p = PLACES.find(p => p.el.contains(el)); return p ? p.tip : txt(el); }],
  ];
  let lastExplained = null, restT = 0; const told = new WeakSet();
  document.addEventListener('pointerover', e => {
    const t = e.target; if (!t.closest) return;
    // colour
    const li = t.closest('.projects > li');
    if (li) { const fill = li.querySelector('.ico svg rect[fill^="#"]'); tint(fill ? fill.getAttribute('fill') : '#722f37'); }
    const brand = t.closest('.tech')?.querySelector('svg')?.style.getPropertyValue('--brand');
    if (brand) tint(brand.trim());
    // explanation: the most specific thing under the pointer wins
    for (const [sel, fn] of RULES) {
      const el = t.closest(sel);
      if (el) {
        if (el === lastExplained) return;
        lastExplained = el; clearTimeout(restT);
        if (told.has(el)) return;                                     // each thing is explained only once
        restT = setTimeout(() => {                                    // only when the pointer rests on it for a moment
          if (lastExplained !== el) return;
          const msg = fn(el); if (msg && say(msg, Math.min(4800, 1600 + msg.length * 26))) told.add(el);
        }, 800);
        return;
      }
    }
  });
  document.addEventListener('pointerout', e => {
    if (lastExplained && !(e.relatedTarget && lastExplained.contains(e.relatedTarget))) { lastExplained = null; clearTimeout(restT); }
    if (e.target.closest && e.target.closest('.projects > li') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.projects > li'))) tint(PLACES[here]?.c || '#722f37');
  });
  // the search shortcut, once they've looked around
  // on landing it introduces itself, one line at a time
  const INTRO = [
    ['Hello! I’m your guide 👋', 2600],
    ['This is Aubierge’s portfolio: a developer from Kigali.', 3200],
    ['Hover anything and I’ll explain what it is.', 3200],
    ['Click me any time and I’ll take you to the next part.', 3400],
    ['Ready? Scroll down to start the road.', 3200],
  ];
  function intro() {
    if (PLACES[0]) PLACES[0].told = true;                           // the intro covers the top of the page
    buddy.classList.add('on');
    buddy.classList.remove('hop'); void buddy.offsetWidth; buddy.classList.add('hop', 'wow');
    setTimeout(() => buddy.classList.remove('hop', 'wow'), 600);
    let t = 0;
    INTRO.forEach(([line, ms]) => { setTimeout(() => { if (scrollY < innerHeight * 0.6 || line === INTRO[0][0]) say(line, ms, true); }, t); t += ms + 250; });
  }
  // start when the loading screen has gone
  if (document.body.classList.contains('loading')) {
    const mo = new MutationObserver(() => { if (!document.body.classList.contains('loading')) { mo.disconnect(); setTimeout(intro, 700); } });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  } else setTimeout(intro, 700);
  setTimeout(() => say('Tip: press Ctrl K to jump anywhere.', 3800), 45000);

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
    buddy.classList.toggle('dance', still > 70 && !buddy.classList.contains('hop'));   // left alone for a moment, it dances
    if (bubble.classList.contains('show')) bubble.style.transform = `translate(${Math.max(8, Math.min(bx + 22, innerWidth - bubble.offsetWidth - 12)).toFixed(1)}px, ${Math.max(8, by - 54 - bubble.offsetHeight + 30).toFixed(1)}px)`;
    const squash = Math.min(sp / 30, 0.18), wobble = sp > 0.6 ? Math.sin(now / 70) * Math.min(sp, 8) : 0;
    buddy.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) scaleX(${face})`;
    if (!buddy.classList.contains('hop') && !buddy.classList.contains('dance')) body.style.transform = `rotate(${(wobble * face).toFixed(1)}deg) scale(${(1 + squash).toFixed(3)}, ${(1 - squash).toFixed(3)})`;
    const ex = m.x - bx, ey = m.y - by, el = Math.hypot(ex, ey) || 1;
    pupils.setAttribute('transform', `translate(${((ex / el) * 1.4 * face).toFixed(2)} ${((ey / el) * 1.4).toFixed(2)})`);
    requestAnimationFrame(walk);
  })(last);
})();
