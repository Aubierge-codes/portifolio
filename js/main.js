// Aubierge Umurerwa, portfolio behaviour: theme, loader, the road (with filters and project stories),
// search, reveal and the comet cursor. The living background is in alive.js.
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
setTheme(store.get() || 'light');   // white by default; dark only when chosen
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
// each card's tools become neat chips with their real logos; the plain list stays in data-stack
cards.forEach(c => {
  const st = c.querySelector('.stack'); if (!st) return;
  st.dataset.stack = st.textContent;
  st.setAttribute('aria-label', 'built with ' + techList(st.textContent).join(', '));
  st.innerHTML = techList(st.textContent).map(techChip).join('');
});
// the smaller builds under the road get the same chips
document.querySelectorAll('.side-builds .sb-stack').forEach(st => { st.dataset.stack = st.textContent; st.setAttribute('aria-label', 'built with ' + techList(st.textContent).join(', ')); st.innerHTML = techList(st.textContent).map(techChip).join(''); });
// the "what i build with" list gets the same logos
document.querySelectorAll('.tools .pill').forEach(p => { const ic = techIcon(p.textContent); if (ic) { p.classList.add('tech'); p.innerHTML = ic + `<span>${p.innerHTML}</span>`; } });
const car = rsvg.querySelector('.car');
const NS = 'http://www.w3.org/2000/svg';
let progress, roadLen = 0, samples = [], stops = [];
road.classList.add('js');
// chapter signs that sit on the road, so it reads oldest to newest
const CHAPTERS = { start: 'oct 2025 · first code on github', early: 'early 2026', mid: 'mid 2026', late: 'late 2026', more: 'more stops', end: 'today' };
const signs = {};
for (const k in CHAPTERS) {
  const el = document.createElement('span');
  el.className = 'sign' + (k === 'start' || k === 'end' ? ' sign-edge' : ''); el.textContent = CHAPTERS[k];
  road.appendChild(el); signs[k] = el;
}

// ---------- on phones the road becomes a swipeable deck, with a little road that tracks where you are ----------
const deckQ = matchMedia('(max-width: 699px)');
const mini = document.createElement('div');
mini.className = 'deck-road'; mini.hidden = true;
mini.innerHTML = `<button class="dk-btn dk-prev" type="button" aria-label="previous project">←</button>
  <div class="dk-track" aria-hidden="true"><span class="dk-lane"></span><span class="dk-fill"></span><span class="dk-pins"></span><span class="dk-car"></span></div>
  <button class="dk-btn dk-next" type="button" aria-label="next project">→</button>
  <p class="dk-count" aria-live="polite"></p>`;
road.after(mini);
const list = road.querySelector('.projects');
const dkPins = mini.querySelector('.dk-pins'), dkFill = mini.querySelector('.dk-fill'), dkCar = mini.querySelector('.dk-car'), dkCount = mini.querySelector('.dk-count');
let deckVis = [], deckAt = -1;
function deckIndex() {
  const mid = list.scrollLeft + list.clientWidth / 2;
  let best = 0, bd = Infinity;
  deckVis.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
  return best;
}
function deckUpdate() {
  if (!road.classList.contains('deck') || !deckVis.length) return;
  const i = deckIndex(), n = deckVis.length, f = n > 1 ? i / (n - 1) : 1;
  dkFill.style.width = `calc(22px + ${f} * (100% - 22px))`; dkCar.style.left = `calc(11px + ${f} * (100% - 22px))`;
  [...dkPins.children].forEach((p, k) => p.classList.toggle('hit', k <= i));
  if (i === deckAt) return;
  deckAt = i;
  deckVis.forEach((c, k) => c.classList.toggle('cur', k === i));
  const c = deckVis[i];
  dkCount.textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')} · ${c.querySelector('.when')?.textContent || CHAPTERS[c.dataset.chapter] || ''}`;
  mini.querySelector('.dk-prev').disabled = i === 0; mini.querySelector('.dk-next').disabled = i === n - 1;
}
function deckGo(i) {
  const c = deckVis[Math.max(0, Math.min(deckVis.length - 1, i))]; if (!c) return;
  list.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - list.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
}
mini.querySelector('.dk-prev').addEventListener('click', () => deckGo(deckIndex() - 1));
mini.querySelector('.dk-next').addEventListener('click', () => deckGo(deckIndex() + 1));
dkPins.addEventListener('click', e => { const p = e.target.closest('i'); if (p) deckGo(+p.dataset.i); });
mini.querySelector('.dk-track').addEventListener('click', e => { if (e.target.closest('i')) return; const r = e.currentTarget.getBoundingClientRect(); deckGo(Math.round((e.clientX - r.left) / r.width * (deckVis.length - 1))); });
let dkRaf = 0; list.addEventListener('scroll', () => { cancelAnimationFrame(dkRaf); dkRaf = requestAnimationFrame(deckUpdate); }, { passive: true });
function layoutDeck() {
  stops = []; roadLen = 0;
  Object.values(signs).forEach(el => { el.hidden = true; });
  road.style.height = '';
  cards.forEach(c => { c.style.left = c.style.top = c.style.width = ''; c.dataset.side = ''; c.classList.add('in'); });
  deckVis = cards.filter(c => !c.hidden);
  dkPins.innerHTML = deckVis.map((c, i) => `<i data-i="${i}" title="${c.querySelector('.name').textContent.trim()}"></i>`).join('');
  dkPins.style.setProperty('--n', deckVis.length);
  mini.hidden = false; deckAt = -1;
  list.scrollLeft = 0;
  deckUpdate();
}

function layoutRoad() {
  const deck = deckQ.matches;
  road.classList.toggle('deck', deck);
  if (deck) { layoutDeck(); return; }
  mini.hidden = true; cards.forEach(c => c.classList.remove('cur'));
  const W = road.clientWidth, wide = W >= 700;
  const rw = parseFloat(getComputedStyle(road).getPropertyValue('--rw')) || 56;
  // the road runs down the middle on wide screens (cards take turns on each side), down the left on phones
  const cx = wide ? W / 2 : rw / 2 + 6;              // the road's centre line
  const amp = wide ? Math.min(40, W * 0.035) : 4;    // a gentle sway toward each card
  const tie = wide ? 46 : 18;                        // length of the link from road to card
  const cardW = wide ? Math.round(W / 2 - amp - rw / 2 - tie - 6) : Math.round(W - cx - rw / 2 - tie);
  let y = wide ? 90 : 40;
  const bottom = { left: 0, right: 0 };
  stops = [];
  const marks = [];                                   // chapter signs on the road
  const sign = (k, at) => { const el = signs[k]; el.hidden = false; el.style.top = at + 'px'; marks.push({ k, y: at }); };
  Object.values(signs).forEach(el => { el.hidden = true; });
  sign('start', wide ? 20 : 10);
  let chapter = '';
  cards.filter(c => !c.hidden).forEach((c, i) => {
    if (c.dataset.chapter !== chapter) {               // a new chapter: leave room and put up its sign
      chapter = c.dataset.chapter;
      const top = Math.max(y, bottom.left + 30, bottom.right + 30) + (i === 0 ? 30 : 10);
      sign(chapter, top);
      y = top + (wide ? 60 : 50);
    }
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
    y += wide ? Math.max(120, h * 0.6) : h + 34;
  });
  const endY = Math.max(bottom.left, bottom.right) + (wide ? 50 : 34);
  sign('end', endY);
  const H = endY + (wide ? 70 : 50);
  road.style.height = H + 'px';
  // signs sit on the centre line, so the road passes straight through them
  const pts = [{ x: cx, y: 0 }, ...[...stops, ...marks.map(m => ({ x: cx, y: m.y + 14 }))].sort((a, b) => a.y - b.y), { x: cx, y: H }];
  for (const m of marks) { signs[m.k].style.left = cx + 'px'; }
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
    // a numbered map pin at each stop, its point aimed at the card
    const r = wide ? 14 : 10, dir = s.tx > s.x ? 1 : -1, n = stops.indexOf(s) + 1;
    s.dot = mk('g', { class: 'pin', transform: `translate(${s.x} ${s.y})` }, g);
    mk('path', { d: `M0 ${-r}A${r} ${r} 0 1 ${dir > 0 ? 0 : 1} 0 ${r}C${dir * r * 0.7} ${r} ${dir * r * 1.15} ${r * 0.45} ${dir * r * 1.7} 0C${dir * r * 1.15} ${-r * 0.45} ${dir * r * 0.7} ${-r} 0 ${-r}Z` }, s.dot);
    const num = mk('text', { x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, s.dot);
    num.textContent = n;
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


// ---------- comet cursor ----------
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
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => cur.classList.add('press'));
  addEventListener('pointerup', () => cur.classList.remove('press'));
  document.addEventListener('pointerover', e => {
    const el = e.target.closest('a, button, .projects li');
    let text = '';
    if (el) {
      if (el.matches('[data-detail]')) text = 'read →';
      else if (el.matches('[data-copy]')) text = 'copy ⧉';
      else if (el.matches('[data-search]')) text = 'find ⌕';
      else if (el.matches('[data-f]')) text = 'filter';
      else if (el.matches('#theme')) text = 'flip ◐';
      else if (el.matches('button')) text = 'click';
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
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(flow); } }, { passive: true });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layoutRoad(); flow(); }, 120); });
layoutRoad();
document.fonts.ready.then(() => { layoutRoad(); flow(); });
flow();

// ---------- project stories ----------
// Only facts already recorded in her earlier portfolio, her repositories and the UmucoCore project.
// A field that isn't known is simply left out.
const STORIES = {
  umucocore: {
    ctx: 'Team lead · Rwandan Code Hills 1001 (Nazli Tech School × Women in Tech Rwanda) · 2026',
    sum: 'Rwandan culture, places and stories, explored in one multilingual home. Rooted in Culture. Inspired by Nature.',
    problem: 'Cultural stories, places and maps live in separate tools, and much of it is only passed on by voice.',
    part: 'I led the UmucoCore team, and I was a full-stack developer who also worked on the AI. I built a multilingual cultural platform (EN · RW · FR): I joined the visitor experiences into one app with server-side access control and plans, and ran a security audit: verified Google sign-in tokens, limited OTP attempts and locked admin-only routes.',
    decision: 'Pair structured cultural content with maps and an AI guide concept, instead of another static archive.',
    outcome: 'Live at umucocore.rw and in the Code for Impact Top 50. We presented it at the Code Hills 1001 graduation on 9 October 2026, it was selected for the official Product Refinement Phase, and the team joined the White Digital Space NTS Talent Network. Its mobile app, CodeHills, is now on Google Play.',
    team: 'Mutimutuje Hope, Shimirwa Teta Sonia, Mizero Nancy Stella, Isingizwe Kwizera Blaise, Isezerano Forever Hyacinthe and Aubierge Umurerwa (Team Eclat)',
    mentor: 'Irasubiza Saly Nelson, with Alisia Habibi, Margo Lorusso and Benilde Mukashema',
  },
  codehills: {
    ctx: 'Team Eclat · UmucoCore · Rwandan Code Hills 1001',
    sum: 'Rwanda’s cultural heritage, stories and traditional crafts, in your pocket.',
    problem: 'Rwanda’s stories, places and local crafts are hard to find in one place, especially for young people on their phones.',
    part: 'Full-stack developer, and I worked on the AI, while leading the UmucoCore team that built it, from the first idea through refining, testing and preparing it for the Play Store.',
    decision: 'Bring stories, places to explore, local creations to shop and business ideas into one free mobile app.',
    outcome: 'A mobile app, live on Google Play as CodeHillsApp and free to download. A proud milestone in the UmucoCore journey.',
    team: 'Mutimutuje Hope, Shimirwa Teta Sonia, Mizero Nancy Stella, Isingizwe Kwizera Blaise, Isezerano Forever Hyacinthe and Aubierge Umurerwa',
    mentor: 'Irasubiza Saly Nelson, with Alisia Habibi, Margo Lorusso and Benilde Mukashema',
  },
  heringress: {
    ctx: 'Technovation 2026 · Team Dev Girls',
    aka: 'also called Asha',
    sum: 'An AI guide that helps young women find real opportunities.',
    problem: 'Opportunities for young people are scattered across many sites, and girls without a mentor rarely hear about them.',
    part: 'Full-stack developer, and I worked on the AI: the whole app end to end, plus the AI interaction design.',
    decision: 'An AI assistant that guides, instead of another static list.',
    outcome: 'Technovation 2026 Semifinalist, which led to my role as Technovation Ambassador for the 2026–2027 challenge.',
    team: 'Mutimutuje Hope, Mizero Nancy Stella, Shimirwa Teta Sonia and Aubierge Umurerwa',
    mentor: 'Hilaire Hatangimbabazi',
  },
  'zero-bite': {
    ctx: 'NASA Space Apps 2026',
    sum: 'Exploring malaria risk in Gisagara with environmental data and hardware.',
    problem: 'Malaria risk data is spread across many environmental sources, and rarely reaches people in time to act.',
    part: 'Full-stack developer, and I worked on the AI: data collection, prediction tooling and the messaging channels for alerts.',
    decision: 'Link machine learning to real environmental data and a Raspberry Pi field station.',
    outcome: 'Systems work beyond the browser, without medical overclaims.',
    note: 'Zero Bite gives predictive environmental insights. It does not diagnose malaria or any other condition.',
    team: 'Mutimutuje Hope, Shimirwa Teta Sonia, Mizero Nancy Stella and Aubierge Umurerwa',
  },
  gwiza: {
    ctx: 'Frontend + separate API',
    sum: 'Recruitment that connects people and roles through clear workflows.',
    problem: 'Hiring needs structure so the right people and roles can meet.',
    part: 'Full-stack developer, and I worked on the AI: frontend and backend across two repositories, plus the smart matching.',
    decision: 'Split the product into a frontend and a separate API.',
    outcome: 'A live AI-powered recruitment product with its own backend.',
    team: 'Mutimutuje Hope, Mizero Nancy Stella, Shimirwa Teta Sonia and Aubierge Umurerwa',
  },
  'baza-rmb': {
    ctx: 'Team lead · Rwanda Mining Week 2026 · Rwanda Coding Academy',
    sum: 'An AI assistant for Rwanda’s mining sector, presented at Rwanda Mining Week 2026.',
  },
  'eco-girls': {
    ctx: 'Girl in Bloom Global Ambassador Program 2026 · Gender Avengers',
    aka: 'also called SHE Leads',
    sum: 'Climate-action data for communities, led by girls.',
    problem: 'Flooding and waste shape the conditions girls grow up in.',
    part: 'Full-stack developer, and I worked on the AI: the public website, and its backend API (NestJS, Prisma and PostgreSQL) with staff login, admin and manager roles, soft deletes and a 64-check security and behaviour test.',
    decision: 'A dashboard that turns local data into community action, next to a public site with donations.',
    outcome: 'Climate awareness, girls’ leadership and usable software.',
    team: 'The Gender Avengers',
    mentor: 'Abigael Anaza-Mark (mentor) and Kudirat Abiola (coach)',
  },
  kinetiq: {
    ctx: 'Hardware + software team',
    aka: 'also called Piezo Energy Rwanda',
    sum: 'Footsteps become energy, and energy becomes readable data.',
    problem: 'Energy prototypes need hardware and data that people can actually read.',
    part: 'Full-stack developer, and I worked on the AI and on the data analysis, on a hardware and software team.',
    decision: 'Piezo tiles feeding a NodeMCU ESP-12E, reported in Streamlit.',
    outcome: 'A working bridge between hardware and data.',
  },
};

const storyBox = document.getElementById('story');
const storyIds = cards.filter(c => STORIES[c.dataset.id]).map(c => c.dataset.id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let hashBefore = '';

// ---------- kinetic type, only inside the story cards ----------
// her own lines, one closes each story
const STATEMENTS = ['I build things that matter.', 'From ideas to engineered experiences.', 'Technology should create opportunity.', 'Rooted in curiosity. Driven by innovation.', 'Let your story find its people.'];
// letters inside word boxes: words never break mid-way, and each word masks its letters as they rise
function letters(text, accentLast = false) {
  let n = 0; const ws = String(text).split(' ');
  return ws.map((w, wi) => `<span class="w${accentLast && wi === ws.length - 1 ? ' acc' : ''}" aria-hidden="true">${[...w].map(ch => `<span class="ch" style="--i:${n++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
}
const words = text => String(text).split(' ').map((w, i) => `<span class="wd" aria-hidden="true" style="--i:${i}">${esc(w)}</span>`).join(' ');

let storyIO = null;
function kinetic() {
  storyIO && storyIO.disconnect();
  storyBox.classList.remove('play');
  if (reduce) { storyBox.classList.add('still'); return; }
  void storyBox.offsetWidth;                                   // restart the entrance for this story
  requestAnimationFrame(() => storyBox.classList.add('play'));
  // each part arrives the first time it scrolls into the card's view
  storyIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); storyIO.unobserve(e.target); }
  }), { root: storyBox, threshold: 0.3 });
  storyBox.querySelectorAll('.st-steps li, .st-statement, .st-stack, .st-links, .st-people, .st-note').forEach(el => storyIO.observe(el));
  storyScroll();
}
// everything tied to how far down the card you are
function storyScroll() {
  const y = storyBox.scrollTop, max = storyBox.scrollHeight - storyBox.clientHeight;
  storyBox.style.setProperty('--sy', y.toFixed(1));
  storyBox.style.setProperty('--sp', (max > 0 ? Math.min(1, y / max) : 1).toFixed(4));
  storyBox.style.setProperty('--c', Math.min(1, y / 140).toFixed(3));   // the header settles as you read
  const st = storyBox.querySelector('.st-statement');
  if (st) {                                                     // the closing line drifts against the scroll
    const r = st.getBoundingClientRect(), box = storyBox.getBoundingClientRect();
    const off = (r.top + r.height / 2) - (box.top + box.height / 2);
    const lim = Math.min(60, storyBox.clientWidth * 0.06);
    st.style.setProperty('--px', Math.max(-lim, Math.min(lim, off * 0.18)).toFixed(1) + 'px');
  }
}
let storyTick = false;
storyBox.addEventListener('scroll', () => { if (!storyTick) { storyTick = true; requestAnimationFrame(() => { storyTick = false; storyScroll(); }); } }, { passive: true });
addEventListener('resize', () => { if (storyBox.open) storyScroll(); });
// the title's letters lean toward the pointer and grow heavier as it nears them
if (matchMedia('(pointer: fine)').matches && !reduce) {
  storyBox.addEventListener('pointermove', e => {
    const chs = storyBox.querySelectorAll('.st-head h3 .ch');
    for (const ch of chs) {
      const r = ch.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      const k = Math.max(0, 1 - d / 110);
      ch.style.setProperty('--near', k.toFixed(3));
    }
  }, { passive: true });
  storyBox.addEventListener('pointerleave', () => storyBox.querySelectorAll('.st-head h3 .ch').forEach(ch => ch.style.setProperty('--near', 0)));
}

function openStory(id) {
  const s = STORIES[id], card = cards.find(c => c.dataset.id === id);
  if (!s || !card) return;
  const name = card.querySelector('.name').textContent.trim();
  const stack = techList(card.querySelector('.stack').dataset.stack);
  const links = [...card.querySelectorAll('.links a')].map(a => `<a class="btn${a === card.querySelector('.links a') ? ' primary' : ''}" href="${a.href}" target="_blank" rel="noopener">${esc(a.textContent)}</a>`).join('');
  const i = storyIds.indexOf(id), prev = storyIds[(i - 1 + storyIds.length) % storyIds.length], next = storyIds[(i + 1) % storyIds.length];
  const step = (label, text) => text ? `<li><b aria-label="${label}">${letters(label)}</b><span class="st-text">${esc(text)}</span></li>` : '';
  const statement = STATEMENTS[i % STATEMENTS.length];
  const nameOf = k => cards.find(c => c.dataset.id === k).querySelector('.name').textContent.trim();
  storyBox.innerHTML = `
    <div class="st-head">
      <span class="ico">${card.querySelector('.ico').innerHTML}</span>
      <div><h3 id="story-name" aria-label="${esc(name)}">${letters(name)}</h3><p class="st-ctx">${esc(s.ctx)}${s.aka ? ' · ' + esc(s.aka) : ''}</p></div>
      <button class="st-close" type="button" data-close>close</button>
      <span class="st-progress" aria-hidden="true"></span>
    </div>
    <div class="st-marquee" aria-hidden="true"><span>${(esc(name) + ' <i>✦</i> ').repeat(6)}</span></div>
    <div class="st-body">
      <p class="st-sum" aria-label="${esc(s.sum)}">${words(s.sum)}</p>
      ${s.note ? `<p class="st-note">${esc(s.note)}</p>` : ''}
      <ol class="st-steps">${step('the problem', s.problem)}${step('my part', s.part)}${step('the key decision', s.decision)}${step('where it landed', s.outcome)}</ol>
      ${s.team ? `<p class="st-people"><strong>Team:</strong> ${esc(s.team)}${s.mentor ? `<br><strong>Mentor:</strong> ${esc(s.mentor)}` : ''}</p>` : ''}
      <div class="st-stack">${stack.map(techChip).join('')}</div>
      ${links ? `<div class="st-links">${links}</div>` : ''}
    </div>
    <p class="st-statement" aria-label="${esc(statement)}">${letters(statement, true)}</p>
    <div class="st-nav"><button type="button" data-detail="${prev}">← ${esc(nameOf(prev))}</button><button type="button" data-detail="${next}">${esc(nameOf(next))} →</button></div>`;
  storyBox.scrollTop = 0;
  kinetic();
  if (!storyBox.open) { hashBefore = location.hash.startsWith('#story/') ? '' : location.hash; showDialog(storyBox); }
  storyBox.querySelector('[data-close]').focus();
  history.replaceState(null, '', '#story/' + id);
}

// the comet can't draw over a modal, so give the real cursor back while one is open
function showDialog(d) {
  const opener = document.activeElement;
  d.showModal();
  root.classList.remove('has-cursor');
  d.addEventListener('close', () => {
    if (matchMedia('(pointer: fine)').matches && !reduce) root.classList.add('has-cursor');
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }, { once: true });
}
[storyBox, document.getElementById('search')].forEach(d => d.addEventListener('click', e => {
  if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }
}));
storyBox.addEventListener('close', () => { if (location.hash.startsWith('#story/')) history.replaceState(null, '', hashBefore || location.pathname); });

// ---------- road filter ----------
const filterBar = document.querySelector('.road-filter');
const countEl = filterBar.querySelector('.road-count');
function setFilter(f) {
  filterBar.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  cards.forEach(c => { c.hidden = f !== 'all' && !c.dataset.tags.split(' ').includes(f); });
  const shown = cards.filter(c => !c.hidden).length;
  countEl.textContent = f === 'all' ? `${cards.length} stops on the road` : `${shown} of ${cards.length} stops`;
  road.classList.add('refit');
  layoutRoad(); flow();
  setTimeout(() => road.classList.remove('refit'), 700);
}
filterBar.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) setFilter(b.dataset.f); });
countEl.textContent = `${cards.length} stops on the road`;

// ---------- search (ctrl/⌘ K or /) ----------
const searchBox = document.getElementById('search'), sInput = document.getElementById('search-input'), sList = document.getElementById('search-list');
const goto = sel => document.querySelector(sel).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
function toast(msg) {
  const t = document.querySelector('.toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1800);
}
async function copyEmail() {
  const email = 'aubierge7557@gmail.com';
  try { await navigator.clipboard.writeText(email); toast('email copied ✓'); } catch { toast(email); }
}
function showCard(c) {
  if (c.hidden) setFilter('all');
  if (road.classList.contains('deck')) { road.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); deckGo(deckVis.indexOf(c)); }
  else c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1800);
}
const ITEMS = [
  ...cards.map(c => ({ k: 'project', label: c.querySelector('.name').textContent.trim(), hint: c.querySelector('.stack').dataset.stack, tools: techList(c.querySelector('.stack').dataset.stack), words: c.querySelector('.desc').textContent,
    run: () => STORIES[c.dataset.id] ? openStory(c.dataset.id) : showCard(c) })),
  { k: 'section', label: 'things i’ve built', hint: 'the road', run: () => goto('#work') },
  { k: 'section', label: 'about me', hint: 'and recognition', run: () => goto('#about') },
  { k: 'section', label: 'recognition', hint: 'Technovation semifinalist & 2026–2027 ambassador, Girl in Bloom, NASA Space Apps…', run: () => goto('.awards') },
  { k: 'section', label: 'on stage', hint: 'public speaking, Rwanda Mining Week 2026 pitch, Technovation', run: () => goto('#stage') },
  { k: 'section', label: 'things i believe in', hint: 'six beliefs', run: () => goto('.beliefs') },
  { k: 'section', label: 'what i build with', hint: 'tools', run: () => goto('.tools') },
  { k: 'section', label: 'let’s talk', hint: 'contact', run: () => goto('#contact') },
  { k: 'action', label: 'copy my email', hint: 'aubierge7557@gmail.com', run: copyEmail },
  { k: 'action', label: 'switch light / dark', hint: 'theme', run: () => btn.click() },
  { k: 'link', label: 'github', hint: 'Aubierge-codes', run: () => open('https://github.com/Aubierge-codes', '_blank', 'noopener') },
  { k: 'link', label: 'linkedin', hint: 'aubierge-umurerwa', run: () => open('https://www.linkedin.com/in/aubierge-umurerwa/', '_blank', 'noopener') },
];
let results = [], sel = 0;
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ’']/g, '');
function renderSearch() {
  const q = norm(sInput.value.trim());
  results = ITEMS.map(it => {
    const l = norm(it.label), all = norm(`${it.label} ${it.hint} ${it.words || ''} ${it.k}`);
    const score = !q ? (it.k === 'project' ? 1 : .5) : l.startsWith(q) ? 4 : l.includes(q) ? 3 : q.split(/\s+/).every(w => all.includes(w)) ? 2 : 0;
    return [it, score];
  }).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([it]) => it);
  sel = Math.min(sel, Math.max(0, results.length - 1));
  sList.innerHTML = results.length
    ? results.map((it, i) => `<li id="sr-${i}" role="option" data-i="${i}" aria-selected="${i === sel}"><span class="k">${it.k}</span><span>${esc(it.label)}</span>${it.tools ? `<small class="tech-icons" aria-label="${esc(it.tools.join(', '))}">${it.tools.map(techIcon).filter(Boolean).slice(0, 5).join('')}</small>` : `<small>${esc(it.hint)}</small>`}</li>`).join('')
    : '<li class="none" role="option" aria-disabled="true">nothing on the road matches that</li>';
  sInput.setAttribute('aria-activedescendant', results.length ? 'sr-' + sel : '');
}
function runResult(it) { searchBox.close(); setTimeout(() => it.run(), 40); }
function openSearch() { if (storyBox.open) storyBox.close(); sInput.value = ''; sel = 0; renderSearch(); showDialog(searchBox); sInput.focus(); }
sInput.addEventListener('input', () => { sel = 0; renderSearch(); });
sInput.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!results.length) return;
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length; renderSearch();
    document.getElementById('sr-' + sel)?.scrollIntoView({ block: 'nearest' });
  }
  if (e.key === 'Enter' && results[sel]) { e.preventDefault(); runResult(results[sel]); }
});
sList.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) runResult(results[+li.dataset.i]); });
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelectorAll('kbd').forEach(k => { k.textContent = '⌘ k'; });

// ---------- one listener for every new button ----------
document.addEventListener('click', e => {
  const d = e.target.closest('[data-detail]'); if (d) { e.preventDefault(); openStory(d.dataset.detail); return; }
  if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
  if (e.target.closest('[data-copy]')) { copyEmail(); return; }
  if (e.target.closest('[data-search]')) openSearch();
});
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchBox.open ? searchBox.close() : openSearch(); }
  else if (e.key === '/' && !typing && !document.querySelector('dialog[open]')) { e.preventDefault(); openSearch(); }
});

// deep links: #story/zero-bite opens that project's story
const fromHash = () => { const m = location.hash.match(/^#story\/([\w-]+)/); if (m && STORIES[m[1]]) openStory(m[1]); };
addEventListener('hashchange', fromHash);
if (location.hash.startsWith('#story/')) setTimeout(fromHash, reduce ? 0 : 1700);   // after the loader lifts
