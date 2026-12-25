{
  const H = window.HFMG, CFG = window.HFMG_CONFIG;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } }
  };
  const now = new Date(), today = H.lagos(now), todayKey = H.sessionFor(today.wd);

  /* ---------- Toast, copy, send a How far ---------- */
  let toastT;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* no copy here */ } t.remove(); return ok;
  };
  const howfar = 'How far, my guy? Not small talk. How are you really doing?' + (CFG.siteUrl ? ' ' + CFG.siteUrl : '');
  for (const a of $$('.js-send')) a.href = 'https://wa.me/?text=' + encodeURIComponent(howfar);

  /* ---------- Pages and the scribble transition ---------- */
  const views = ['home', 'check-in', 'week', 'impact', 'next', 'movement'], wipe = $('.wipe');
  let current = 'home', busy = false, pendingMood = null;
  const wanted = () => { const h = location.hash.slice(1); return views.includes(h) ? h : 'home'; };
  function show(v) {
    for (const k of views) $('#v-' + k).hidden = k !== v;
    current = v;
    const el = $('#v-' + v);
    document.title = v === 'home' ? 'How Far My Guy' : el.dataset.title + ' | How Far My Guy';
    for (const a of $$('.panel nav a')) a.toggleAttribute('aria-current', a.hash === '#' + v);
    scrollTo(0, 0);
    if (v === 'check-in') startCheckin();
    if (v === 'home') layoutHero();
    if (v === 'impact') drawCrowd();
    onScroll();
  }
  async function go() {
    const v = wanted();
    if (location.hash === '#main' || busy || (v === current)) return;
    busy = true; closeMenu();
    if (still) show(v);
    else {
      wipe.className = 'wipe on'; void wipe.offsetWidth;
      wipe.classList.add('in'); await wait(660);
      show(v); await wait(120);
      wipe.classList.replace('in', 'out'); await wait(640);
      wipe.className = 'wipe';
    }
    $('#main').focus({ preventScroll: true });
    busy = false; if (wanted() !== current) go();
  }
  addEventListener('hashchange', go);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const v = a.hash.slice(1);
    if (v === current) { e.preventDefault(); closeMenu(); scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }
  });

  /* ---------- Expanding pill ---------- */
  const pill = $('#pill'), menu = $('#menu'), panel = $('#panel');
  function setMenu(open) {
    pill.classList.toggle('open', open); menu.setAttribute('aria-expanded', open);
    $('b', menu).textContent = open ? 'Close' : 'Menu'; panel.inert = !open;
  }
  function closeMenu() { if (pill.classList.contains('open')) setMenu(false); }
  menu.onclick = () => setMenu(!pill.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && pill.classList.contains('open')) { closeMenu(); menu.focus(); } });
  document.addEventListener('pointerdown', e => { if (!pill.contains(e.target)) closeMenu(); });
  for (const a of $$('.panel nav a')) a.onpointerenter = a.onfocus = () => $$('.pics img').forEach(i => i.classList.toggle('on', i.dataset.k === a.dataset.pic));

  /* ---------- Hero: the glasses ---------- */
  const stage = $('.stage'), scene = $('.stage>.scene'), front = $('.scene .front'), glasses = $('.glasses'), eyes = $$('.eye'), nose = $('.nose');
  const copies = eyes.map(e => { const c = scene.cloneNode(true); c.classList.add('seen'); $$('img', c).forEach(i => i.alt = ''); e.append(c); return c; });
  let rest = { x: 0, y: 0, s: 60, gap: 90 }, big = 100, pos = { x: 0, y: 0, m: 0 }, aim = null, raf = 0, sw = 0, sh = 0;
  function layoutHero() {
    if (current !== 'home') return;
    sw = stage.offsetWidth; sh = stage.offsetHeight;
    const w = front.offsetWidth, x = front.offsetLeft, y = front.offsetTop;
    rest = { x: x + w * .58, y: y + w * .268, s: w * .104, gap: w * .13 };
    big = Math.max(rest.s * 1.7, Math.min(sw * .34, 230));
    copies.forEach(c => { c.style.width = sw + 'px'; c.style.height = sh + 'px'; });
    if (!aim) { pos.x = rest.x; pos.y = rest.y; pos.m = 0; }
    draw();
  }
  function draw() {
    const s = rest.s + (big - rest.s) * pos.m, h = s * .84, gap = rest.gap + (big * 1.16 - rest.gap) * pos.m;
    glasses.style.setProperty('--rim', (s * .09) + 'px');
    [-1, 1].forEach((d, i) => {
      const x = pos.x + d * gap / 2 - s / 2, y = pos.y - h / 2;
      eyes[i].style.cssText = `width:${s}px;height:${h}px;transform:translate3d(${x}px,${y}px,0)`;
      copies[i].style.transform = `translate3d(${-x}px,${-y}px,0)`;
    });
    nose.style.cssText = `width:${gap - s}px;height:${s * .1}px;transform:translate3d(${pos.x - (gap - s) / 2}px,${pos.y - s * .12}px,0)`;
  }
  function tick() {
    const t = aim || rest, m = aim ? 1 : 0, k = .14;
    pos.x += (t.x - pos.x) * k; pos.y += (t.y - pos.y) * k; pos.m += (m - pos.m) * k;
    draw();
    raf = Math.abs(t.x - pos.x) + Math.abs(t.y - pos.y) + Math.abs(m - pos.m) * 100 > .5 ? requestAnimationFrame(tick) : 0;
  }
  const lookAt = p => { aim = p; if (still) { const t = aim || rest; pos = { x: t.x, y: t.y, m: aim ? 1 : 0 }; draw(); } else if (!raf) raf = requestAnimationFrame(tick); };
  let touched = false, back;
  const point = e => {
    if (e.target.closest('a')) return lookAt(null);
    touched = true; $('#hint').classList.add('gone'); clearTimeout(back);
    const r = stage.getBoundingClientRect(), z = r.width / sw || 1;
    lookAt({ x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z });
    if (e.pointerType !== 'mouse') back = setTimeout(() => lookAt(null), 1500);
  };
  stage.addEventListener('pointermove', point); stage.addEventListener('pointerdown', point);
  stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lookAt(null); });
  new ResizeObserver(layoutHero).observe(stage); new ResizeObserver(layoutHero).observe(front);
  addEventListener('load', layoutHero);
  $$('.man').forEach(i => i.complete || i.addEventListener('load', layoutHero));
  // One look around on arrival, so people know the glasses move.
  if (!still) setTimeout(async () => {
    const step = async p => { if (!touched && current === 'home' && scrollY < 80) { lookAt(p); await wait(1050); } };
    await step({ x: sw * .8, y: sh * .36 }); await step({ x: sw * .24, y: sh * .24 });
    if (!touched) lookAt(null);
  }, 2700);

  /* ---------- Word by word reveal ---------- */
  const rev = $('[data-words]');
  for (const n of [...rev.childNodes]) if (n.nodeType === 3) {
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(w => { if (/\S/.test(w)) { const s = document.createElement('span'); s.textContent = w; f.append(s); } else f.append(w); });
    n.replaceWith(f);
  }
  const words = [...rev.children];

  /* ---------- Everything tied to scroll ---------- */
  const cards = $$('.card'), tall = $$('#tall svg'), foot = $('#tall');
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  let queued = false;
  function onScroll() {
    queued = false; const vh = innerHeight;
    if (current === 'home') {
      const p = still ? 0 : clamp(scrollY / (vh * .6));
      stage.style.transform = p ? `scale(${1 - p * .1})` : ''; stage.style.borderRadius = p * 48 + 'px';
      const r = rev.getBoundingClientRect(), q = still ? 1 : clamp((vh * .86 - r.top) / (r.height + vh * .3));
      words.forEach((w, i) => w.classList.toggle('lit', i / words.length < q));
      if (!still) cards.forEach((c, i) => {
        const n = cards[i + 1]; if (!n) return;
        const d = clamp(1 - (n.getBoundingClientRect().top - 40) / (vh * .8)); c.style.transform = `scale(${1 - d * .06})`;
      });
    }
    const f = foot.getBoundingClientRect(), seen = still ? 1 : clamp((vh - f.top) / (f.height * .95));
    tall.forEach((s, i) => s.style.setProperty('--s', .16 + .84 * clamp(seen * 1.5 - i * .25)));
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  tall.forEach(s => s.addEventListener('pointerdown', () => s.classList.toggle('on')));

  /* ---------- Side scrollers ---------- */
  const slide = (box, d) => box.scrollBy({ left: d * (box.children[0].offsetWidth + 16), behavior: still ? 'auto' : 'smooth' });
  for (const b of $$('[data-scroll]')) b.onclick = () => slide($(b.dataset.scroll), +b.dataset.dir);
  for (const s of $$('.snap')) s.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(s, d); } });

  /* ---------- Home bits ---------- */
  const S = H.SESSIONS, keys = Object.keys(S);
  $('#miniweek').innerHTML = keys.map(k => `<li${k === todayKey ? ' class="now"' : ''}><span>${S[k].name}</span><span>${k === todayKey ? 'Today' : S[k].short}</span></li>`).join('');
  const md = H.nextMensDay(now);
  $('#cd-n').textContent = md.days || 'Now';
  $('#cd-t').textContent = md.days ? `${md.days === 1 ? 'day' : 'days'} to ${md.name}, ${md.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}` : `Today is ${md.name}`;
  $('#marq').innerHTML = [0, 1, 2, 3].map(() => ['Honesty', 'Brotherhood', 'Empathy', 'Value', 'Building consistency'].map(v => `<span>${v}</span>`).join('')).join('');

  /* ---------- Check in ---------- */
  const MOODS = [['good', 'I dey. I’m good.'], ['okay', 'Managing.'], ['heavy', 'Not good, honestly.']];
  const AREAS = [['work', 'Work or money'], ['family', 'Family'], ['love', 'Love'], ['head', 'My own head'], ['body', 'My body'], ['purpose', 'Purpose'], ['alone', 'Feeling alone'], ['unsaid', 'I can’t say it yet']];
  const NEEDS = [['talk', 'To talk with other guys'], ['ask', 'To ask something without my name on it'], ['push', 'A push to keep going'], ['rest', 'Something light. I need to breathe.'], ['now', 'I need someone right now']];
  const HEAR = { good: 'Love that for you, my guy.', okay: 'Managing is still carrying. We hear you.', heavy: 'Thank you for saying it. That is not weakness.' };
  const SMALL = {
    work: 'Write down the one work or money thing that is loudest. Just one. Leave the rest for tomorrow.',
    family: 'Pick one person at home and send one honest line. It does not have to fix anything.',
    love: 'Before you reply or explain, name what you feel in one word.',
    head: 'Say what is in your head out loud, even to an empty room. It gets smaller outside.',
    body: 'If something in your body worries you, book the check-up you have been postponing.',
    purpose: 'Think of the last time you felt useful. Do a small version of it this week.',
    alone: 'Send one guy a “How far?” today. He may need it as much as you.',
    unsaid: 'You do not have to name it yet. Turning up is enough for today.',
    none: 'Ask one guy how he is really doing today, then wait for the real answer.'
  };
  const supportHTML = lead => `<h3>Talk to someone now</h3><p>${lead}</p><ul>
    <li><a href="tel:08008002000"><span>Safe Place Nigeria, free, 24 hours</span><b>0800 800 2000</b></a></li>
    <li><a href="tel:08000787746"><span>SURPIN, free, 24 hours</span><b>0800 078 7746</b></a></li>
    <li><a href="tel:112"><span>In danger right now</span><b>112</b></a></li></ul>
    <p class="soft" style="margin-top:12px">These numbers are for Nigeria. Elsewhere, call your local emergency number.</p>`;
  const ci = $('#ci'); let ans, stepN;
  const moodBtns = MOODS.map(([k, t]) => `<button type="button" data-mood="${k}">${t}</button>`).join('');
  $('#homeMoods').innerHTML = moodBtns;
  $('#homeMoods').onclick = e => { const b = e.target.closest('button'); if (b) { pendingMood = b.dataset.mood; location.hash = 'check-in'; } };

  function startCheckin() { ans = { mood: pendingMood, areas: [], need: null }; stepN = pendingMood ? 1 : 0; pendingMood = null; paint(); }
  function paint(focus) {
    $$('#prog i').forEach((p, i) => p.classList.toggle('on', i <= stepN));
    if (stepN === 0) ci.innerHTML = `<div class="step"><h1 tabindex="-1">How far, my guy?</h1><p>The real answer. Nobody else sees this.</p><div class="opts tall">${moodBtns}</div></div>`;
    if (stepN === 1) ci.innerHTML = `<div class="step"><h1 tabindex="-1">${ans.mood === 'good' ? 'What’s on your mind?' : 'What’s sitting on you?'}</h1><p>${HEAR[ans.mood]} Pick up to three.</p>
      <div class="opts">${AREAS.map(([k, t]) => `<button type="button" data-area="${k}" aria-pressed="${ans.areas.includes(k)}">${t}</button>`).join('')}</div>
      <div class="nav2"><button class="btn dark" type="button" data-next>${ans.areas.length ? 'Next' : 'Skip this'}</button><button class="btn out2" type="button" data-back>Back</button></div></div>`;
    if (stepN === 2) ci.innerHTML = `<div class="step"><h1 tabindex="-1">What would help?</h1><div class="opts tall">${NEEDS.map(([k, t]) => `<button type="button" data-need="${k}">${t}</button>`).join('')}</div>
      <div class="nav2"><button class="btn out2" type="button" data-back>Back</button></div></div>`;
    if (stepN === 3) result();
    if (focus) { scrollTo(0, 0); $('.step h1', ci)?.focus({ preventScroll: true }); }
    paintLog();
  }
  function result() {
    const r = H.match(ans, new Date()), s = S[r.best.key];
    const when = r.best.days === 0 ? 'Today' : r.best.days === 1 ? 'Tomorrow' : 'This ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][s.day];
    const help = r.support ? `<div class="support">${supportHTML(r.urgent ? 'You asked for someone, and these people pick up. If you can, also call one person you trust and tell them to stay on the line.' : 'If it feels too heavy to carry, or you might hurt yourself, please call. You do not need the right words.')}</div>` : '';
    ci.innerHTML = `<div class="step"><h1 tabindex="-1">${r.urgent ? 'You are not alone in this' : ans.mood === 'heavy' ? 'We see you' : ans.mood === 'good' ? 'Good to see you' : 'You turned up'}</h1>${r.urgent ? '' : `<p>${HEAR[ans.mood]}</p>`}${help}
      <div class="res"><small>${r.urgent ? 'And when you are ready' : 'Your next stop'}: ${when}</small><h3>${s.name}</h3><p>${s.what} ${s.line}</p>${r.urgent ? '' : `<hr><p><b>One small thing.</b> ${SMALL[ans.areas[0] || 'none']}</p>`}</div>
      <div class="nav2"><a class="btn dark" href="#week">${r.best.key === 'thu' ? 'Write my question' : 'See the week'}</a><a class="btn out2" href="https://wa.me/?text=${encodeURIComponent(howfar)}">Send a How far</a><button class="btn out2" type="button" data-again>Start again</button></div></div>`;
  }
  const dayId = d => { const t = H.lagos(d); return `${t.y}-${t.m + 1}-${t.d}`; };
  function paintLog() {
    const days = store.get('hfmg-days') || [], out = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); out.push(`<li class="${days.includes(dayId(d)) ? 'did' : ''}">${'SMTWTFS'[H.lagos(d).wd]}</li>`); }
    const n = out.filter(x => x.includes('did')).length;
    $('#log').innerHTML = n ? `<ol aria-hidden="true">${out.join('')}</ol><span>${n === 1 ? 'You checked in once' : `You checked in on ${n} days`} this past week. Only the days are kept, on this phone.</span><button type="button" id="wipeLog">Clear</button>` : '';
  }
  $('#log').onclick = e => { if (e.target.id === 'wipeLog') { store.del('hfmg-days'); paintLog(); } };
  ci.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mood) { ans.mood = d.mood; stepN = 1; paint(1); }
    else if (d.area) {
      const i = ans.areas.indexOf(d.area);
      if (i >= 0) ans.areas.splice(i, 1); else if (ans.areas.length < 3) ans.areas.push(d.area); else return toast('Three is enough for today');
      b.setAttribute('aria-pressed', i < 0); $('[data-next]', ci).textContent = ans.areas.length ? 'Next' : 'Skip this';
    }
    else if (d.need) {
      ans.need = d.need; stepN = 3;
      const id = dayId(new Date()), days = (store.get('hfmg-days') || []).filter(x => x !== id); store.set('hfmg-days', [...days, id].slice(-7));
      paint(1);
    }
    else if ('next' in d) { stepN = 2; paint(1); }
    else if ('back' in d) { stepN--; paint(1); }
    else if ('again' in d) { startCheckin(); paint(1); }
  };

  /* ---------- The week ---------- */
  $('#wk-h').textContent = today.wd === 0 || today.wd === 6 ? 'It’s the weekend. HFMG Issue.' : `Today is ${S[todayKey].name}`;
  $('#fold').innerHTML = keys.map(k => { const s = S[k], d = H.daysUntil(k, today.wd); return `<article data-k="${k}" class="${k === todayKey ? 'today' : ''}"><button type="button" aria-expanded="false"><b>${s.short}</b><span>${s.name}</span></button><div class="body"><h2>${s.name}</h2><p>${s.what}</p><p>${s.line}</p><strong>${d === 0 ? 'On today' : d === 1 ? 'Tomorrow' : `In ${d} days`}</strong></div></article>`; }).join('');
  const openDay = k => $$('#fold article').forEach(a => { const on = a.dataset.k === k; a.classList.toggle('on', on); $('button', a).setAttribute('aria-expanded', on); });
  for (const a of $$('#fold article')) { $('button', a).onclick = () => openDay(a.dataset.k); a.onpointerenter = e => { if (e.pointerType === 'mouse') openDay(a.dataset.k); }; }
  openDay(todayKey);

  /* ---------- Anonymous question ---------- */
  const box = $('#askText'), note = $('#askNote'), go2 = $('#askGo'), linked = /^https:\/\//.test(CFG.askUrl);
  let clean = '';
  $('#askHelp').innerHTML = supportHTML('What you wrote sounds heavy, and it matters now, not on Thursday. Please call one of these people.');
  if (linked) { go2.href = CFG.askUrl; go2.hidden = $('#askNgl').hidden = false; $('#askBtn').hidden = true; }
  else note.textContent = 'The team’s anonymous box is not linked here yet. For now, copy your cleaned question. A direct message to @howfarmyguy_ will show your account name.';
  box.oninput = () => {
    const g = H.guard(box.value.trim()); clean = g.text;
    $('#askOut').innerHTML = clean ? esc(clean).replace(/\[(name|number|email|handle|link)\]/g, '<mark>$1 hidden</mark>') : 'Your question will show here, cleaned up.';
    $('#askFound').textContent = g.found.length ? `We hid ${g.found.join(', ')}. Read it once more in case we missed something.` : clean ? 'Read it once more. We can miss a name.' : '';
    $('#askHelp').hidden = !H.distressed(box.value);
  };
  $('#askOutH').textContent = 'Your question, cleaned up';
  $('#askForm').onsubmit = async e => {
    e.preventDefault();
    if (!clean) { note.textContent = 'Write your question first.'; box.focus(); return; }
    const ok = await copy(clean);
    note.textContent = ok ? 'Copied. Your cleaned question is ready to paste.' : 'Copy did not work here. Press and hold the cleaned text above to copy it.';
  };
  // A plain link, so the new tab always opens. The copy starts in the same tap.
  go2.onclick = e => {
    if (!clean) { e.preventDefault(); note.textContent = 'Write your question first.'; box.focus(); return; }
    copy(clean).then(ok => { note.textContent = ok ? 'Copied. Paste it on NGL and send.' : 'Copy did not work here. Press and hold the cleaned text above to copy it.'; });
  };

  /* ---------- Impact ---------- */
  const IM = window.HFMG_IMPACT, crowd = $('#crowd'), seats = IM.reach.reduce((a, r) => a + r.n, 0);
  $('#proof').innerHTML = [...IM.reach, { show: String(IM.volunteers), text: 'volunteers who showed up' }].map(r => `<li><b data-n="${esc(r.show)}">${esc(r.show)}</b>${esc(r.text)}</li>`).join('');
  $('#reach').innerHTML = IM.reach.map(r => `<button type="button" data-k="${r.key}" aria-pressed="false"><b>${esc(r.show)}</b>${esc(r.text)}</button>`).join('');
  $('#crowdNote').textContent = `At least ${seats} places filled, with ${IM.volunteers} volunteers behind them. Someone who came twice is counted twice.`;
  crowd.setAttribute('aria-label', `${seats} pairs of glasses, one for each place filled: ` + IM.reach.map(r => `${r.show} ${r.text}`).join(', '));
  let crowdCols = 0;
  function drawCrowd() {
    const w = crowd.clientWidth; if (!w) return;
    const cols = Math.max(15, Math.min(33, Math.round(w / 34))); if (cols === crowdCols) return; crowdCols = cols;
    const rows = Math.ceil(seats / cols); let i = 0;
    crowd.setAttribute('viewBox', `0 0 ${cols * 24} ${rows * 17}`);
    crowd.innerHTML = IM.reach.map(r => `<g class="k-${r.key}" data-k="${r.key}">` + Array.from({ length: r.n }, () => { const x = i % cols * 24 + 2, y = Math.floor(i / cols) * 17 + 4; i++; return `<path style="--d:${(i % 23) * 40}ms" d="M${x + 2.5} ${y}h4a2.5 2.5 0 0 1 2.5 2.5v.6h2v-.6a2.5 2.5 0 0 1 2.5-2.5h4a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.5h-4a2.5 2.5 0 0 1-2.5-2.5v-1h-2v1a2.5 2.5 0 0 1-2.5 2.5h-4a2.5 2.5 0 0 1-2.5-2.5v-3a2.5 2.5 0 0 1 2.5-2.5z"/>`; }).join('') + '</g>').join('');
  }
  new ResizeObserver(drawCrowd).observe(crowd);
  $('#reach').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true';
    $$('#reach button').forEach(x => x.setAttribute('aria-pressed', on && x === b)); crowd.dataset.pick = on ? b.dataset.k : '';
  };
  const ART = {
    call: a => `<div class="a-call"><i></i><i></i><i></i><h4>${esc(a.title)}</h4><p>${esc(a.sub)}</p></div>`,
    book: a => `<div class="a-book"><h4>${esc(a.title)}</h4><p>${esc(a.sub)}</p></div>`,
    tests: a => `<div class="a-tests"><h4>${esc(a.title)}</h4><ul>${a.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`
  };
  const pic = p => `<img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy">`;
  $('#events').innerHTML = IM.events.map((v, i) => {
    const d = new Date(v.date + 'T12:00:00Z'), f = o => d.toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
    return `<article class="ev k-${v.key}"><div class="ev-art">${v.photos.length ? pic(v.photos[0]) : ART[v.art.type](v.art)}</div><div class="ev-txt">
      <p class="when"><b>${f({ day: 'numeric' })}</b><span>${f({ month: 'long' })}<br>${f({ year: 'numeric' })}</span></p>
      <h3>${esc(v.name)}</h3><p class="where">${esc(v.place)}</p>${v.story.map(t => `<p>${esc(t)}</p>`).join('')}
      <dl>${v.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
      ${v.photos.length > 1 ? `<div class="shots snap" id="shots-${i}" tabindex="0" aria-label="Photos from ${esc(v.name)}"><div class="tile">${ART[v.art.type](v.art)}</div>${v.photos.slice(1).map(pic).join('')}</div>${v.credit ? `<p class="soft credit">${esc(v.credit)}</p>` : ''}` : ''}</article>`;
  }).join('');
  $('#handsH').textContent = `${IM.partners.length} partners made it possible`;
  $('#partners').innerHTML = IM.partners.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('');
  // Numbers count up the first time they come into view. The real figure is always in the page first.
  if (!still) {
    const ticker = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) {
      ticker.unobserve(e.target); const b = e.target, end = b.dataset.n, n = parseInt(end, 10), t0 = performance.now();
      const run = t => { const p = clamp((t - t0) / 1100); b.textContent = p < 1 ? Math.round(n * (1 - (1 - p) ** 4)) : end; if (p < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
    } }, { threshold: .6 });
    for (const b of $$('#proof b')) ticker.observe(b);
  }

  /* ---------- Membership ---------- */
  const mb = H.membership(CFG, now);
  if (mb.open) {
    for (const e of $$('.js-member')) e.hidden = false;
    $('#mb-n').textContent = mb.days || 'Today';
    $('#mb-t').textContent = mb.days ? `${mb.days === 1 ? 'day' : 'days'} left. Closes ${mb.date}.` : 'Last day. Closes at midnight.';
    $('#memberBtn').href = CFG.memberUrl;
    const TEAMS = ['Finance and Partnerships', 'People and Community', 'Programmes and Impact', 'Publicity, Relations and Communications', 'Research, Advocacy and Policy', 'Editorial Board', 'Creative Team'];
    let mine = [];
    $('#teams').innerHTML = TEAMS.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="false"><span>${t}</span><em></em></button>`).join('');
    const showTeams = () => {
      for (const b of $$('#teams button')) { const n = mine.indexOf(+b.dataset.i); b.setAttribute('aria-pressed', n >= 0); $('em', b).textContent = ['Primary', 'Secondary'][n] || ''; }
      $('#teamNote').textContent = mine.length === 2 ? `Primary: ${TEAMS[mine[0]]}. Secondary: ${TEAMS[mine[1]]}.` : mine.length ? 'Good. Now tap your secondary team.' : 'Your first tap is your primary team.';
    };
    $('#teams').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (mine.includes(i)) mine = mine.filter(x => x !== i); else if (mine.length < 2) mine.push(i); else return toast('Two teams only. Tap one to remove it.');
      showTeams();
    };
    showTeams();
  }

  /* ---------- 2027 ---------- */
  const float = $('#float'); let fx = 0, fy = 0, tx = 0, ty = 0, fr = 0;
  const drift = () => { fx += (tx - fx) * .16; fy += (ty - fy) * .16; float.style.transform = `translate3d(${fx}px,${fy}px,0) rotate(${clamp((tx - fx) * .06, -9, 9)}deg)`; fr = Math.abs(tx - fx) + Math.abs(ty - fy) > .5 ? requestAnimationFrame(drift) : 0; };
  $('#big').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = Math.min(e.clientX + 24, innerWidth - 260); ty = e.clientY - 150; if (!fr) fr = requestAnimationFrame(drift); });
  for (const l of $$('#big li')) l.onpointerenter = e => { if (e.pointerType === 'mouse') { float.src = `img/${l.dataset.img}.webp`; float.style.opacity = 1; } };
  $('#big').onpointerleave = () => { float.style.opacity = 0; };

  const ROLES = [
    ['Operations and Administration', 'Keeps HFMG running smoothly and deputises for the President day to day.', 'Coordinates logistics across all teams', 'Builds the systems and tools we work with', 'Leads registration and internal policies'],
    ['Secretariat (General Secretary)', 'Keeps HFMG’s records, meetings and official communication in order.', 'Takes minutes and keeps official records', 'Handles letters and correspondence', 'Schedules meetings and tracks decisions'],
    ['Finance', 'Looks after HFMG’s money with integrity and transparency.', 'Prepares annual and event budgets', 'Tracks income, spending and receipts', 'Reports quarterly to leaders and partners'],
    ['People and Community', 'Cares for the people inside HFMG and the community around it.', 'Recruits, onboards and celebrates volunteers', 'Grows and moderates Bro Circle groups', 'Owns safeguarding and referral pathways'],
    ['Programmes and Impact', 'Turns vision into programmes, and leads every event team lead.', 'Delivers the 2027 programme calendar', 'Appoints and supervises event team leads', 'Measures and reports our impact'],
    ['Partnerships and Resource Mobilisation', 'Brings in the partners, sponsors and resources behind our work.', 'Builds partner and sponsor relationships', 'Writes proposals and grant applications', 'Secures funding, venues and in-kind support'],
    ['Communications and Public Relations', 'Owns HFMG’s public voice and reputation.', 'Runs the @howfarmyguy_ platforms', 'Leads campaigns, press and announcements', 'Grows and engages our audience'],
    ['Creative Director', 'Owns how HFMG looks, on every flyer, video and stage.', 'Leads design, photography and video', 'Keeps every piece true to the brand', 'Builds and leads the creative team'],
    ['Editor-in-Chief', 'Owns HFMG’s words, and the voice men relate to.', 'Runs the content calendar', 'Edits posts, articles and the magazine', 'Leads our writers and contributors'],
    ['Research, Advocacy and Policy', 'Grounds our work in evidence and speaks up for men.', 'Researches issues facing men in Nigeria', 'Evaluates the impact of our programmes', 'Leads advocacy and position papers']
  ];
  $('#roles').innerHTML = ROLES.map(([n, d, ...l]) => `<article><h3>${n}</h3><p>${d}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('');
  $('#roles').addEventListener('pointermove', e => { const c = e.target.closest('article'); if (!c || e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); });
  const app = H.applications(CFG, now);
  $('#appText').textContent = app.text;
  $('#steps').innerHTML = [['Apply online', 'By 13 December 2026'], ['Shortlisting', 'Every application reviewed'], ['Virtual interview', '14 to 20 December 2026'], ['Term begins', 'January 2027']]
    .map(([a, b], i) => `<li class="${i < app.step ? 'done' : i === app.step ? 'cur' : ''}"${i === app.step ? ' aria-current="step"' : ''}><b>${a}</b>${b}</li>`).join('');
  if (app.key === 'open') { const b = $('#applyBtn'); b.hidden = false; b.href = CFG.applyUrl; }

  /* ---------- Logo parts ---------- */
  const PARTS = {
    glasses: 'Vision, hope, insight and clarity. The part you notice first, because being seen clearly is the point.',
    man: 'Every man. The modern, often overlooked individual navigating life’s pressure. Simple features, so any guy can find himself in him.',
    box: 'Community. A structured space where men are safe, seen and supported.',
    shirt: 'Responsibility, maturity and professionalism. The capacity-building side of the movement.'
  };
  $('#lgTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#lgTabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lg').dataset.on = b.dataset.p; $('#lgText').textContent = PARTS[b.dataset.p]; };

  /* ---------- Start ---------- */
  if (wanted() !== 'home' || still) document.documentElement.classList.add('no-intro');
  show(wanted());
}
