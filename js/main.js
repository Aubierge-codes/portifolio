// Aubierge Umurerwa, portfolio behaviour: theme, loader, the road, reveal, toys and the comet cursor.
// Kigali clock (CAT, UTC+2)
const clock = document.getElementById('clock');
const tick = () => clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', minute: '2-digit' });
tick(); setInterval(tick, 15000);
document.getElementById('year').textContent = new Date().getFullYear();

// theme toggle, remembered
const root = document.documentElement, btn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; btn.textContent = t === 'dark' ? '◑ light' : '◐ dark'; };
const store = { get() { try { return localStorage.getItem('theme'); } catch { return null; } },
                set(t) { try { localStorage.setItem('theme', t); } catch {} } };
setTheme(store.get() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
btn.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t); store.set(t); });

// ---------- one font, many moods: the shuffle cycles Outfit weights ----------
const FONTS = [
  ['100', 'normal', 'outfit thin'],
  ['900', 'normal', 'outfit black'],
  ['200', 'normal', 'outfit extralight'],
  ['700', 'normal', 'outfit bold'],
  ['300', 'normal', 'outfit light'],
  ['800', 'normal', 'outfit extrabold'],
  ['500', 'normal', 'outfit medium'],
  ['900', 'normal', 'outfit black'],
  ['100', 'normal', 'outfit thin'],
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function shuffleFont(el, { steps = 10, speed = 70, onStep } = {}) {
  return new Promise(done => {
    if (reduce) return done();
    const keep = { w: el.style.fontWeight, s: el.style.fontStyle };
    let i = 0;
    el.classList.add('shuffling');
    const t = setInterval(() => {
      const [weight, style, name] = FONTS[(i + Math.floor(Math.random() * FONTS.length)) % FONTS.length];
      el.style.fontWeight = weight; el.style.fontStyle = style;
      onStep && onStep(i, name);
      if (++i >= steps) {
        clearInterval(t);
        el.style.fontWeight = keep.w; el.style.fontStyle = keep.s;
        el.classList.remove('shuffling');
        done();
      }
    }, speed);
  });
}

// always open on the intro
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

// ---------- loader ----------
(async () => {
  const loader = document.getElementById('loader');
  const word = loader.querySelector('.word'), bar = loader.querySelector('.bar i'),
        pct = loader.querySelector('.pct'), fname = loader.querySelector('.font-name');
  const finish = () => {
    word.innerHTML = 'Aubierge<em>.</em>'; fname.textContent = 'ready';
    bar.style.width = '100%'; pct.textContent = '100';
    setTimeout(() => { loader.classList.add('done'); document.body.classList.remove('loading'); flow(); }, 450);
    setTimeout(() => loader.remove(), 1600);
  };
  if (reduce) { document.body.classList.remove('loading'); loader.remove(); return; }
  // wait only for the weight the loader shows, never for long
  FONTS.forEach(([weight, style]) => document.fonts.load(`${style} ${weight} 22px "Outfit"`).catch(() => {}));  // for the headings later
  await Promise.race([document.fonts.load('600 60px "Outfit"', 'Aubierge').catch(() => {}), new Promise(r => setTimeout(r, 1200))]);
  // the bar just fills; the name stays exactly as it is
  bar.style.transition = 'width 1.1s cubic-bezier(.4,0,.2,1)';
  requestAnimationFrame(() => { bar.style.width = '100%'; });
  const t0 = performance.now();
  const count = () => {                                   // number follows the bar
    if (fname.textContent === 'ready') return;
    const p = Math.min(99, Math.round((performance.now() - t0) / 11));
    pct.textContent = String(p).padStart(2, '0');
    if (p < 99) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  await new Promise(r => setTimeout(r, 1150));
  finish();
})();

// ---------- reveal once ----------
const flowEls = [...document.querySelectorAll('[data-flow]')];
if (!reduce) flowEls.forEach(el => el.classList.add('pre'));
const heads = [...document.querySelectorAll('main h2')].map(h => ({ h, seen: false }));

// ---------- the road ----------
const road = document.querySelector('.road');
const rsvg = road.querySelector('.road-svg');
const cards = [...road.querySelectorAll('.projects > li')];
const car = rsvg.querySelector('.car');
const NS = 'http://www.w3.org/2000/svg';
let progress, roadLen = 0, samples = [], stops = [];
road.classList.add('js');

function layoutRoad() {
  const W = road.clientWidth, wide = W >= 700;
  const rw = parseFloat(getComputedStyle(road).getPropertyValue('--rw')) || 56;
  const cx = wide ? W / 2 : rw / 2 + 6;              // the road's centre line
  const amp = wide ? Math.min(70, W * 0.06) : 4;     // how far it sways toward each project
  const tie = wide ? 58 : 18;                        // length of the link from road to card
  const cardW = wide ? Math.round(W / 2 - amp - rw / 2 - tie - 6) : Math.round(W - cx - rw / 2 - tie);
  let y = wide ? 90 : 40;
  const bottom = { left: 0, right: 0 };
  stops = [];
  cards.forEach((c, i) => {
    const side = wide ? (i % 2 === 0 ? 'right' : 'left') : 'right';
    c.style.width = cardW + 'px';
    const h = c.offsetHeight;
    y = Math.max(y, bottom[side] + 34);              // never overlap the card above on the same side
    const sx = wide ? cx + (side === 'right' ? amp : -amp) : cx + (i % 2 ? amp : -amp);
    const cardX = side === 'right' ? sx + rw / 2 + tie : sx - rw / 2 - tie - cardW;
    c.style.left = cardX + 'px'; c.style.top = y + 'px';
    c.dataset.side = side;
    const sy = y + Math.min(h / 2, 46);
    stops.push({ x: sx, y: sy, card: c, tx: side === 'right' ? cardX : cardX + cardW });
    bottom[side] = y + h;
    y += wide ? Math.max(110, h * 0.55) : h + 34;
  });
  const H = Math.max(bottom.left, bottom.right) + (wide ? 90 : 40);
  road.style.height = H + 'px';
  const pts = [{ x: cx, y: 0 }, ...stops, { x: cx, y: H }];
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], m = (b.y - a.y) / 2;
    d += ` C${a.x},${a.y + m} ${b.x},${b.y - m} ${b.x},${b.y}`;
  }
  rsvg.setAttribute('width', W); rsvg.setAttribute('height', H);
  rsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  rsvg.querySelectorAll('.r').forEach(p => p.setAttribute('d', d));
  progress = rsvg.querySelector('.r-progress');
  roadLen = progress.getTotalLength();
  progress.style.strokeDasharray = roadLen;
  samples = [];
  for (let l = 0; l <= roadLen; l += 5) samples.push([l, progress.getPointAtLength(l).y]);
  const g = rsvg.querySelector('.stops'), t = rsvg.querySelector('.ties');
  g.innerHTML = ''; t.innerHTML = '';
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  stops.forEach(s => {
    s.line = mk('line', { x1: s.x, y1: s.y, x2: s.tx, y2: s.y }, t);
    s.knot = mk('circle', { cx: s.tx, cy: s.y, r: 5 }, t);
    s.dot = mk('circle', { cx: s.x, cy: s.y, r: wide ? 11 : 6 }, g);
  });
  car.setAttribute('r', wide ? 13 : 7);
  drive();
}

// the wine-red paint follows you down the road
function drive() {
  if (!roadLen) return;
  const top = road.getBoundingClientRect().top;
  const target = reduce ? Infinity : innerHeight * 0.62 - top;   // how far down the road you've scrolled
  let L = 0;
  if (target >= samples[samples.length - 1][1]) L = roadLen;
  else for (const [l, y] of samples) { if (y > target) break; L = l; }
  progress.style.strokeDashoffset = roadLen - L;
  const pt = progress.getPointAtLength(L);
  car.setAttribute('cx', pt.x); car.setAttribute('cy', pt.y);
  car.style.opacity = L > 0 ? 1 : 0;
  for (const s of stops) {
    const reached = target >= s.y - 40;
    s.dot.classList.toggle('hit', reached);
    s.line.classList.toggle('hit', reached); s.knot.classList.toggle('hit', reached);
    if (reached) s.card.classList.add('in');               // cards arrive once and stay
  }
}


// ---------- comet cursor + toys that lean toward the pointer ----------
const toyEls = [...document.querySelectorAll('.toy')];
const toysBox = document.querySelector('.toys');
const sizeToys = () => { toysBox.style.height = '0px'; toysBox.style.height = document.documentElement.scrollHeight + 'px'; };
// parallax: each toy slides at its own speed relative to the screen centre
function driftToys() {
  if (reduce) return;
  const mid = scrollY + innerHeight / 2;
  for (const t of toyEls) {
    const off = (t.offsetTop + t.offsetHeight / 2 - mid) * t.dataset.drift;
    t.querySelector('svg').style.translate = `0 ${Math.max(-160, Math.min(160, off)).toFixed(1)}px`;
  }
}
if (matchMedia('(pointer: fine)').matches && !reduce) {
  document.documentElement.classList.add('has-cursor');
  const cur = document.querySelector('.cursor'), head = cur.querySelector('.c-head'), label = cur.querySelector('.c-label');
  const tailBox = cur.querySelector('.c-tail');
  const N = 12, tail = [];
  for (let i = 0; i < N; i++) {                         // a tapering tail of beads
    const b = document.createElement('i'), size = 9 - i * 0.6;
    b.style.width = b.style.height = size + 'px'; b.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
    b.style.opacity = (0.55 - i * 0.04).toFixed(2);
    tailBox.appendChild(b); tail.push({ el: b, x: innerWidth / 2, y: innerHeight / 2 });
  }
  let mx = innerWidth / 2, my = innerHeight / 2, hx = mx, hy = my, talking = false;
  const toys = toyEls.map(t => ({ t, d: +t.dataset.depth || .08, x: 0, y: 0 }));
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => cur.classList.add('press'));
  addEventListener('pointerup', () => cur.classList.remove('press'));
  document.addEventListener('pointerover', e => {
    const el = e.target.closest('a, button, .projects li');
    let text = '';
    if (el) {
      if (el.matches('button')) text = 'flip ◐';
      else if (el.matches('.projects li')) text = el.querySelector('a') ? 'visit ↗' : 'built ✓';
      else if (el.href && el.href.startsWith('mailto')) text = 'say hi';
      else text = 'open ↗';
    }
    talking = !!text;
    if (text) label.textContent = text;
    cur.classList.toggle('talk', talking);
  });
  (function loop() {
    const px = hx, py = hy;
    hx += (mx - hx) * .35; hy += (my - hy) * .35;
    const vx = hx - px, vy = hy - py, speed = Math.hypot(vx, vy);
    const stretch = talking ? 1 : 1 + Math.min(speed / 40, .7);   // squash and stretch with speed
    const ang = Math.atan2(vy, vx) * 180 / Math.PI;
    head.style.transform = `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px) rotate(${talking ? 0 : ang.toFixed(1)}deg) scale(${stretch.toFixed(3)}, ${(1 / stretch).toFixed(3)})`;
    let lx = hx, ly = hy;
    for (const b of tail) {                               // each bead chases the one in front
      b.x += (lx - b.x) * .42; b.y += (ly - b.y) * .42;
      b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
      lx = b.x; ly = b.y;
    }
    tailBox.style.opacity = talking ? 0 : 1;
    const cx = mx - innerWidth / 2, cy = my - innerHeight / 2;
    for (const o of toys) {
      o.x += (cx * o.d - o.x) * .06; o.y += (cy * o.d - o.y) * .06;
      o.t.style.translate = `${o.x.toFixed(1)}px ${o.y.toFixed(1)}px`;
    }
    requestAnimationFrame(loop);
  })();
}

let ticking = false;
function flow() {
  ticking = false;
  if (document.body.classList.contains('loading')) return;
  const vh = innerHeight;
  for (const el of flowEls) {
    if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh * 0.88) el.classList.add('in');
  }
  for (const o of heads) {                                   // each heading shuffles once, the first time
    if (!o.seen && o.h.getBoundingClientRect().top < vh * 0.85) { o.seen = true; shuffleFont(o.h, { steps: 9, speed: 65 }); }
  }
  drive();
}
addEventListener('scroll', driftToys, { passive: true });
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(flow); } }, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layoutRoad(); flow(); sizeToys(); driftToys(); }, 120); });
layoutRoad();
document.fonts.ready.then(() => { layoutRoad(); flow(); sizeToys(); driftToys(); });
sizeToys(); driftToys();   // card heights change once Outfit arrives
flow();
