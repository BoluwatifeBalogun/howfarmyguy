/* The algorithms. No page code in here, so they can be tested on their own. */
(function (root) {
  const DAY = 864e5;

  const SESSIONS = {
    mon: { day: 1, name: 'Check-In Mondays', short: 'Mon', what: 'Emotional and mental check-ins.', line: 'Start the week by saying how you really are.' },
    tue: { day: 2, name: 'Daily Issues', short: 'Tue', what: 'Quotes, affirmations and advice.', line: 'Everyday matters, spoken about plainly.' },
    wed: { day: 3, name: 'Bro Circle', short: 'Wed', what: 'Twitter Spaces or IG Lives, with bros coming to talk.', line: 'Pull up. Talk, or just listen.' },
    thu: { day: 4, name: 'Bro, I Get You', short: 'Thu', what: 'Anonymous Q&A. Your question, answered directly.', line: 'Ask what you cannot ask anywhere else.' },
    fri: { day: 5, name: 'Refuel Friday', short: 'Fri', what: 'Motivation and recharging for the weekend.', line: 'You carried the week. Now refill.' },
    sat: { day: 6, name: 'HFMG Issue', short: 'Sat, Sun', what: 'Light content, quotes and reflections.', line: 'Slow down. Read something good.' }
  };

  /* 1. Day engine: everything runs on Lagos time (UTC+1, no daylight saving). */
  const lagos = now => {
    const d = new Date(now.getTime() + 36e5);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() };
  };
  const sessionFor = wd => Object.keys(SESSIONS).find(k => SESSIONS[k].day === wd) || 'sat';
  const daysUntil = (key, wd) => key === 'sat' && wd === 0 ? 0 : (SESSIONS[key].day - wd + 7) % 7;

  const thirdSunday = (y, m) => 15 + (7 - new Date(Date.UTC(y, m, 15)).getUTCDay()) % 7;
  function nextMensDay(now) {
    const t = lagos(now), today = Date.UTC(t.y, t.m, t.d), all = [];
    for (const y of [t.y, t.y + 1]) all.push(
      ['International Day of the Boy Child', Date.UTC(y, 4, 16)],
      ['Father\u2019s Day', Date.UTC(y, 5, thirdSunday(y, 5))],
      ['International Men\u2019s Day', Date.UTC(y, 10, 19)]);
    const [name, at] = all.filter(a => a[1] >= today).sort((a, b) => a[1] - b[1])[0];
    return { name, date: new Date(at), days: Math.round((at - today) / DAY) };
  }

  /* 2. Check-in matcher: add up the weights, then favour whatever comes soonest. */
  const W = {
    mood: { good: { fri: 1, wed: 1 }, okay: { mon: 1, tue: 1 }, heavy: { mon: 2, thu: 1 } },
    area: {
      work: { fri: 1, wed: 1 }, family: { wed: 1, thu: 1 }, love: { thu: 2, wed: 1 },
      head: { mon: 2, thu: 1 }, body: { mon: 1, thu: 1 }, purpose: { fri: 1, sat: 1, wed: 1 },
      alone: { wed: 2, mon: 1 }, unsaid: { thu: 2, mon: 1 }
    },
    need: { talk: { wed: 3, mon: 2, thu: 1 }, ask: { thu: 4, tue: 1 }, push: { fri: 3, tue: 2, sat: 1 }, rest: { sat: 3, tue: 2, mon: 1 } }
  };
  const SOON = 1.5;
  function match(answer, now) {
    const wd = lagos(now).wd;
    const support = answer.mood === 'heavy' || answer.need === 'now';
    const score = Object.keys(SESSIONS).map(k => {
      let s = SOON * (1 - daysUntil(k, wd) / 7);
      s += (W.mood[answer.mood] || {})[k] || 0;
      s += (W.need[answer.need] || {})[k] || 0;
      for (const a of answer.areas || []) s += (W.area[a] || {})[k] || 0;
      return { key: k, score: s, days: daysUntil(k, wd) };
    }).sort((a, b) => b.score - a.score || a.days - b.days);
    return { support, urgent: answer.need === 'now', best: score[0], score };
  }

  /* 3. Name guard: hides what could point back to a person. */
  const NOT_NAMES = new Set('A An The I In On At So Not Just Very Really Tired Sad Angry Lost Broke Fine Okay Good Trying Scared Afraid Alone Lonely Struggling Stuck Done Confused From Married Single Nigerian Christian Muslim'.split(' '));
  const KIN = 'wife|husband|girlfriend|babe|fianc[e\u00e9]e?|ex|boss|friend|guy|brother|sister|father|mother|dad|mum|mom|son|daughter|uncle|aunt|aunty|cousin|pastor|neighbou?r|roommate|colleague';
  function guard(text) {
    const found = new Set();
    const swap = (label, kind) => { found.add(kind); return label; };
    let t = String(text)
      .replace(/[\w.+-]+@[\w-]+\.[\w.-]*\w/g, () => swap('[email]', 'an email'))
      .replace(/(?:https?:\/\/|www\.)\S+/gi, () => swap('[link]', 'a link'))
      .replace(/(^|[^\w])@[A-Za-z0-9_.]{2,}/g, (m, p) => p + swap('[handle]', 'a handle'))
      .replace(/\+?\d(?:[\s().-]?\d){6,14}/g, () => swap('[number]', 'a number'));
    const name = '([A-Z][a-z\u2019\'-]+(?:\\s+[A-Z][a-z\u2019\'-]+)?)';
    t = t.replace(new RegExp('\\b([Mm]y name is|[Mm]y name\u2019s|[Mm]y name\'s|[Cc]all me|I am|I\'m|I\u2019m|[Ii]m|[Tt]his is)\\s+' + name, 'g'),
      (m, lead, n) => NOT_NAMES.has(n.split(/\s/)[0]) ? m : lead + ' ' + swap('[name]', 'a name'));
    t = t.replace(new RegExp('\\b([Mm]y (?:' + KIN + '),?)\\s+' + name, 'g'),
      (m, lead, n) => NOT_NAMES.has(n.split(/\s/)[0]) ? m : lead + ' ' + swap('[name]', 'a name'));
    return { text: t, found: [...found] };
  }
  const DISTRESS = /\b(kill(?:ing)? my ?self|end(?:ing)? (?:it all|my life|everything)|suicid\w*|(?:want|wanna|ready) (?:to )?die|(?:don.?t|do not|no longer) want to (?:live|be alive|be here|wake up)|hurt(?:ing)? my ?self|self.?harm\w*|no reason to live|better off (?:dead|without me)|tired of (?:life|living))\b/i;
  const distressed = text => DISTRESS.test(text);

  /* 4. Applications status. */
  function applications(cfg, now) {
    const t = +now;
    if (t <= Date.parse(cfg.applyCloses)) return { key: 'open', step: 0, text: 'Director applications are open.' };
    if (t <= Date.parse(cfg.interviewsEnd)) return { key: 'interviews', step: 2, text: 'Director applications have closed. Virtual interviews are on.' };
    if (t < Date.parse(cfg.termBegins)) return { key: 'closed', step: 3, text: 'Director applications and interviews have closed. The term begins January 2027.' };
    return { key: 'term', step: 3, text: 'The 2027 term is under way.' };
  }

  /* 5. Membership call: open until the deadline, counting Lagos days. */
  function membership(cfg, now) {
    const end = new Date(cfg.memberCloses);
    if (!cfg.memberUrl || isNaN(end) || +now > +end) return { open: false };
    const day = d => { const t = lagos(d); return Date.UTC(t.y, t.m, t.d); };
    const days = Math.round((day(end) - day(now)) / DAY), d = new Date(day(end));
    return { open: true, days, date: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '') };
  }

  const api = { membership, SESSIONS, lagos, sessionFor, daysUntil, nextMensDay, match, guard, distressed, applications };
  if (typeof module !== 'undefined') module.exports = api; else root.HFMG = api;
})(this);
