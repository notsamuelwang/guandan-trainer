'use strict';
const $ = (id) => document.getElementById(id),
  app = $('app'),
  sheet = $('sheet');
const glyph = {
  play: 'M6 4l13 8-13 8z',
  learn: 'M12 6Q6 2 2 5v14q4-3 10 0 6-3 10 0V5q-4-3-10 1v13',
  history: 'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l3 2',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
  tune: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
  bulb: 'M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9M9 21h6',
  layers: 'M12 3l10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  trophy: 'M6 3h12v6a6 6 0 0 1-12 0zM6 6H2a6 6 0 0 0 5 6M18 6h4a6 6 0 0 1-5 6M12 15v6M7 21h10',
  calendar: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
  info: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 11v6m0-10v.5',
  star: 'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
  shuffle: 'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
  check: 'M4 12l5 5L20 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  eye: 'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  flag: 'M5 22V3c5-4 9 5 15 1v10c-6 4-10-5-15-1',
  spark: 'M11 4q1 9 9 9-8 0-9 9-1-9-9-9 8 0 9-9M19 2v6m-3-3h6',
  flip: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  chart: 'M4 20v-5M10 20V9M16 20V4M22 20H2',
  link: 'M9 15l6-6M12 6l2-2a4 4 0 0 1 6 6l-3 3M7 11l-3 3a4 4 0 0 0 6 6l2-2',
  pause: 'M8 5v14M16 5v14',
  save: 'M6 3h12v18l-6-4-6 4z',
  sort: 'M3 5h18M3 12h12M3 19h7',
};
const ic = (id, fill = false) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" ${fill ? 'style="fill:currentColor"' : ''}><path d="${glyph[id]}"/></svg>`;
const btn = (a, v, c = '', more = '') => `<button data-act="${a}" class="${c}" ${more}>${v}</button>`;
const circle = (a, i, label, more = '') =>
  btn(a, ic(i), 'round', `aria-label="${label}" title="${label}" ${more}`);
const toggle = (k, label, icon, detail = '') =>
  btn(
    'toggle:' + k,
    `<span class="flex">${ic(icon)}<span>${label}${detail ? '<small>' + detail + '</small>' : ''}</span></span><span class="toggle"></span>`,
    'row opt',
    `role="switch" aria-checked="${!!pref[k]}"`,
  );
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt() + ';');
const seg = (a, list, key) =>
  `<div class="switch">${Object.entries(list)
    .map(([v, t]) => btn(a + ':' + v, t, '', `aria-pressed="${v === String(key)}"`))
    .join('')}</div>`;
const row = (a, ico, h, sub, tail = '') =>
  btn(
    a,
    `${ico ? '<span class="tile">' + ic(ico) + '</span>' : ''}<span class="grow">${h}<small>${sub}</small></span>${tail}${ic('next')}`,
    'listing',
  );
const ranks = '2 3 4 5 6 7 8 9 10 J Q K A SJ BJ'.split(' '),
  suits = '♠♥♣♦',
  kinds = [
    'Pass',
    'Single',
    'Pair',
    'Triple',
    'Full house',
    'Straight',
    'Three pairs',
    'Two triples',
    'Bomb',
    'Straight flush',
    'Joker bomb',
    'Return',
  ];
const modes = { single: 'Single Hand', full: 'Full Game', puzzle: 'Puzzles' };
const topics = {
  lead: ['Opening leads', 'Find a first play from 27 cards.', 'flag'],
  finish: ['Endgames', 'Plan a route out with nine cards or fewer.', 'trophy'],
  bomb: ['Bomb timing', 'Spend a bomb or keep it in reserve.', 'spark'],
  pass: ['Play or pass', 'Decide when to take the lead.', 'flip'],
  partner: ['Partner play', 'Respond when your partner leads the trick.', 'profile'],
  wild: ['Wildcards', 'Find a use for the heart level card.', 'star'],
};
topics.shape = ['Hand planning', 'Break a hand into groups.', 'layers'];
const keys = Object.keys(library),
  allIDs = keys.flatMap((k) => library[k].map((_, i) => k + '-' + i));
const { Table, same, rk, rel } = GD,
  rand = (n) => Math.floor(Math.random() * n),
  seed = () => 1 + rand(2147483646);
const day = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
const read = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem('guan1-' + k)) ?? f;
  } catch {
    return f;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem('guan1-' + k, JSON.stringify(v));
    return true;
  } catch {
    toast('Device storage full. Export your history.');
    return false;
  }
};
let pref = {
  lv: 0,
  mode: 'single',
  coach: true,
  sound: true,
  touch: true,
  speed: 740,
  auto: false,
  sort: 'rank',
  name: 'Guest',
  ...read('settings', {}),
};
let records = read('records', []),
  saved = read('bookmarks', []),
  tab = 'play',
  view = 'home',
  windowSize = '25',
  historyType = 'all',
  toastTimer,
  ctx,
  timer;
let table,
  me = 0,
  selected = [],
  hinted = false,
  attempt,
  series,
  notes = [],
  feedback,
  chosen,
  review,
  turnStart,
  sortBy = pref.sort,
  topic = 'mixed',
  mode = pref.mode,
  dialogName = '',
  histLimit = 25,
  reviewBoard = false;
function savePref() {
  pref.mode = mode;
  write('settings', pref);
}
function toast(txt) {
  clearTimeout(toastTimer);
  $('toast').textContent = txt;
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 2200);
}
function fx(kind = 'tap') {
  if (pref.touch) {
    window.webkit?.messageHandlers?.trainerFeedback?.postMessage(
      { tap: 'tile', play: 'good', end: 'finish', bad: 'bad' }[kind],
    );
    if (kind !== 'tap') navigator.vibrate?.(14);
  }
  if (!pref.sound) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    ({ tap: [580], play: [392, 587], end: [494, 622, 740, 988], bad: [240, 190] })[kind].forEach(
      (f, i) => {
        const o = ctx.createOscillator(),
          v = ctx.createGain(),
          t = ctx.currentTime + i * 0.07;
        o.frequency.value = f;
        v.gain.setValueAtTime(0.0001, t);
        v.gain.exponentialRampToValueAtTime(0.046, t + 0.006);
        v.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'tap' ? 0.072 : 0.29));
        o.connect(v).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.32);
      },
    );
  } catch {}
}
function modal(title, content, name = '') {
  dialogName = name;
  sheet.innerHTML = `<div class="row"><h2 id="dialog-title">${title}</h2>${circle('close', 'close', 'Close')}</div>${content}`;
  sheet.setAttribute('aria-labelledby', 'dialog-title');
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function close() {
  if (sheet.open) sheet.close();
  dialogName = '';
}
function settings() {
  modal(
    'Settings',
    `<div class="stack"><label class="small">Player name<input id="name" class="field" maxlength="20" value="${esc(pref.name)}"></label>
 <div>${toggle('coach', 'Coach', 'bulb') + toggle('sound', 'Sound', 'sound') + toggle('touch', 'Haptics', 'spark', 'On supported devices') + toggle('auto', 'Auto-pass', 'flip', 'Only when there’s no legal reply')}</div>
 <div class="stack"><b>Bot speed</b>${seg('speed', { 125: 'Fast', 740: 'Normal', 1400: 'Slow' }, pref.speed)}</div>
 ${btn('help', ic('info') + ' How to play', 'secondary')}${btn('close', 'Done', 'primary')}</div>`,
    'settings',
  );
}
function help() {
  modal(
    'How to play',
    `<p class="muted" style="margin-bottom:14px">You and the player across from you are a team. Get one of you out first, then help the other finish as early as possible.</p>` +
      [
        [
          'Playing a turn',
          'Tap or slide across cards, then press Play. Lead with any legal group. To respond, beat the same pattern or use a bomb. You can pass and still play later in the trick. Once all others pass, the last player to play leads again. If that player went out, their partner takes the lead when still active.',
        ],
        [
          'Ranks and wildcards',
          'The level ranks above an ace, below the small and big jokers. The two hearts of that rank are wild in groups, except for jokers. Runs use natural ranks. An ace can be low or high. Gold outlines mark level cards. A star marks a wild.',
        ],
        [
          'Card combinations',
          'Play a single, pair, triple, full house (triple and pair), five-card straight, three consecutive pairs, or two consecutive triples. A full house is ranked by its triple. If a selection has more than one meaning, choose when you play.',
        ],
        [
          'Bombs',
          'From weakest to strongest, four of a kind, five of a kind, straight flush, six to ten of a kind, then all four jokers. Within a size, higher ranks win.',
        ],
        [
          'Hand or game',
          'One hand starts with 27 cards each. The team finishing first wins 3 levels for first and second, 2 for first and third, or 1 for first and fourth. A full game starts at 2. Win a hand on your team’s A with your partner second or third to pass A. Three failed attempts reset that team to 2.',
        ],
        [
          'Tribute',
          'After the first hand, the last finisher gives their strongest non-wild card to the winner. If partners finish first and second, both opponents pay. Two big jokers on the paying side can cancel tribute under the table rules. Gifts are automatic. Pick a non-wild return of 10 or lower when prompted.',
        ],
        [
          'Reading the coach',
          'The v6 Guandan Lab model ranks moves from your hand and public information. It estimates team value for this hand. Small gaps count as close calls. Ratings are training feedback, not proven wins or exact probabilities. Hints and retries are kept separate from first-attempt stats.',
        ],
      ]
        .map(([a, b], i) => `<details ${i ? '' : 'open'}><summary>${a}</summary><p>${b}</p></details>`)
        .join('') +
      btn('close', 'Got it', 'primary wide'),
  );
}
function header() {
  return `<header>${circle('settings', 'tune', 'Settings')}<nav>${['play', 'learn', 'history', 'profile'].map((v) => btn('tab:' + v, ic(v) + (v[0].toUpperCase() + v.slice(1)), '', `aria-pressed="${v === tab}"`)).join('')}</nav>${circle('toggle:sound', pref.sound ? 'sound' : 'mute', pref.sound ? 'Mute sound' : 'Enable sound')}</header>`;
}
function lobby() {
  let save = mode !== 'puzzle' && read(mode, null);
  let pick =
    mode === 'single'
      ? `<div class="row opt"><span class="flex">${ic('layers')}Level</span><span class="step">${btn('level:-1', ic('back'), '', 'aria-label="Previous level"')}<select id="level" aria-label="Choose level">${ranks
          .slice(0, 13)
          .map((r, i) => `<option value="${i}" ${pref.lv === i ? 'selected' : ''}>${r}</option>`)
          .join('')}</select>${btn('level:1', ic('next'), '', 'aria-label="Next level"')}</span></div>`
      : `<div class="row opt"><span class="flex">${ic('layers')}Levels</span><b class="gold">2 to Ace</b></div>`;
  if (save)
    pick = `<div class="row opt"><span>${mode === 'full' ? 'Hand ' + save.round : 'In progress'} · Level ${ranks[save.level]}</span>${btn('new', 'New deal', 'thin')}</div>`;
  let opts =
    mode === 'puzzle'
      ? `<div class="row opt"><span class="flex">${ic('layers')}Focus</span><select id="focus" aria-label="Puzzle topic">${['mixed', 'adaptive', ...keys].map((k) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${topics[k]?.[0] || (k === 'mixed' ? 'Mixed' : 'Weakest skill')}</option>`).join('')}</select></div><div class="row opt"><span class="flex">${ic('clock')}Session</span><span class="gold">10 positions</span></div>`
      : pick + toggle('coach', 'Coach', 'bulb');
  return `<main class="lobby"><div class="brand"><img src="aces.svg" class="aces" alt=""><h1>Guandan</h1><div class="tag center">Trainer</div></div>
 <div class="panel">${seg('mode', modes, mode)}<div style="margin-top:5px">${opts}</div>${btn('deal', ic('play', true) + (save ? 'Resume ' + (mode === 'full' ? 'game' : 'hand') : mode === 'full' ? 'Start game' : mode === 'puzzle' ? 'Start puzzles' : 'Deal hand'), 'primary wide deal')}</div>
 <div class="center under">${btn('daily', ic('calendar') + 'Daily puzzle')}<i></i>${btn('challenge', ic('trophy') + 'Challenge')}</div></main>`;
}
function home(to = tab) {
  clearTimeout(timer);
  close();
  view = 'home';
  tab = to;
  document.body.className = tab === 'play' ? '' : 'inside';
  app.innerHTML =
    header() + { play: lobby, learn: learnPage, history: historyPage, profile: profilePage }[tab]();
  window.scrollTo(0, 0);
}

const orderTitles = ['1st', '2nd', '3rd', '4th'];
const who = (p, m = me) => ['You', 'Kai', 'Partner', 'Mei'][rel(p, m)];
const cardName = (c) =>
  c > 51 ? (c === 52 ? 'Small joker' : 'Big joker') : ranks[rk(c)] + suits[c % 4];
function desc(m, level = table?.s.level) {
  if (!m) return 'Lead';
  const [k, v, c] = m;
  if (!k || k === 10) return kinds[k];
  if (k === 1 || k === 11) return cardName(c[0]);
  if ([5, 6, 7, 9].includes(k))
    return (
      kinds[k] +
      ' · ' +
      ranks[(v + 12) % 13] +
      '–' +
      ranks[(v + 12 + { 5: 4, 6: 2, 7: 1, 9: 4 }[k]) % 13]
    );
  return (
    (k === 8 ? c.length + '-card bomb' : kinds[k]) + ' · ' + ranks[v === 13 ? level : v > 13 ? v - 1 : v]
  );
}
function face(c, lv, i) {
  const red = c === 53 || (c < 52 && c % 2),
    wild = c === lv * 4 + 1,
    j = c >= 52,
    level = rk(c) === lv;
  const cls =
    'card' + (red ? ' red' : '') + (level ? ' level' : '') + (wild ? ' wild' : '') + (j ? ' joker' : '');
  const v = `<b>${j ? (c === 52 ? 'S' : 'B') : ranks[rk(c)]}</b><span>${j ? '✦' : suits[c % 4]}</span>${wild ? '<i>★</i>' : ''}`;
  return i == null
    ? `<span class="${cls}" aria-label="${cardName(c)}">${v}</span>`
    : btn(
        'card:' + i,
        v,
        cls,
        `data-i="${i}" aria-label="${cardName(c)}${wild ? ' wild' : ''}" aria-pressed="${selected.includes(i)}"`,
      );
}
const mini = (cs, lv) =>
  `<span class="mini ${cs.length > 6 ? 'many' : ''}">${cs.map((c) => face(c, lv)).join('')}</span>`;
function sorted(s) {
  const strength = (c) => (rk(c) === s.level ? 12.5 : rk(c));
  return [...s.hand].sort((a, b) =>
    sortBy === 'suit'
      ? (a > 51 ? 5 : a % 4) - (b > 51 ? 5 : b % 4) || a - b
      : strength(a) - strength(b) || a - b,
  );
}
const current = () => table.view(me),
  mine = () => table.s.cur === me && table.s.phase < 2;
const booking = () => (table.game ? 'full' : 'single');
function saveGame() {
  if (series || attempt?.practice) return;
  write(booking(), {
    ...table.save(),
    round: table.s.round,
    level: table.s.level,
    notes,
    id: attempt.id,
    elapsed: Date.now() - attempt.start,
    hints: attempt.hints,
    showGift: attempt.showGift,
  });
}
function fresh() {
  selected = [];
  hinted = false;
  chosen = null;
  feedback = null;
  turnStart = Date.now();
}
function beginHand(game, base) {
  clearTimeout(timer);
  close();
  me = 0;
  series = null;
  table = new Table(base || { seed: seed(), game, lv: game ? 0 : pref.lv });
  attempt = {
    start: Date.now() - (base?.elapsed || 0),
    id: base?.id || Date.now() + '-' + seed(),
    hints: base?.hints || 0,
    showGift: !!base?.showGift,
  };
  notes = base?.notes || [];
  fresh();
  saveGame();
  run();
}
function enter() {
  view = 'table';
  document.body.className = 'inside atTable';
  window.scrollTo(0, 0);
}
function run() {
  clearTimeout(timer);
  enter();
  if (table.s.phase >= 2) return finishHand();
  if (feedback) return showFeedback();
  board();
  if (attempt.showGift) return showTribute();
  if (
    !mine() ||
    (pref.auto &&
      !series &&
      table.s.phase === 1 &&
      table.options().length === 1 &&
      !table.options()[0][0])
  ) {
    timer = setTimeout(
      () => {
        if (view !== 'table') return;
        if (sheet.open) return;
        const m = table.best();
        table.act(m);
        if (m[0]) fx('tap');
        fresh();
        saveGame();
        run();
      },
      mine() ? 350 : pref.speed,
    );
  }
}
function showTribute() {
  const s = current();
  const list = s.tribute
    .map(
      ([a, b, c, ret]) =>
        `<div class="row">${who(a)} ${mini([c], s.level)} ${ic('arrow')} ${who(b)}</div>`,
    )
    .join('');
  modal(
    'Hand ' + s.round + ' · Tribute',
    `<div class="stack">${s.anti ? '<p>Tribute cancelled by the two big jokers.</p>' : list + '<p class="muted">The recipients return a non-wild card of 10 or lower.</p>'}${btn('acceptGift', 'Continue', 'primary')}</div>`,
    'gift',
  );
}
function seat(s, offset) {
  const p = (me + offset) % 4,
    active = p === s.cur && s.phase < 2,
    out = s.out.indexOf(p),
    n = s.counts[p];
  const last = table.trace.findLast((e) => e.p === p && e.t === s.trick);
  const status =
    out >= 0
      ? orderTitles[out] + ' out'
      : active && !series
        ? view === 'replay'
          ? 'To play'
          : 'Thinking…'
        : last?.m[0] === 0
          ? 'Passed'
          : s.last && s.owner === p
            ? 'Leading'
            : '';
  return `<div class="seat seat${offset} ${active ? 'active' : ''} ${offset === 2 ? 'ally' : ''}">
 <div class="backs"><i></i><i></i><i></i><b>${n || '✓'}</b></div>
 <strong>${who(p)}</strong><small>${status || '&nbsp;'}</small></div>`;
}
function board() {
  const s = current(),
    puz = !!series,
    own = mine(),
    full = table.game,
    canHint = !puz || !series.duel;
  const title = puz ? series.title : attempt.practice ? 'Practice' : full ? 'Full Game' : 'Single Hand';
  const detail = puz ? `${series.at + 1} / ${series.ids.length}` : full ? `Hand ${s.round}` : '';
  const lead = !s.last,
    ret = s.phase === 0;
  let caption = ret
    ? 'Return tribute'
    : lead
      ? own
        ? 'Your lead'
        : who(s.cur) + ' leads'
      : who(s.owner) + ' played';

  const message = s.last
    ? mini(s.last[2], s.level)
    : ret
      ? mini(
          s.tribute.filter((t) => t[1] === s.cur && !t[3]).map((t) => t[2]),
          s.level,
        )
      : `<div class="crest">♠</div>`;
  const sub = s.last
    ? s.last[0] === 1
      ? 'Single'
      : desc(s.last, s.level)
    : ret
      ? 'Return to ' + who(s.pending)
      : s.trick
        ? 'New trick'
        : 'Opening trick';
  const team = full
    ? `<span>Us <b>${ranks[s.levels[me % 2]]}</b> &nbsp; Them <b>${ranks[s.levels[1 - (me % 2)]]}</b></span>`
    : puz
      ? topics[series.ids[series.at].split('-')[0]][0]
      : 'Trick ' + (s.trick + 1);
  const trail = table.trace
    .slice(-4)
    .map(({ m, p }) => `<span><b>${who(p)}</b> ${m[0] === 1 ? cardName(m[2][0]) : kinds[m[0]]}</span>`)
    .join('');
  app.innerHTML = `<main class="boardWrap">
 <header>${circle('leave', 'back', 'Leave table')}<div class="grow"><h3>${title} ${detail ? '<small> · ' + detail + '</small>' : ''}</h3><small>${team}</small></div>
 ${!puz ? circle('toggle:coach', 'bulb', pref.coach ? 'Coach on' : 'Coach off', `aria-pressed="${pref.coach}"`) : ''}
 ${circle('log', 'history', 'Play history')}${circle('settings', 'tune', 'Table settings')}</header>
 <div class="felt">
 <div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>${btn('help', ic('info'), 'info', 'aria-label="Rules"')}
 ${[1, 2, 3].map((i) => seat(s, i)).join('')}
 <div class="onTable"><span>${caption}</span>${message}<small>${sub}</small></div>
 <div class="turn ${own ? 'yours' : ''}" aria-live="polite">${own ? (ret ? 'Choose a return' : puz ? 'Find your play' : 'Your turn') : s.counts[me] ? who(s.cur) + '’s turn' : 'You finished ' + orderTitles[s.out.indexOf(me)]}</div>
 </div>
 ${btn('log', trail || '<span>Play history will appear here</span>', 'trail', 'aria-label="Show previous turns"')}
 <div class="handBar row"><strong>You <small>· ${s.hand.length} cards</small></strong><div class="flex">
 ${btn('sort', ic('sort') + (sortBy === 'rank' ? 'Rank' : 'Suit'), 'thin', 'aria-label="Change card sort"')}
 ${canHint ? btn('hint', ic('bulb') + 'Hint', 'thin', own ? '' : 'disabled') : ''}${btn('options', ic('layers') + 'Moves', 'thin', own ? '' : 'disabled')}</div></div>
 <div class="rack" id="rack" aria-label="Your hand">${
   sorted(s)
     .map((c, i) => face(c, s.level, i))
     .join('') || '<p class="muted">Your hand is empty. Watch the finish.</p>'
 }</div>
 <div id="read" class="read" role="status"></div><div class="actions">
 ${btn('pass', 'Pass', 'secondary', !own || !s.last ? 'disabled' : '')}${btn('play', ret ? 'Return card' : 'Play', 'primary', 'id="play" disabled')}
 </div></main>`;
  updateHand();
}
function picked() {
  return selected.map((i) => sorted(current())[i]).sort((a, b) => a - b);
}
function updateHand() {
  const mineNow = mine(),
    cs = picked(),
    opts = cs.length ? table.options(cs) : [];
  document.querySelectorAll('[data-i]').forEach((b) => {
    b.setAttribute('aria-pressed', selected.includes(+b.dataset.i));
    b.disabled = !mineNow;
  });
  $('play').disabled = !mineNow || !opts.length;
  const s = table.s;
  const base =
    s.phase === 0
      ? 'Select a card of 10 or lower'
      : s.last
        ? 'Beat the ' + kinds[s.last[0]].toLowerCase() + ' or pass'
        : 'Select cards to lead';
  const text = chosen
    ? 'Hint · ' + desc(chosen)
    : !mineNow
      ? s.counts[me]
        ? 'Waiting for your turn'
        : 'Your team is still playing'
      : !cs.length
        ? base
        : !opts.length
          ? 'Select a legal combination'
          : opts.length > 1
            ? 'Choose a pattern on play'
            : desc(opts[0]);
  $('read').innerHTML = `<span>${text}</span>${cs.length ? btn('clear', 'Clear', 'thin') : ''}`;
}
function selectMove(m) {
  chosen = m;
  selected = [];
  const cards = sorted(current());
  for (let c of m[2]) selected.push(cards.findIndex((v, i) => c === v && !selected.includes(i)));
  updateHand();
}
function movesPanel(options, declare = false) {
  const groups = {};
  options.forEach((m, i) => {
    (groups[kinds[m[0]]] ??= []).push(
      row((declare ? 'use:' : 'pick:') + i, null, desc(m), '', mini(m[2], table.s.level)),
    );
  });
  movesPanel.items = options;
  modal(
    declare ? 'Declare your play' : 'Available moves',
    declare
      ? Object.values(groups).flat().join('')
      : `<p class="small" style="margin-bottom:14px">Tap to select. You can also pick specific suits from your hand.</p>` +
          Object.entries(groups)
            .map(
              ([k, v]) =>
                `<details ${options.length < 10 ? 'open' : ''}><summary>${k} · ${v.length}</summary>${v.join('')}</details>`,
            )
            .join(''),
  );
}
function logPanel() {
  const s = current();
  let prev = -1;
  let text = s.tribute
    .map(([a, b, c, r]) => `<p>${who(a)} ${r ? 'returned' : 'gave'} ${cardName(c)} to ${who(b)}</p>`)
    .join('');
  for (let { p, m, t } of table.trace) {
    if (prev !== t) {
      text += `<div class="kicker line" style="padding-top:12px;margin-top:12px">Trick ${t + 1}</div>`;
      prev = t;
    }
    text += `<div class="row event"><span>${who(p)}</span>${m[0] ? mini(m[2], s.level) : '<small>Pass</small>'}</div>`;
  }
  modal('Play history', text || '<p>No cards played yet.</p>');
  sheet.scrollTop = sheet.scrollHeight;
}

const timeLabel = (ts) =>
  new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pct = (a) => (a.length ? Math.round(100 * avg(a)) + '%' : '—');
const rating = (gap) =>
  gap < 0.0001
    ? ['Best', 'good']
    : gap < 0.1
      ? ['Excellent', 'good']
      : gap < 0.27
        ? ['Inaccuracy', 'fair']
        : gap < 0.58
          ? ['Mistake', 'bad']
          : ['Blunder', 'bad'];
const points = (gap) => Math.max(0, Math.round(100 - 100 * Math.max(0, gap - 0.1)));
function firsts(a) {
  const seen = new Set();
  return a
    .slice()
    .sort((x, y) => x.date - y.date)
    .filter((r) => {
      if (r.key) {
        if (seen.has(r.key)) return false;
        seen.add(r.key);
      }
      return !r.retry && !r.help;
    })
    .reverse();
}
const graded = (a) => firsts(a).flatMap((r) => r.notes.filter((n) => !n.hint));
const accuracy = (ns) => (ns.length ? Math.round(avg(ns.map((n) => points(n.gap)))) + '%' : '—');
const scoreLabel = (g) => `<span class="grade ${rating(g)[1]}">${rating(g)[0]}</span>`;
const theme = (s, b) =>
  !s.trick && !s.last && s.hand.length === 27
    ? 'lead'
    : s.hand.length <= 9
      ? 'finish'
      : s.last && rel(s.owner, s.cur) === 2
        ? 'partner'
        : b[0] >= 8
          ? 'bomb'
          : b[2].includes(4 * s.level + 1)
            ? 'wild'
            : s.last
              ? 'pass'
              : 'shape';
// One entry per finished hand or puzzle. Practice branches never enter the record.
function remember(rec) {
  if (records.some((r) => r.id === rec.id)) return;
  records.unshift(rec);
  write(account?.uid ? 'records-' + account.uid : 'records', records);
  cloudPush(rec);
}
function analyze(g, m) {
  const s = g.view(g.s.cur),
    ranked = g.score(m),
    best = ranked[0],
    move = ranked.find((r) => same(m, r.m));
  return { s, ranked, best, move, gap: best.q - move.q };
}
// Use observable facts and layout features for coaching. Scores are relative to this choice set.
function explain({ s, best, move, gap, ranked }) {
  const b = best.m,
    other = (gap < 0.0001 ? ranked.find((r) => Math.abs(r.q - best.q) > 0.0001) : move) || ranked[1];
  const partner = s.last && rel(s.owner, s.cur) === 2;
  const tips = [];
  if (b[2].length === s.hand.length)
    return 'This play empties your hand immediately. Your finishing place is locked in even if another player beats it.';
  if (other?.f[31] && !best.f[31] && b[0] !== 9)
    tips.push('This line preserves a possible straight flush. The alternative breaks it up.');
  if (other?.f[16] && !best.f[16] && tips.length === 0)
    tips.push(
      'The alternative breaks up cards that could form a bomb. This play keeps that option open.',
    );
  if (!b[0]) {
    if (partner)
      tips.push(
        s.counts[s.owner]
          ? 'Your partner is winning this trick. Passing gives them a chance to lead again without spending your cards.'
          : 'Your partner has gone out. If nobody beats their last play, the lead passes to you.',
      );
    else if (other?.m[0] >= 8)
      tips.push('Passing keeps a bomb in reserve. You can use it to take the lead on a later trick.');
    else if (other)
      tips.push(
        'Passing preserves your current groups. You can still respond if someone raises the trick before it closes.',
      );
  } else {
    if (best.f[25])
      tips.push('The planner sees no opposing reply in the unseen cards. Plan your next lead.');
    else if (s.last && s.counts[s.owner] <= 5 && s.counts[s.owner] > 0 && !partner)
      tips.push(
        'The opponent holding this trick has only ' +
          s.counts[s.owner] +
          ' card' +
          (s.counts[s.owner] === 1 ? '' : 's') +
          ' left. Beating them now can interrupt their finish.',
      );
    else if (partner)
      tips.push(
        'This takes the lead away from your partner, so check how close your own hand is to going out.',
      );
    if (other && best.turns < other.turns && other.m[0])
      tips.push(
        'The planner sees ' +
          best.turns +
          ' more play' +
          (best.turns === 1 ? '' : 's') +
          ' to empty your hand, compared with ' +
          other.turns +
          ' after the alternative, assuming you keep the lead.',
      );
    else if (other && best.singles < other.singles)
      tips.push('The suggested grouping leaves fewer loose singles to get rid of.');
    if (!tips.length && b[2].includes(s.level * 4 + 1) && b[0] > 1)
      tips.push(
        'Using your wild here completes a ' +
          kinds[b[0]].toLowerCase() +
          '. Check the groups you can still make without it.',
      );
    if (!tips.length)
      tips.push(
        'This sheds ' +
          b[2].length +
          ' card' +
          (b[2].length === 1 ? '' : 's') +
          ' and leaves ' +
          (s.hand.length - b[2].length) +
          '. The planner estimates ' +
          best.turns +
          ' more plays if you keep control.',
      );
  }
  if (gap > 0 && gap < 0.1) tips.unshift('Close call. The model gives these plays similar scores.');
  return tips.slice(0, 2).join(' ');
}
function choose(m) {
  if (!mine() || view !== 'table') return;
  close();
  clearTimeout(timer);
  const pick = table.s.phase === 1 && (series || table.options().length > 1);
  const report = pick ? analyze(table, m) : null;
  const note = report && {
    at: table.log.length,
    m,
    b: report.best.m,
    gap: Math.round(report.gap * 10000) / 10000,
    ms: Math.max(0, Date.now() - turnStart),
    hint: hinted,
    tag: series ? series.ids[series.at].split('-')[0] : theme(report.s, report.best.m),
  };
  if (note) notes.push(note);
  fx(m[0] ? 'play' : 'tap');
  if (series) {
    const key = series.ids[series.at];
    let rec = {
      id: Date.now() + '-' + seed(),
      date: Date.now(),
      type: 'puzzle',
      key,
      lv: report.s.level,
      notes: [note],
      help: hinted,
      retry: records.some((r) => r.key === key),
      set: series.duel || null,
    };
    series.done.push(rec);
    remember(rec);
  } else {
    table.act(m);
    saveGame();
  }
  if (report && (series || pref.coach)) {
    feedback = { ...report, note, selected: report.move, key: series?.ids[series.at] };
    showFeedback();
  } else {
    fresh();
    run();
  }
}
function lineMove(m, level) {
  return m[0] ? mini(m[2], level) : '<strong class="passText">Pass</strong>';
}
function remainder(s, m) {
  let r = sorted(s);
  for (const c of m[2]) r.splice(r.indexOf(c), 1);
  return r.length
    ? `<div class="remain">${r.map((c) => face(c, s.level)).join('')}</div>`
    : '<b class="gold">Out</b>';
}
function showFeedback() {
  const f = feedback,
    { note: n, s, move, best, ranked, selected: r, key } = f;
  const isReview = !!f.rec;
  view = 'feedback';
  document.body.className = 'inside';
  const compare =
    move === best ? ranked.find((r) => Math.abs(r.q - best.q) > 0.0001) || ranked[1] : best;
  const alt = ranked.filter((x) => x !== best && x !== move && x !== compare).slice(0, 3);
  const single = move === best;
  const block = (x, h) =>
    btn(
      'line:' + ranked.indexOf(x),
      `<span class="grow">${h}<small>${desc(x.m, s.level)}</small></span>${lineMove(x.m, s.level)}`,
      'listing compare',
      `aria-pressed="${r === x}"`,
    );
  const label = series
    ? series.at + 1 === series.ids.length
      ? 'See results'
      : 'Next puzzle'
    : 'Continue';
  const saveBtn = key
    ? circle(
        'bookmark',
        'save',
        saved.includes(key) ? 'Remove bookmark' : 'Save puzzle',
        `aria-pressed="${saved.includes(key)}"`,
      )
    : '';
  const slot = isReview
    ? `<div class="split">${btn('fork', 'Play from here', 'secondary')}${btn('backReview', 'Back to review', 'primary')}</div>`
    : `<div class="row">${series ? btn('fork', 'Play it out', 'secondary') : ''}${btn('continue', label + ic('arrow'), 'primary grow')}</div>`;
  app.innerHTML = `<main class="page stack feedback">
 <header>${circle(isReview ? 'backReview' : 'leave', 'back', 'Back')}<b class="grow">${isReview ? 'Decision review' : series ? series.title + ' · ' + (series.at + 1) + ' / ' + series.ids.length : 'Coach'} · Level ${ranks[s.level]}</b>${saveBtn}</header>
 <div class="box stack"><div class="row">${scoreLabel(n.gap)}<small>${n.hint ? 'Hint used' : n.gap < 0.0001 ? 'Top-ranked play' : 'Model gap ' + n.gap.toFixed(2)}</small></div>
 <p>${explain(f)}</p>
 <div>${block(move, single ? 'Your play · Coach pick' : 'Your play')}${compare ? block(compare, single ? 'Alternative' : 'Coach pick') : ''}</div>
 <div class="line after"><div class="row"><b>Remaining hand</b><small>${r.turns} estimated plays</small></div>${remainder(s, r.m)}</div>
 ${alt.length ? `<details id="alternates" ${f.expand ? 'open' : ''}><summary>More choices</summary>${alt.map((x) => block(x, 'Gap ' + (best.q - x.q).toFixed(2))).join('')}</details>` : ''}
 </div>${slot}
 <p class="small txt">${s.last ? 'On the table · ' + desc(s.last, s.level) + ' · ' + s.last[2].map(cardName).join(' ') : 'Free lead'}<br>v6 estimates use your cards and public play.</p></main>`;
}
function nextDecision() {
  if (series) {
    if (++series.at >= series.ids.length) return finishSeries();
    return nextPuzzle();
  }
  fresh();
  run();
}
function finishHand() {
  clearTimeout(timer);
  const s = current(),
    r = s.result,
    win = r.win === me % 2;
  const rec = {
    id: attempt.id,
    type: booking(),
    date: Date.now(),
    data: table.save(),
    round: s.round,
    lv: s.level,
    notes,
    gain: win ? r.gain : -r.gain,
    order: r.order,
    out: s.out,
    me,
    help: attempt.hints > 0,
    over: s.phase === 3,
    levels: s.levels,
    reset: r.reset,
    practice: !!attempt.practice,
  };
  if (!attempt.practice) {
    remember(rec);
    if (table.game && s.phase === 2) {
      table.next();
      write('full', { ...table.save(), round: table.s.round, level: table.s.level, showGift: true });
    } else write(booking(), null);
  }
  fx('end');
  summary(rec, true);
}
function summary(rec, live = false) {
  clearTimeout(timer);
  review = rec;
  reviewBoard = live;
  view = 'summary';
  document.body.className = 'inside';
  const { order, me: m, gain, over, type, levels, notes: ns } = rec;
  const win = gain > 0,
    full = type === 'full',
    end = full && over;
  const title = rec.key
    ? topics[rec.notes[0].tag][0]
    : end
      ? win
        ? 'Game won'
        : 'Game lost'
      : win
        ? 'Your team won'
        : 'Opponents won';
  const again =
    live && full && !over && !rec.practice
      ? 'nextHand'
      : live && type === 'single' && !rec.practice
        ? 'again'
        : null;
  const summaryText = rec.key
    ? rating(ns[0].gap)[0]
    : `${rec.practice ? 'Practice' : modes[type]} · ${full ? 'Hand ' + rec.round + ' · ' : ''}Level ${ranks[rec.lv]}`;
  app.innerHTML = `<main class="page stack">
 <header>${circle('tab:' + (live ? 'play' : 'history'), 'back', 'Back')}<span class="grow">${summaryText}</span>${live ? btn('tab:play', 'Done', 'thin') : ''}</header>
 <h1>${title}</h1>
 ${rec.key ? '' : `<div class="box stack"><div class="row"><b class="gold">${win ? '+' : ''}${gain} team levels</b><b>${accuracy(ns.filter((n) => !n.hint))} accuracy</b></div><div class="order">${order.map((p, i) => `<div><small>${rec.out.length === 2 && i >= 2 ? 'Tied' : orderTitles[i]}</small><strong class="${rel(p, m) % 2 ? '' : 'gold'}">${who(p, m)}</strong></div>`).join('')}</div>${full ? `<div class="line"><p>Us · ${ranks[levels[0]]} &nbsp; Them · ${ranks[levels[1]]}</p>${rec.reset ? '<p>Three missed attempts at Ace. Level reset to 2.</p>' : ''}</div>` : ''}</div>`}
 ${rec.practice ? btn('returnBranch', 'Return to decision', 'primary') : ''}${!rec.key ? btn('replay', ic('history') + 'Replay hand', 'secondary') : ''}${again ? btn(again, again === 'nextHand' ? 'Next hand' : 'Deal again', 'primary') : ''}
 <section class="box"><h3>Decision review</h3>${ns.map((n, i) => row('review:' + i, '', desc(n.m, rec.lv), 'Decision ' + (i + 1) + ' · ' + topics[n.tag][0] + (n.hint ? ' · Hint' : ''), scoreLabel(n.gap))).join('') || '<p>No graded decisions this hand.</p>'}</section>
 ${btn(live ? 'tab:play' : 'tab:history', live ? 'Back to Play' : 'Back to History', 'secondary')}</main>`;
  window.scrollTo(0, 0);
}
function openReview(i) {
  const n = review.notes[i];
  series = null;
  table = review.key
    ? puzzleTable(review.key)
    : new Table({ ...review.data, log: review.data.log.slice(0, n.at) });
  me = table.s.cur;
  const f = analyze(table, n.m);
  feedback = { ...f, note: n, selected: f.move, rec: review, key: review.key };
  showFeedback();
  window.scrollTo(0, 0);
}
function branch() {
  const g = new Table(table.save());
  let back = { series, review, reviewBoard, feedback, table, me, notes, attempt };
  attempt = { practice: true, start: Date.now(), id: 'practice', hints: 0, back };
  notes = [];
  table = g;
  series = null;
  me = table.s.cur;
  if (back.series && back.feedback) table.act(back.feedback.selected.m);
  fresh();
  run();
}
function returnBranch() {
  const b = attempt.back;
  ({ series, review, reviewBoard, feedback, table, me, notes, attempt } = b);
  if (feedback) showFeedback();
  else if (review) summary(review, reviewBoard);
  else home('play');
}

// Restore the exact public history, rotating the board to put the acting player at the bottom.
function puzzleTable(key) {
  const [cat, i] = key.split('-'),
    [seed, steps] = library[cat][i],
    g = new Table({ seed, lv: seed % 13 });
  for (let n of steps) g.act(g.options()[n]);
  return g;
}
function mixed(list, count, r = seed()) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
    let j = Math.floor((r / 4294967296) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, count);
}
function skillScores() {
  const ns = graded(records);
  return keys.map((k) => {
    const a = ns.filter((n) => n.tag === k).slice(0, 30);
    return { k, a, value: (a.reduce((s, n) => s + points(n.gap), 0) + 150) / (a.length + 2) };
  });
}
function drill(k) {
  if (k === 'adaptive') k = skillScores().sort((a, b) => a.value - b.value)[0].k;
  const seen = new Set(records.map((r) => r.key));
  let pool = allIDs.filter((id) => k === 'mixed' || id.startsWith(k + '-'));
  let a = mixed(pool, pool.length);
  a.sort((x, y) => Number(seen.has(x)) - Number(seen.has(y)));
  startSeries(a.slice(0, 10), topics[k]?.[0] || 'Puzzles');
}
function startSeries(ids, title, duel = null, peer = null) {
  close();
  series = { ids, title, at: 0, done: [], duel, peer };
  nextPuzzle();
}
function nextPuzzle() {
  const k = series.ids[series.at];
  table = puzzleTable(k);
  me = table.s.cur;
  attempt = { hints: 0 };
  notes = [];
  fresh();
  run();
}
function challengeStr(id, answers) {
  const code =
    'GD1-' +
    id.toString(36).toUpperCase() +
    (answers
      ? '-' +
        answers
          .map((r) => points(r.notes[0].gap).toString(36).padStart(2, '0'))
          .join('')
          .toUpperCase()
      : '');
  return /^https:/.test(location.protocol) ? location.href.split('#')[0] + '#' + code : code;
}
function challenge(id = seed(), peer = null) {
  challenge.id = id;
  challenge.peer = peer;
  const link = challengeStr(id);
  modal(
    'Challenge a friend',
    `<div class="stack"><p>Play the same 10 positions, without hints. Each decision is worth up to 100 points.</p>
 <label class="small">${peer ? 'A friend shared their results. Finish to compare.' : 'Share this link or code before playing.'}<input class="field" readonly id="shareText" value="${esc(link)}"></label>${btn('copy', ic('link') + 'Copy invitation', 'secondary')}
 ${btn('accept', 'Play challenge', 'primary')}
 <div class="line stack" style="padding-top:14px"><label class="small">Have an invitation or result?<input class="field" placeholder="Paste link or GD1 code" id="code"></label>${btn('join', 'Open code', 'secondary')}<small id="codeMsg"></small></div></div>`,
    'challenge',
  );
}
function join(text) {
  const match = text.trim().match(/(?:^|#)GD1-([a-z0-9]{1,7})(?:-([a-z0-9]{20}))?$/i);
  if (!match) return false;
  const id = parseInt(match[1], 36),
    peer = match[2]?.match(/../g).map((x) => parseInt(x, 36));
  if (id > 2147483646 || !id || peer?.some((x) => x > 100)) return false;
  const played = records.filter((r) => r.set === id).reverse(),
    ids = mixed(allIDs, 10, id);
  if (peer && ids.every((k) => played.some((r) => r.key === k))) {
    close();
    series = {
      ids,
      title: 'Challenge',
      duel: id,
      done: ids.map((k) => played.find((r) => r.key === k)),
      peer,
      at: 10,
    };
    finishSeries();
  } else challenge(id, peer);
  return true;
}
function finishSeries() {
  view = 'results';
  fx('end');
  const { done, ids, duel, peer } = series;
  const ns = done.map((r) => r.notes[0]),
    sum = (arr) => arr.reduce((a, b) => a + b, 0);
  app.innerHTML = `<main class="page stack"><header>${circle('tab:play', 'back', 'Back')}<b class="grow">${series.title}</b></header>
 <h1>${duel ? sum(ns.map((n) => points(n.gap))) + ' / 1,000' : accuracy(ns) + ' accuracy'}</h1>
 <p>${ns.filter((n) => n.gap < 0.1).length} of ${ns.length} choices rated Best or Excellent.${peer ? ' Friend’s total · ' + sum(peer) : ''}</p>
 ${duel ? `<div class="box stack"><p>Send your result to compare scores on each position.</p><input class="field" id="shareText" readonly value="${esc(challengeStr(duel, done))}">${btn('copy', 'Copy result', 'secondary') + btn('challenge', 'Enter a friend’s result', 'thin')}</div>` : ''}
 <div class="box">${ns.map((n, i) => row('summary:' + done[i].id, '', topics[n.tag][0], desc(n.m, done[i].lv), peer ? points(n.gap) + ' vs ' + peer[i] : scoreLabel(n.gap))).join('')}</div>
 ${btn('drill:mixed', 'More puzzles', 'primary') + btn('tab:play', 'Done', 'secondary')}</main>`;
  window.scrollTo(0, 0);
}
function learnPage() {
  const missed = [
    ...new Set(records.filter((r) => r.key && r.notes[0].gap >= 0.1).map((r) => r.key)),
  ].filter((k) => records.find((r) => r.key === k)?.notes[0].gap >= 0.1);
  const count = (k) => new Set(records.filter((r) => r.key?.startsWith(k + '-')).map((r) => r.key)).size;
  return `<main class="page stack"><div class="heading row"><h1>Learn</h1>${btn('help', ic('info') + 'Rules', 'thin')}</div>
 <div class="box stack"><div class="kicker">Personal practice</div><h2>${records.length ? 'Train your weakest skill' : 'Find your starting point'}</h2><p class="muted">${records.length ? 'Ten decisions chosen from your recent results.' : 'Try ten positions across six skills. Your choices guide future practice.'}</p>
 ${btn('drill:' + (records.length ? 'adaptive' : 'mixed'), ic('play', true) + 'Start practice', 'primary wide')}
 ${missed.length || saved.length ? `<div>${missed.length ? row('missed', 'history', 'Try again', missed.length + ' missed positions') : ''}${saved.length ? row('saved', 'save', 'Saved puzzles', saved.length + ' bookmarked') : ''}</div>` : ''}</div>
 <div class="box"><div class="kicker">Table drills</div>${row('organize', 'layers', 'Hand planning', 'Arrange 27 cards into legal groups.') + row('count', 'eye', 'Card counting', 'Track a rank through a sequence of plays.')}</div>
 <div class="box"><div class="kicker">Practice by skill</div>${keys.map((k) => row('drill:' + k, topics[k][2], topics[k][0], topics[k][1], `<small>${count(k)}/60</small>`)).join('')}</div></main>`;
}
function historyPage() {
  const list = records.filter((r) => historyType === 'all' || r.type === historyType);
  return `<main class="page stack"><div class="row heading"><h1>History</h1>${btn('export', 'Export', 'thin')}</div>
 ${seg('history', { all: 'All', single: 'Hands', full: 'Games', puzzle: 'Puzzles' }, historyType)}
 <div class="box">${
   list
     .slice(0, histLimit)
     .map((r) => {
       const puzzle = !!r.key;
       return row(
         'summary:' + r.id,
         puzzle ? 'bulb' : r.type === 'full' ? 'trophy' : 'layers',
         puzzle
           ? topics[r.notes[0].tag][0]
           : (r.type === 'full' ? 'Game · Hand ' + r.round : 'Single hand') + ' · ' + ranks[r.lv],
         timeLabel(r.date) + (r.retry ? ' · Retry' : '') + (r.help ? ' · Assisted' : ''),
         puzzle
           ? scoreLabel(r.notes[0].gap)
           : `<b class="${r.gain > 0 ? 'gold' : 'muted'}">${r.gain > 0 ? '+' : ''}${r.gain}</b>`,
       );
     })
     .join('') ||
   '<p class="muted">Completed hands and puzzles will appear here. Open one to review your decisions.</p>'
 }
 ${list.length > histLimit ? btn('more', 'Show more', 'thin wide') : ''}</div>${btn('import', 'Import history', 'thin')}</main>`;
}
function streak() {
  const days = new Set(records.map((x) => day(new Date(x.date))));
  let d = new Date(),
    n = 0;
  if (!days.has(day(d))) d.setDate(d.getDate() - 1);
  while (days.has(day(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
function stat(a, b) {
  return `<div class="stat"><strong>${a}</strong><small>${b}</small></div>`;
}
function profilePage() {
  const filtered = firsts(records),
    rs = filtered.slice(0, +windowSize),
    hs = rs.filter((r) => !r.key),
    n = graded(rs);
  const scores = filtered
    .filter((r) => r.notes.length)
    .map((r) => avg(r.notes.map((n) => points(n.gap))));
  const ys = scores
    .slice(0, 60)
    .map((_, i) => avg(scores.slice(i, i + +windowSize)))
    .reverse();
  const chart =
    ys.length > 1
      ? `<svg viewBox="0 0 360 84" class="wide" aria-label="Rolling accuracy"><path d="M0 8H360M0 41H360M0 74H360" stroke="#ffffff33" stroke-dasharray="3 5"/><polyline points="${ys.map((y, i) => (i * 350) / (ys.length - 1) + 5 + ',' + (74 - y * 0.66)).join(' ')}" fill="none" stroke="#efcc81" stroke-width="3" stroke-linejoin="round"/></svg>`
      : '';
  return `<main class="page stack"><div class="row heading"><h1>Profile</h1>${btn('settings', ic('profile') + esc(pref.name), 'thin')}</div><div class="box stats">${stat(records.filter((r) => !r.key).length, 'Hands') + stat(records.filter((r) => r.key).length, 'Puzzles') + stat(streak(), 'Day streak')}</div>
 <div class="box stack"><h3>First attempts</h3>${seg('window', { 10: '10', 25: '25', 50: '50', 100: '100' }, windowSize)}
 <small>Last ${rs.length} of ${filtered.length} unassisted attempts · Rolling accuracy</small>${chart}
 <div class="stats">${stat(accuracy(n), 'Accuracy') + stat(pct(n.map((z) => +(z.gap >= 0.58))), 'Blunder rate') + stat(n.length ? (avg(n.map((z) => z.ms)) / 1000).toFixed(1) + 's' : '—', 'Per decision') + stat(pct(hs.map((r) => +(r.gain > 0))), 'Team wins') + stat(pct(hs.map((r) => +(r.order[0] === r.me))), 'First out') + stat(pct(hs.map((r) => +(r.gain === 3))), '1–2 finishes')}</div>
 <p class="small">Accuracy averages decision points. Close calls earn full credit. Forced moves, hints and repeat puzzles are excluded.</p></div>
 <div class="box stack"><h3>Skills</h3>${skillScores()
   .map(
     ({ k, a }) =>
       `<div class="row"><span class="grow">${topics[k][0]}</span><meter min="0" max="100" value="${avg(a.map((n) => points(n.gap)))}"></meter><b>${accuracy(a)}</b></div>`,
   )
   .join('')}<small>Last 30 graded decisions per skill.</small></div>
 <div class="box stack" id="account">${cloudPanel()}</div></main>`;
}

function exportFile() {
  const blob = new Blob([JSON.stringify({ version: 1, records, saved })], { type: 'application/json' }),
    link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'Guandan-' + day() + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
const validMove = (m) =>
  Array.isArray(m) &&
  m.length === 3 &&
  Number.isInteger(m[0]) &&
  m[0] >= 0 &&
  m[0] < 12 &&
  Number.isInteger(m[1]) &&
  m[1] >= 0 &&
  m[1] < 16 &&
  Array.isArray(m[2]) &&
  m[2].length <= 10 &&
  m[2].every((c) => Number.isInteger(c) && c >= 0 && c < 54);
function validRecord(r) {
  return (
    typeof r?.id === 'string' &&
    /^\d{10,16}-\d{1,10}$/.test(r.id) &&
    Number.isFinite(r.date) &&
    ['single', 'full', 'puzzle'].includes(r.type) &&
    Number.isInteger(r.lv) &&
    r.lv >= 0 &&
    r.lv < 13 &&
    Array.isArray(r.notes) &&
    r.notes.every(
      (n) =>
        n &&
        validMove(n.m) &&
        validMove(n.b) &&
        Number.isInteger(n.at) &&
        [...keys, 'shape'].includes(n.tag) &&
        Number.isFinite(n.gap) &&
        Number.isFinite(n.ms),
    ) &&
    (r.type === 'puzzle'
      ? allIDs.includes(r.key) && r.notes.length === 1
      : !r.key &&
        Number.isInteger(r.round) &&
        Number.isInteger(r.me) &&
        Number.isInteger(r.gain) &&
        [r.order, r.levels, r.out].every((a) => Array.isArray(a) && a.every(Number.isInteger)) &&
        Array.isArray(r.data?.log) &&
        r.data.log.every((m) => m === null || validMove(m)))
  );
}
function merge(incoming) {
  const ids = new Set(records.map((r) => r.id));
  let add = 0;
  for (const r of incoming)
    if (validRecord(r) && !ids.has(r.id)) {
      ids.add(r.id);
      records.push(r);
      add++;
    }
  if (add) {
    records.sort((a, b) => b.date - a.date);
    write(account?.uid ? 'records-' + account.uid : 'records', records);
  }
  return add;
}
function importFile() {
  const el = document.createElement('input');
  el.type = 'file';
  el.accept = '.json';
  el.onchange = async () => {
    try {
      const file = JSON.parse(await el.files[0].text());
      if (file.version !== 1 || !Array.isArray(file.records) || !file.records.every(validRecord))
        throw Error();
      let n = merge(file.records);
      saved = Array.from(new Set([...saved, ...(file.saved || []).filter((x) => allIDs.includes(x))]));
      write('bookmarks', saved);
      home('history');
      toast('Imported ' + n + ' attempts');
    } catch {
      toast('Choose a Guandan history export.');
    }
  };
  el.click();
}
let cloud = null,
  account = null,
  syncText = '';
function cloudPanel() {
  if (!cloud)
    return (
      '<h3>On this device</h3><p class="small">History and active games are saved locally. Export completed attempts to bring them to another device.</p>' +
      btn('export', 'Export history', 'secondary') +
      btn('import', 'Import history', 'thin')
    );
  return `<h3>${account ? esc(account.email) : 'Google sync'}</h3><small>${esc(syncText || 'Sign in to sync completed attempts. Active tables stay on this device.')}</small>${account ? btn('sync', 'Sync this device', 'secondary') + btn('logout', 'Sign out', 'thin') : btn('login', 'Sign in with Google', 'secondary')}`;
}
function updateAccount(msg = '') {
  syncText = msg;
  if ($('account')) $('account').innerHTML = cloudPanel();
}
function cloudPush(r) {
  if (account)
    cloud.save([r], account.uid).catch(() => updateAccount('Could not sync. Local copy saved.'));
}
async function sync() {
  if (!account) return;
  try {
    updateAccount('Syncing…');
    const uid = account.uid,
      remote = await cloud.read(uid);
    if (account?.uid !== uid) return;
    merge(remote);
    merge(read('records', []));
    const ids = new Set(remote.map((r) => r.id));
    await cloud.save(
      records.filter((r) => !ids.has(r.id)),
      uid,
    );
    updateAccount('Completed attempts synced.');
    if (tab === 'profile' && view === 'home') home(tab);
  } catch {
    updateAccount('Sync unavailable. Local history is still here.');
  }
}
function dismiss() {
  const gift = dialogName === 'gift',
    settingsOpen = dialogName === 'settings';
  close();
  if (settingsOpen && view === 'home') home(tab);
  if (gift) {
    attempt.showGift = false;
    saveGame();
  }
  if (view === 'table' && (!mine() || gift || pref.auto)) run();
  else if (view === 'table' && settingsOpen) board();
}
function leave() {
  clearTimeout(timer);
  if (attempt?.practice && attempt.back) return returnBranch();
  if (series)
    return modal(
      'End practice?',
      `<div class="stack"><p>Completed puzzles will stay in History.</p>${btn('close', 'Keep playing', 'primary') + btn('tab:play', 'End practice', 'secondary')}</div>`,
    );
  home('play');
  toast('Progress saved');
}
async function dispatch(action) {
  const [a, v] = action.split(':');
  switch (a) {
    case 'close':
      dismiss();
      break;
    case 'settings':
      settings();
      break;
    case 'help':
      help();
      break;
    case 'tab':
      home(v);
      break;
    case 'mode':
      mode = v;
      savePref();
      home();
      break;
    case 'level':
      pref.lv = (pref.lv + Number(v) + 13) % 13;
      savePref();
      home();
      break;
    case 'toggle':
      pref[v] = !pref[v];
      savePref();
      if (dialogName === 'settings') settings();
      else if (view === 'table') board();
      else home();
      break;
    case 'speed':
      pref.speed = +v;
      savePref();
      settings();
      break;
    case 'deal':
      if (mode === 'puzzle') drill(topic);
      else beginHand(mode === 'full', read(mode, null));
      break;
    case 'new':
      modal(
        'Start over?',
        '<p class="muted">This replaces your saved ' +
          (mode === 'full' ? 'game' : 'hand') +
          '. Completed results stay in History.</p><br><div class="stack">' +
          btn('close', 'Keep current deal', 'secondary') +
          btn('reset', 'Start over', 'primary') +
          '</div>',
      );
      break;
    case 'reset':
      write(mode, null);
      home();
      break;
    case 'nextHand':
      beginHand(true, read('full', null));
      break;
    case 'again':
      beginHand(false);
      break;
    case 'leave':
      leave();
      break;
    case 'acceptGift':
      dismiss();
      break;
    case 'sort':
      sortBy = sortBy === 'rank' ? 'suit' : 'rank';
      pref.sort = sortBy;
      savePref();
      selected = [];
      chosen = null;
      board();
      break;
    case 'log':
      logPanel();
      break;
    case 'hint':
      if (mine()) {
        hinted = true;
        attempt.hints++;
        selectMove(table.best());
        saveGame();
      }
      break;
    case 'card':
      if (mine()) changeCard(+v);
      break;
    case 'clear':
      selected = [];
      chosen = null;
      updateHand();
      break;
    case 'options':
      if (mine()) movesPanel(table.options());
      break;
    case 'pick': {
      let m = movesPanel.items[v];
      close();
      if (!m[0]) choose(m);
      else {
        selectMove(m);
        chosen = null;
        updateHand();
      }
      break;
    }
    case 'use':
      choose(movesPanel.items[v]);
      break;
    case 'play': {
      if (!mine()) break;
      let opts = table.options(picked());
      if (opts.length > 1) movesPanel(opts, true);
      else if (opts.length) choose(opts[0]);
      break;
    }
    case 'pass':
      if (mine() && table.s.last) choose([0, 0, []]);
      break;
    case 'line':
      feedback.expand = $('alternates')?.open;
      feedback.selected = feedback.ranked[v];
      showFeedback();
      break;
    case 'continue':
      nextDecision();
      break;
    case 'bookmark': {
      const key = feedback.key;
      saved = saved.includes(key) ? saved.filter((x) => x !== key) : [key, ...saved];
      write('bookmarks', saved);
      showFeedback();
      toast(saved.includes(key) ? 'Saved in Learn' : 'Removed bookmark');
      break;
    }
    case 'drill':
      drill(v);
      break;
    case 'saved':
      startSeries(saved.slice(0, 10), 'Saved puzzles');
      break;
    case 'missed':
      startSeries(
        [
          ...new Set(
            records
              .filter((r) => r.key && records.find((q) => q.key === r.key).notes[0].gap >= 0.1)
              .map((r) => r.key),
          ),
        ].slice(0, 10),
        'Try again',
      );
      break;
    case 'daily': {
      let d = new Date();
      startSeries(
        [
          allIDs[
            (Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) * 137) %
              allIDs.length
          ],
        ],
        'Daily puzzle',
      );
      break;
    }
    case 'challenge':
      challenge();
      break;
    case 'join':
      if (!join($('code').value)) $('codeMsg').textContent = 'Check the code and try again.';
      break;
    case 'copy': {
      let field = $('shareText');
      field.select();
      try {
        await navigator.clipboard.writeText(field.value);
        const c = document.querySelector('[data-act=copy]');
        c.textContent = 'Copied';
      } catch {
        if (document.execCommand('copy')) toast('Copied');
        else field.select();
      }
      break;
    }
    case 'accept':
      startSeries(mixed(allIDs, 10, challenge.id), 'Challenge', challenge.id, challenge.peer);
      break;
    case 'history':
      historyType = v;
      histLimit = 25;
      home('history');
      break;
    case 'window':
      windowSize = v;
      home('profile');
      break;
    case 'more': {
      let y = scrollY;
      histLimit += 25;
      home('history');
      scrollTo(0, y);
      break;
    }
    case 'review':
      openReview(+v);
      break;
    case 'backReview':
      summary(review, reviewBoard);
      break;
    case 'fork':
      branch();
      break;
    case 'replay':
      replayAt(0);
      break;
    case 'step':
      replayAt(replayAt.pos + +v);
      break;
    case 'replayNote':
      openReview(+v);
      break;
    case 'organize':
      organize();
      break;
    case 'shapeCard':
      shapePick(+v);
      break;
    case 'group':
      shapeGroup();
      break;
    case 'ungroup':
      shapeRemove(+v);
      break;
    case 'shapeReset':
      organize(plan.start);
      break;
    case 'count':
      startMemory();
      break;
    case 'countNext':
      countFrame();
      break;
    case 'answer':
      answerCount(+v);
      break;
    case 'returnBranch':
      returnBranch();
      break;
    case 'summary': {
      const r = records.find((x) => x.id === v);
      if (r) {
        summary(r);
        if (r.key) openReview(0);
      }
      break;
    }
    case 'export':
      exportFile();
      break;
    case 'import':
      importFile();
      break;
    case 'login':
      await cloud.login().catch(() => updateAccount('Sign-in was not completed.'));
      break;
    case 'logout':
      await cloud.logout();
      break;
    case 'sync':
      await sync();
      break;
  }
}
function changeCard(i) {
  chosen = null;
  selected = selected.includes(i) ? selected.filter((c) => c !== i) : selected.concat(i);
  updateHand();
  fx();
}
let drag = null;
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b || e.button !== 0 || view !== 'table' || !mine()) return;
  e.preventDefault();
  drag = { id: e.pointerId, seen: new Set([+b.dataset.i]), adding: !selected.includes(+b.dataset.i) };
  changeCard(+b.dataset.i);
});
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id || !mine()) return;
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
  if (b) {
    const i = +b.dataset.i;
    if (!drag.seen.has(i) && drag.adding !== selected.includes(i)) changeCard(i);
    drag.seen.add(i);
  }
});
for (let name of ['pointerup', 'pointercancel']) document.addEventListener(name, () => (drag = null));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled || (b.hasAttribute('data-i') && e.detail)) return;
  const a = b.dataset.act;
  if (!['toggle:sound', 'play', 'pass'].includes(a)) fx();
  dispatch(a).catch((err) => {
    console.error(err);
    toast('Could not complete that action.');
  });
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'scrub') replayAt(+el.value);
  if (el.id === 'level') pref.lv = +el.value;
  if (el.id === 'focus') topic = el.value;
  if (el.id === 'name') pref.name = el.value.trim().slice(0, 20) || 'Guest';
  savePref();
});
sheet.addEventListener('cancel', (e) => {
  e.preventDefault();
  dismiss();
});
sheet.addEventListener('click', (e) => {
  if (e.target === sheet) {
    let r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dismiss();
  }
});
home();
if (location.hash && /^#GD1-/i.test(location.hash)) join(location.hash);
window.addEventListener('hashchange', () => {
  if (view === 'home') join(location.hash);
});
if (location.protocol !== 'file:' && window.guandanConfig) {
  import('./cloud.js')
    .then(async (c) => {
      cloud = c;
      await c.connect((u) => {
        account = u;
        records = read(u ? 'records-' + u.uid : 'records', []);
        if (view === 'home') home(tab);
        updateAccount(
          u
            ? 'Sync copies guest attempts into this account. Active games and bookmarks stay on this device.'
            : '',
        );
      });
    })
    .catch(() => updateAccount());
}
if ('serviceWorker' in navigator && location.protocol !== 'file:')
  navigator.serviceWorker.register('./sw.js').catch(() => {});

function replayAt(pos) {
  const log = review.data.log,
    base = log.lastIndexOf(null) + 1,
    len = log.length - base;
  pos = Math.max(0, Math.min(pos, len));
  replayAt.pos = pos;
  table = new Table({ ...review.data, log: log.slice(0, base + pos) });
  me = review.me;
  series = null;
  fresh();
  view = 'replay';
  document.body.className = 'inside atTable';
  const s = current(),
    last = table.trace.at(-1),
    done = pos === len,
    step = log[base + pos];
  const n = review.notes.findIndex((n) => n.at === pos + base);
  const focus = last ? who(last.p) + ' · ' + desc(last.m, s.level) : 'Dealt · ' + ranks[s.level];
  const caption = done ? 'Hand complete' : s.cur === me ? 'Your turn' : who(s.cur) + ' to play';
  app.innerHTML = `<main class="boardWrap"><header>${circle('backReview', 'back', 'Back to review')}<h3 class="grow">Replay · ${pos} / ${len}</h3>${circle('log', 'history', 'Play history')}</header>
 <div class="felt"><div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>
 ${[1, 2, 3].map((i) => seat(s, i)).join('')}
 <div class="onTable"><span>${focus}</span>${last?.m[0] ? mini(last.m[2], s.level) : s.last ? mini(s.last[2], s.level) : '<div class="crest">♠</div>'}<small>${s.phase === 0 ? 'Tribute' : s.last ? 'Trick ' + (s.trick + 1) : done ? '' : 'Free lead'}</small></div><div class="turn">${caption}</div></div>
 <input id="scrub" type="range" aria-label="Replay turn" min="0" max="${len}" value="${pos}">
 <div class="row"><strong>Your hand · ${s.hand.length}</strong>${n >= 0 ? btn('replayNote:' + n, ic('eye') + 'Review choice', 'thin') : '<small>Recorded hand</small>'}</div>
 <div class="rack">${sorted(s)
   .map((c) => face(c, s.level))
   .join('')}</div>
 <div class="read">${done ? 'Final result' : step[0] === 11 ? 'Return tribute' : (s.cur === me ? 'You' : who(s.cur)) + ' · ' + desc(step, s.level)}</div>
 <div class="split">${btn('step:-1', ic('back') + 'Previous', 'secondary', pos ? '' : 'disabled') + btn(done ? 'backReview' : 'step:1', done ? 'Done' : 'Next turn' + ic('next'), 'primary')}</div></main>`;
}
let plan;
function organize(start) {
  const g = start || puzzleTable('lead-' + rand(library.lead.length));
  const s = g.view(g.s.cur),
    ordered = sorted(s);
  plan = {
    start: g,
    s,
    ordered,
    groups: [],
    picks: [],
    baseline: 1 + Math.min(...g.score().map((r) => r.turns)),
  };
  view = 'organize';
  renderPlan();
}
function shapePick(i) {
  if (plan.picks.includes(i)) plan.picks = plan.picks.filter((x) => x !== i);
  else plan.picks.push(i);
  renderPlan();
}
function shapeGroup() {
  if (plan.start.options(plan.picks.map((i) => plan.ordered[i])).length) {
    plan.groups.push(plan.picks);
    plan.picks = [];
    renderPlan();
  }
}
function shapeRemove(i) {
  plan.groups.splice(i, 1);
  plan.picks = [];
  renderPlan();
}
function renderPlan() {
  const { s, ordered, picks, groups, baseline } = plan,
    used = new Set(groups.flat());
  const cards = (list) => list.map((i) => ordered[i]),
    option = plan.start.options(cards(picks))[0],
    left = ordered.length - used.size;
  const summary = groups.length + left;
  app.innerHTML = `<main class="page stack shape"><header>${circle('tab:learn', 'back', 'Back')}<h3 class="grow">Hand planning · ${ranks[s.level]}</h3>${btn('organize', 'New hand', 'thin')}</header>
 <div class="box stack"><div class="row"><b>${summary} plays</b><span class="gold">Planner · ${baseline}</span></div>
 <small>Ungrouped cards count as singles. Make legal groups to reduce your total. The planner’s target is an estimate.</small>
 <div class="remain plan">${ordered.map((c, i) => (used.has(i) ? '' : btn('shapeCard:' + i, face(c, s.level), '', `aria-label="${cardName(c)}" aria-pressed="${picks.includes(i)}"`))).join('') || 'All cards grouped'}</div>
 <div class="split">${btn('shapeReset', 'Reset', 'secondary') + btn('group', option ? 'Group ' + picks.length : 'Group', 'primary', option ? '' : 'disabled')}</div>
 <div class="small txt">${option ? desc(option, s.level) : picks.length ? 'Choose cards that form a legal play' : 'Tap cards to group them'}</div></div>
 <div class="box"><h3>Groups · ${groups.length}</h3>${groups.map((g, i) => btn('ungroup:' + i, mini(cards(g), s.level) + ic('close'), 'row listing', 'aria-label="Remove group ' + (i + 1) + '"')).join('') || '<p class="small">Tap a group here to put its cards back.</p>'}</div></main>`;
}
let memory;
function startMemory() {
  const g = puzzleTable('finish-' + rand(library.finish.length)),
    plays = g.trace.filter((e) => e.m[0]);
  const list = plays.slice(rand(Math.max(1, plays.length - 10)), undefined).slice(0, 10);
  const ranksSeen = list.flatMap((e) => e.m[2].map(rk)),
    rank = mixed([...new Set(ranksSeen)], 1)[0];
  memory = { list, rank, level: g.s.level, i: -1, count: ranksSeen.filter((v) => v === rank).length };
  view = 'count';
  countFrame();
}
function countFrame() {
  const { list, rank, level } = memory,
    i = ++memory.i,
    play = list[i];
  app.innerHTML = `<main class="page stack"><header>${circle('tab:learn', 'back', 'Back')}<h3 class="grow">Card counting</h3><small>${Math.min(i + 1, list.length)} / ${list.length}</small></header>
 <div class="box stack txt"><div class="kicker">${play ? 'Count this rank' : 'How many did you see?'}</div><h1>${ranks[rank]}</h1>
 ${
   play
     ? `<div class="memory">${mini(play.m[2], level)}</div><small>Count each printed ${ranks[rank]}, including wilds of that rank.</small>${btn('countNext', i === list.length - 1 ? 'Answer' : 'Next play' + ic('next'), 'primary')}`
     : `<div class="answers">${Array.from({ length: 9 }, (_, n) => btn('answer:' + n, n, 'secondary')).join('')}</div>`
 }
 </div></main>`;
}
function answerCount(v) {
  const { list, rank, level, count } = memory;
  fx(v === count ? 'end' : 'bad');
  app.innerHTML = `<main class="page stack"><h1>${v === count ? 'Correct' : 'You counted ' + v}</h1>
 <div class="box stack"><p>${ranks[rank]} appeared ${count} time${count === 1 ? '' : 's'}.</p>
 ${list
   .filter((e) => e.m[2].some((c) => rk(c) === rank))
   .map((e) => mini(e.m[2], level))
   .join('')}</div>
 ${btn('count', 'Try another', 'primary') + btn('tab:learn', 'Back to Learn', 'secondary')}</main>`;
}
