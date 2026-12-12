// "Lost? Let me guide you." A small guide that knows everything on this page.
// It only answers from what is on the site itself: the road, the stories, recognition, the stage, skills, beliefs and contact.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9.+#/ -]/g, ' ').replace(/\s+/g, ' ').trim();
  const STORY = typeof STORIES === 'object' ? STORIES : {};

  // ---------- what the guide knows, read straight from the page ----------
  const projects = $$('.projects > li').map(li => {
    const id = li.dataset.id, name = $('.name', li)?.textContent.trim() || id;
    const stack = (($('.stack', li)?.dataset.stack) || $('.stack', li)?.textContent || '').split('·').map(s => s.trim()).filter(Boolean);
    const links = $$('.links a', li).map(a => ({ label: a.textContent.trim(), href: a.href }));
    return { id, name, when: $('.when', li)?.textContent.trim() || '', date: li.dataset.when || '', desc: ($('.desc', li)?.textContent || '').trim(),
      tags: (li.dataset.tags || '').split(/\s+/).filter(Boolean), stack, links, story: STORY[id] || null };
  });
  const awards = $$('.awards li').map(li => ({ name: $('span', li).textContent.trim(), text: [...li.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim(), story: $('[data-detail]', li)?.dataset.detail }));
  const stage = $$('.stage > li').map(li => ({ name: $('.st-what', li).textContent.trim(), when: $('.st-when', li).textContent.trim(), text: $('.st-how', li).textContent.trim(), story: $('[data-detail]', li)?.dataset.detail }));
  const toolsBoxes = $$('.tools');
  const people = toolsBoxes[0] ? $$('.pill', toolsBoxes[0]).map(p => p.textContent.trim()) : [];
  const tools = toolsBoxes[1] ? $$('.pill', toolsBoxes[1]).map(p => p.textContent.trim()) : [];
  const beliefs = $$('.beliefs li').map(li => li.textContent.trim());
  const about = $$('#about > p').map(p => p.textContent.trim());
  const email = ($('a[href^="mailto:"]')?.getAttribute('href') || '').replace('mailto:', '');
  const github = $('a.social.gh')?.href, linkedin = $('a.social.li')?.href;
  const dated = projects.filter(p => p.date).sort((a, b) => a.date.localeCompare(b.date));

  // ---------- the panel ----------
  const face = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="13" fill="currentColor"/><ellipse cx="15" cy="14" rx="4" ry="2.6" fill="#fff" opacity=".45"/><ellipse cx="15.5" cy="21" rx="3.4" ry="3.8" fill="#fff"/><ellipse cx="24.5" cy="21" rx="3.4" ry="3.8" fill="#fff"/><circle cx="16" cy="21.6" r="1.8" fill="#000"/><circle cx="25" cy="21.6" r="1.8" fill="#000"/><path d="M18 27q2 1.6 4 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  const fab = document.createElement('button');
  fab.className = 'guide-fab'; fab.type = 'button'; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'guide');
  fab.innerHTML = `${face}<span>lost? let me guide you</span>`;
  const panel = document.createElement('aside');
  panel.id = 'guide'; panel.className = 'guide'; panel.setAttribute('aria-label', 'Your guide to this site'); panel.hidden = true;
  panel.innerHTML = `
    <header><span class="g-face">${face}</span><div><b>your guide</b><small>I know everything on this site</small></div><button type="button" class="g-x" aria-label="close the guide">×</button></header>
    <div class="g-log" role="log" aria-live="polite"></div>
    <div class="g-chips"></div>
    <form class="g-ask"><input type="text" placeholder="ask me anything about Aubierge…" aria-label="ask the guide" autocomplete="off" maxlength="140"><button type="submit" aria-label="ask">↑</button></form>`;
  document.body.append(panel, fab);
  const log = $('.g-log', panel), chipsBox = $('.g-chips', panel), input = $('input', panel);

  const START = ['take the tour', 'who is Aubierge?', 'her projects', 'awards', 'on stage', 'skills', 'contact her'];
  function chips(list) { chipsBox.innerHTML = list.map(c => `<button type="button" data-q="${h(c)}">${h(c)}</button>`).join(''); }
  function bot(html, actions = []) {
    const m = document.createElement('div'); m.className = 'g-msg bot';
    m.innerHTML = `<div>${html}</div>${actions.length ? `<div class="g-acts">${actions.map(a =>
      a.href ? `<a href="${h(a.href)}"${a.href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${h(a.label)}</a>`
             : `<button type="button" data-act="${h(a.act)}" data-arg="${h(a.arg || '')}">${h(a.label)}</button>`).join('')}</div>` : ''}`;
    log.append(m); log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'g-msg me'; m.textContent = text; log.append(m); log.scrollTop = log.scrollHeight; }

  let greeted = false;
  function open(q) {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('guide-open');
    if (!greeted) { greeted = true; bot(`Muraho! 👋 I'm Aubierge's guide. I can walk you round the site, tell you about any of her ${projects.length} projects, her awards, her time on stage, her skills, or how to reach her. Ask me anything, or pick one:`); chips(START); }
    if (q) ask(q); else setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('guide-open'); fab.focus({ preventScroll: true }); }
  window.openGuide = open;
  fab.addEventListener('click', () => panel.hidden ? open() : close());
  $('.g-x', panel).addEventListener('click', close);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('.g-ask', panel).addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ''; ask(q); } });
  panel.addEventListener('click', e => {
    const c = e.target.closest('[data-q]'); if (c) return ask(c.dataset.q);
    const a = e.target.closest('[data-act]'); if (!a) return;
    const { act, arg } = a.dataset;
    if (act === 'go') go(arg);
    else if (act === 'story') { if (innerWidth < 700) close(); location.hash = '#story/' + arg; }
    else if (act === 'copy') { navigator.clipboard?.writeText(email).then(() => bot('Copied! The email is on your clipboard.')); }
    else if (act === 'tour') tour(+arg);
    else if (act === 'theme') $('#theme')?.click();
    else if (act === 'search') { close(); $('[data-search]')?.click(); }
  });
  function go(sel) { const el = $(sel); if (!el) return; if (innerWidth < 700) close(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }

  // ---------- the guided tour ----------
  const STOPS = [
    { sel: '.hero', say: 'This is the start. Aubierge is a developer from Kigali who builds software for culture, stories and data.' },
    { sel: '#work', say: `The road: ${projects.length} projects, from her first code on GitHub in October 2025 to today, oldest first. The numbered pins mark each stop, and “the story →” opens the full story.` },
    { sel: '#about', say: 'About her: she studies Software Development and Embedded Systems at Rwanda Coding Academy. Her awards are listed here too.' },
    { sel: '#stage', say: 'On stage: where she pitches and demos her work, including Rwanda Mining Week 2026.' },
    { sel: '.beliefs', say: 'The six things she believes in.' },
    { sel: '#contact', say: `And here's how to reach her. Email is the fastest: ${email}.` },
  ].filter(s => $(s.sel));
  function tour(i = 0) {
    const s = STOPS[i]; if (!s) return;
    go(s.sel);
    const last = i === STOPS.length - 1;
    bot(`<b>Stop ${i + 1} of ${STOPS.length}.</b> ${h(s.say)}`, last ? [{ label: 'copy her email', act: 'copy' }, { label: 'start again', act: 'tour', arg: 0 }] : [{ label: 'next stop →', act: 'tour', arg: i + 1 }]);
    window.buddySay && window.buddySay(last ? 'That’s the whole tour!' : 'Follow me!', 1600);
  }

  // ---------- answering ----------
  const projectCard = p => {
    const s = p.story, lines = [`<b>${h(p.name)}</b>${p.when ? ` · ${h(p.when)}` : ''}`, h(s ? s.sum : p.desc)];
    if (s && s.part) lines.push(`<i>Her part:</i> ${h(s.part)}`);
    if (s && s.outcome) lines.push(`<i>Where it landed:</i> ${h(s.outcome)}`);
    if (p.stack.length) lines.push(`<i>Built with:</i> ${h(p.stack.join(', '))}`);
    const acts = [];
    if (s) acts.push({ label: 'read the story', act: 'story', arg: p.id });
    acts.push({ label: 'show it on the road', act: 'go', arg: `[data-id="${p.id}"]` });
    p.links.forEach(l => acts.push({ label: l.label.replace(/\s*↗\s*/, '') + ' ↗', href: l.href }));
    return [lines.join('<br>'), acts];
  };
  const listProjects = (ps, intro) => bot(`${intro}<ul>${ps.map(p => `<li><button type="button" class="g-link" data-q="${h(p.name)}">${h(p.name)}</button>${p.when ? ` <small>${h(p.when)}</small>` : ''}</li>`).join('')}</ul>`);
  const has = (q, words) => words.some(w => new RegExp(`(^|\\W)${w.replace(/[.+]/g, '\\$&')}(\\W|$)`).test(q));
  const ALIASES = { heringress: ['heringress', 'asha', 'her ingress'], umucocore: ['umucocore', 'umuco'], 'zero-bite': ['zero bite', 'zerobite', 'malaria'], 'baza-rmb': ['baza', 'rmb', 'mining chatbot'],
    'eco-girls': ['eco girls', 'eco-girls', 'she leads'], 'she-thrives': ['she thrives'], 'running-child': ['running child', 'runner'], kandt: ['kandt'], kinetiq: ['kinetiq', 'piezo'], staffnet: ['staffnet', 'staff portal'],
    juiceblend: ['juice'], ember: ['ember', 'restaurant'], gwiza: ['gwiza', 'recruitment'], expense: ['expense'], tourism: ['tourism'] };
  const TAGS = { ai: ['ai', 'artificial intelligence', 'machine learning', 'chatbot'], hardware: ['hardware', 'embedded', 'iot', 'raspberry', 'esp32', 'arduino', 'electronics'], '3d': ['3d', 'three.js', 'blender'], culture: ['culture', 'heritage'], web: ['web', 'website', 'websites'] };

  function ask(raw) {
    me(raw);
    const q = norm(raw);
    setTimeout(() => answer(q), 220);
  }
  function answer(q) {
    if (!q) return;
    if (has(q, ['tour', 'guide me', 'show me around', 'lost', 'where do i start', 'start'])) { bot('Let’s go! I’ll take you stop by stop.'); return tour(0); }
    if (has(q, ['hi', 'hello', 'hey', 'muraho', 'bonjour', 'amakuru'])) return bot('Muraho! What would you like to know? You can ask about a project, her awards, her skills, or how to reach her.'), chips(START);
    if (has(q, ['thanks', 'thank you', 'murakoze', 'merci'])) return bot('Ntacyo! Anything else?');

    // a specific project by name
    const pick = projects.find(p => q.includes(norm(p.name)) || (ALIASES[p.id] || []).some(a => q.includes(a)) || q === p.id);
    if (pick && !has(q, ['all projects', 'projects'])) { const [html, acts] = projectCard(pick); return bot(html, acts); }

    if (has(q, ['email', 'contact', 'reach', 'hire', 'talk', 'message', 'internship', 'internships', 'collaborate', 'work with'])) {
      return bot(`Email is the fastest way to reach her: <b>${h(email)}</b>. She is open to internships and to collaborations on useful problems.`,
        [{ label: 'write an email', href: 'mailto:' + email }, { label: 'copy email', act: 'copy' }, github && { label: 'github ↗', href: github }, linkedin && { label: 'linkedin ↗', href: linkedin }].filter(Boolean));
    }
    if (has(q, ['github', 'code', 'repo', 'repos'])) return bot('Her code is on GitHub as <b>Aubierge-codes</b>.', [{ label: 'open github ↗', href: github }]);
    if (has(q, ['linkedin'])) return bot('Here’s her LinkedIn.', [{ label: 'open linkedin ↗', href: linkedin }]);

    if (has(q, ['language', 'languages', 'kinyarwanda', 'english', 'french', 'francais'])) return bot('She works in English, French and Kinyarwanda.');
    // awards and stage, by name or in general
    const aw = awards.find(a => q.includes(norm(a.name)) || (norm(a.name).split(' ')[0].length > 3 && q.includes(norm(a.name).split(' ')[0])));
    const sg = stage.find(s => q.includes(norm(s.name)) || (s.name.includes('Mining') && has(q, ['mining week', 'rmw', 'kcc', 'convention'])));
    if (sg && (!aw || has(q, ['pitch', 'stage', 'present', 'mining']))) return bot(`<b>${h(sg.name)}</b> · ${h(sg.when)}<br>${h(sg.text)}`, sg.story ? [{ label: 'read the story', act: 'story', arg: sg.story }, { label: 'go to on stage', act: 'go', arg: '#stage' }] : [{ label: 'go to on stage', act: 'go', arg: '#stage' }]);
    if (aw) return bot(`<b>${h(aw.name)}</b>: ${h(aw.text)}.`, aw.story ? [{ label: 'the project behind it', act: 'story', arg: aw.story }, { label: 'see all awards', act: 'go', arg: '.awards' }] : [{ label: 'see all awards', act: 'go', arg: '.awards' }]);
    if (has(q, ['award', 'awards', 'won', 'win', 'recognition', 'achievement', 'achievements', 'prize', 'competition', 'competitions', 'ambassador'])) {
      return bot(`Here’s her recognition:<ul>${awards.map(a => `<li><b>${h(a.name)}</b>: ${h(a.text)}</li>`).join('')}</ul>`, [{ label: 'see them on the page', act: 'go', arg: '.awards' }]);
    }
    if (has(q, ['stage', 'speak', 'speaking', 'speaker', 'pitch', 'pitching', 'present', 'presentation', 'public speaking', 'demo'])) {
      return bot(`She doesn’t just build, she stands up and explains it:<ul>${stage.map(s => `<li><b>${h(s.name)}</b> (${h(s.when)}): ${h(s.text)}</li>`).join('')}</ul>People skills: ${h(people.join(', '))}.`, [{ label: 'go to on stage', act: 'go', arg: '#stage' }]);
    }

    // projects by tool or by kind
    const tag = Object.keys(TAGS).find(k => has(q, TAGS[k]));
    if (tag && !has(q, ['skill', 'skills'])) { const ps = projects.filter(p => p.tags.includes(tag)); if (ps.length) return listProjects(ps, `Her <b>${h(tag)}</b> projects:`); }
    const tool = [...new Set(projects.flatMap(p => p.stack))].find(t => { const n = norm(t).replace(/\s+\d+$/, ''); return n.length > 1 && has(q, [n]); });
    if (tool) { const base = norm(tool).replace(/\s+\d+$/, ''); const ps = projects.filter(p => p.stack.some(s => norm(s).startsWith(base))); return listProjects(ps, `She has used <b>${h(base)}</b> in ${ps.length} project${ps.length > 1 ? 's' : ''}:`); }

    if (has(q, ['latest', 'newest', 'recent', 'now', 'current', 'last'])) { const [html, acts] = projectCard(dated[dated.length - 1]); return bot('Her most recent dated stop on the road:<br>' + html, acts); }
    if (has(q, ['first', 'oldest', 'earliest', 'begin', 'beginning'])) { const [html, acts] = projectCard(dated[0]); return bot('Where the road begins (her first code on GitHub was in October 2025):<br>' + html, acts); }
    if (has(q, ['project', 'projects', 'built', 'build', 'work', 'portfolio', 'apps', 'made'])) return listProjects(projects, `She has ${projects.length} projects on the road, oldest first. Tap one to hear about it:`);

    if (has(q, ['skill', 'skills', 'stack', 'tech', 'tools', 'technologies', 'programming', 'framework', 'frameworks'])) return bot(`She builds with ${h(tools.join(', '))}.<br>People skills: ${h(people.join(', '))}.`, [{ label: 'see the toolbox', act: 'go', arg: '#toolbox' }]);
    if (has(q, ['believe', 'beliefs', 'values', 'motto', 'philosophy'])) return bot(`What she believes in:<ol>${beliefs.map(b => `<li>${h(b)}</li>`).join('')}</ol>`, [{ label: 'go there', act: 'go', arg: '.beliefs' }]);
    if (has(q, ['school', 'study', 'studies', 'student', 'university', 'education', 'rca', 'coding academy'])) return bot('She studies <b>Software Development and Embedded Systems</b> at Rwanda Coding Academy.', [{ label: 'about her', act: 'go', arg: '#about' }]);
    if (has(q, ['where', 'location', 'based', 'kigali', 'rwanda', 'live', 'from'])) return bot('She’s in Kigali, Rwanda.');
    if (has(q, ['who', 'about her', 'about aubierge', 'aubierge', 'herself', 'introduce', 'tell me about her'])) return bot('In her own words: “' + about.map(h).join(' ') + '”', [{ label: 'take the tour', act: 'tour', arg: 0 }, { label: 'see her projects', act: 'go', arg: '#work' }]);
    if (has(q, ['search', 'find', 'shortcut', 'jump'])) return bot('Press <b>Ctrl K</b> (or <b>/</b>) anywhere to jump to any project or section.', [{ label: 'open search', act: 'search' }]);
    if (has(q, ['dark', 'light', 'theme', 'mode'])) return bot('Sure, switching the theme.', [{ label: 'switch light / dark', act: 'theme' }]);

    // last resort: look through every story and description for the words asked about
    const words = q.split(' ').filter(w => w.length > 3);
    const scored = projects.map(p => ({ p, n: words.filter(w => norm([p.name, p.desc, p.stack.join(' '), p.story ? Object.values(p.story).join(' ') : ''].join(' ')).includes(w)).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    if (scored.length) { const [html, acts] = projectCard(scored[0].p); return bot('This is the closest thing I know about:<br>' + html, acts); }
    bot('I only know what’s on this site, and I couldn’t find that here. You could ask her directly, or try one of these:', [{ label: 'email her', href: 'mailto:' + email }]);
    chips(START);
  }

  // when someone scrolls back and forth a lot, they may be lost: offer help once
  let dirs = [], lastY = scrollY, lastDir = 0, offered = false;
  addEventListener('scroll', () => {
    const d = Math.sign(scrollY - lastY); lastY = scrollY;
    if (!d || d === lastDir) return; lastDir = d;
    const now = Date.now(); dirs = dirs.filter(t => now - t < 7000); dirs.push(now);
    if (dirs.length >= 5 && !offered && panel.hidden) {
      offered = true; fab.classList.add('nudge'); setTimeout(() => fab.classList.remove('nudge'), 2600);
      window.buddySay && window.buddySay('Lost? Click me and I’ll guide you.', 4000);
    }
  }, { passive: true });
})();
