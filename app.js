'use strict';
const $ = (id) => document.getElementById(id),
  app = $('app'),
  sheet = $('sheet');
const glyph = {
  reload: 'M20 10a8.3 8.3 0 1 0-1 7M20 4v6h-6',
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
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  save: 'M6 3h12v18l-6-4-6 4z',
  sort: 'M3 5h18M3 12h12M3 19h7',
};
const ic = (id, fill = false) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" ${fill ? 'style="fill:currentColor"' : ''}><path d="${glyph[id]}"/></svg>`;
const btn = (a, v, c = '', more = '') =>
  `<button data-act="${a}" class="${c}" ${more}>${v}</button>`;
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
const sortNames = { asc: 'Increasing', desc: 'Decreasing' };
// Keep archived puzzle records available to backups and sync while practice sets are paused.
const puzzlesEnabled = false;
const modes = { single: 'Single Hand', full: 'Full Game' };
if (puzzlesEnabled) modes.puzzle = 'Puzzles';
const visibleRecords = () => (puzzlesEnabled ? records : records.filter((r) => !r.key));
const topics = {
  lead: ['Opening leads', 'Find a first play from 27 cards.', 'flag'],
  finish: ['Endgames', 'Plan a route out with nine cards or fewer.', 'trophy'],
  bomb: ['Bomb timing', 'Spend a bomb or keep it in reserve.', 'spark'],
  pass: ['Play or pass', 'Decide when to take the lead.', 'flip'],
  partner: ['Partner play', 'Respond when your partner leads the trick.', 'profile'],
  wild: ['Wildcards', 'Find a use for the heart level card.', 'star'],
};
topics.tribute = ['Tribute return', 'Choose a card to give back.', 'flip'];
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
  countHelper: false,
  leadSearch: true,
  deepSearch: true,
  sound: true,
  touch: true,
  speed: 1500,
  passSpeed: 'same',
  auto: false,
  sort: 'desc',
  name: 'Guest',
  ...read('settings', {}),
};
// Upgrade the legacy speed choices and flat-card layouts.
const playDelays = [500, 1000, 1500, 2000, 3000];
const passDelays = ['same', 0, 100, 250, 500, 750, 1000, 1500, 2000, 3000];
if (!playDelays.includes(pref.speed)) pref.speed = pref.speed === 125 ? 500 : 1500;
if (!passDelays.includes(pref.passSpeed)) pref.passSpeed = 'same';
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
  sortBy = pref.sort === 'asc' ? 'asc' : 'desc',
  topic = 'mixed',
  mode = Object.hasOwn(modes, pref.mode) ? pref.mode : 'single',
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
let updateReady = null,
  checkingUpdate = false,
  lastInput = -Infinity,
  refreshTimer;
function reloadButton() {
  return btn(
    'reload',
    ic('reload') +
      (checkingUpdate ? 'Checking…' : updateReady ? 'Update ready · Reload Guandan' : 'Reload'),
    'thin reloadApp',
    checkingUpdate ? 'disabled' : '',
  );
}
function appVersion() {
  return `<div class="appVersion"><small>V54 · Hybrid search</small>${reloadButton()}</div>`;
}
function timingPicker(key, label, delays) {
  const buttons = delays
    .map((ms) =>
      btn(
        key + ':' + ms,
        ms === 'same' ? 'Same' : ms / 1000 + 's',
        '',
        `aria-pressed="${pref[key] === ms}" ${ms === 'same' ? 'aria-label="Same as bot plays"' : ms === 0 ? 'aria-label="0 seconds, no added wait"' : ''}`,
      ),
    )
    .join('');
  return `<div class="stack timingPicker"><b>${label}</b><div role="group" aria-label="${label}" class="switch">${buttons}</div></div>`;
}
function settings() {
  modal(
    'Settings',
    `<div class="stack"><label class="small">Player name<input id="name" class="field" maxlength="20" value="${esc(pref.name)}"></label>
 <div>${toggle('coach', 'Coach', 'bulb', 'Pause on Inaccuracy or worse') + toggle('countHelper', 'Count helper', 'layers', 'Jokers, wilds, other level cards and aces') + toggle('deepSearch', 'Deep search', 'chart', 'Check up to 128 deals for hints and bots. Turns may take longer.') + toggle('leadSearch', 'Bomb search', 'layers', 'With 6–12 cards left, test whether to lead with a bomb or straight flush now or save it for later.') + toggle('sound', 'Sound', 'sound') + toggle('touch', 'Haptics', 'spark', 'On supported devices') + toggle('auto', 'Auto-pass', 'flip', 'Only when there’s no legal reply')}</div>
 <div class="stack"><b>Card order</b>${seg('layout', sortNames, sortBy)}</div>
 ${timingPicker('speed', 'Time between bot plays', playDelays)}
 ${timingPicker('passSpeed', 'Time before bot passes', passDelays)}
 ${view === 'table' && attempt?.practice ? '' : appVersion()}${btn('help', ic('info') + ' How to play', 'secondary')}${btn('close', 'Done', 'primary')}</div>`,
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
          'The level ranks above an ace, below the small and big jokers. The two hearts of that rank are wild in groups, except for jokers. Runs use natural ranks. An ace can be low or high. The orange 配 marks a wild. The big joker has red lettering and the small joker has black lettering. Turn on Count helper in Settings to see how many of each high rank the other three players hold in total. Tap the counts for a breakdown.',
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
          'Recent moves',
          'Tap the left arrow beside History to pause on the latest move. Use the arrows or swipe the table to review plays and passes. Tap any move in the list to jump to it. Live takes you back to the same turn.',
        ],
        [
          'Sorting your cards',
          'Cards of the same rank stack together. Level cards sit just below the jokers in strength. Tap the order button above your cards to reverse the stacks. Tap or slide across cards to select them.',
        ],
        [
          'Hand or game',
          'One hand starts with 27 cards each. The team finishing first wins 3 levels for first and second, 2 for first and third, or 1 for first and fourth. A full game starts at 2. Win a hand on your team’s A with your partner second or third to pass A. Three failed attempts reset that team to 2.',
        ],
        [
          'Tribute',
          'After the first hand, the last finisher gives their strongest non-wild card to the winner. If partners finish first and second, both opponents pay. Two big jokers on the paying side cancel tribute. Return a 2 through 10, excluding the level rank, even to your partner. If none qualify, return your lowest card. Double returns are revealed together. Tap the card beside a name to see the exchange. Tap Compare return EV to compare your choices.',
        ],
        [
          'Reading the coach',
          'Hand EV is the expected signed hand score. On the table it assumes the top network play before search. Tap EV for the outcome breakdown. V54 ranks your moves and hybrid search checks close decisions. With Bomb search on, the coach and bots also compare spending a bomb or straight flush with keeping it on some leads. Deep search checks up to 128 possible deals. Move reviews use 64 or 128 paired simulations. Early EV uses a separate forecast. Small gaps count as close calls. Estimates use your cards and public play. Hints and retries are kept separate from first-attempt stats.',
        ],
      ]
        .map(
          ([a, b], i) => `<details ${i ? '' : 'open'}><summary>${a}</summary><p>${b}</p></details>`,
        )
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
          .join(
            '',
          )}</select>${btn('level:1', ic('next'), '', 'aria-label="Next level"')}</span></div>`
      : `<div class="row opt"><span class="flex">${ic('layers')}Levels</span><b class="gold">2 to Ace</b></div>`;
  if (save)
    pick = `<div class="row opt"><span>${mode === 'full' ? 'Hand ' + save.round : 'In progress'} · Level ${ranks[save.level]}</span>${btn('new', 'New deal', 'thin')}</div>`;
  let opts =
    mode === 'puzzle'
      ? `<div class="row opt"><span class="flex">${ic('layers')}Focus</span><select id="focus" aria-label="Puzzle topic">${['mixed', 'adaptive', ...keys].map((k) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${topics[k]?.[0] || (k === 'mixed' ? 'Mixed' : 'Weakest skill')}</option>`).join('')}</select></div><div class="row opt"><span class="flex">${ic('clock')}Session</span><span class="gold">10 positions</span></div>`
      : pick + toggle('coach', 'Coach', 'bulb');
  return `<main class="lobby"><div class="brand"><img src="aces.svg" class="aces" alt=""><h1>Guandan</h1><div class="tag center">Trainer</div></div>
 <div class="panel">${seg('mode', modes, mode)}<div style="margin-top:5px">${opts}</div>${btn('deal', ic('play', true) + (save ? 'Resume ' + (mode === 'full' ? 'game' : 'hand') : mode === 'full' ? 'Start game' : mode === 'puzzle' ? 'Start puzzles' : 'Deal hand'), 'primary wide deal')}</div>
 ${appVersion()}${puzzlesEnabled ? `<div class="center under">${btn('daily', ic('calendar') + 'Daily puzzle')}<i></i>${btn('challenge', ic('trophy') + 'Challenge')}</div>` : ''}</main>`;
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
  scheduleRefresh();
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
    (k === 8 ? c.length + '-card bomb' : kinds[k]) +
    ' · ' +
    ranks[v === 13 ? level : v > 13 ? v - 1 : v]
  );
}
const redCard = (c) => c === 53 || (c < 52 && c % 2 === 1);
// Keep upright lettering proportional on both stacked and miniature cards.
const jokerWord =
  '<b class="jokerWord" aria-hidden="true">' +
  Array.from('JOKER', (c) => '<em>' + c + '</em>').join('') +
  '</b><svg aria-hidden="true" class="jokerDragon" viewBox="0 0 128 396"><use href="#joker-dragon" width="128" height="396"/></svg>';
// Draw the same silhouettes on iOS and desktop. A broad point and a short
// stem distinguish spades from the three separate lobes of a club.
const pipPaths = [
  'M12 .6C9 5 1 8.3 1 14a5.45 5.45 0 0 0 9.8 3.4C10.35 20 9 21.8 7 23.4h10c-2-1.6-3.35-3.4-3.8-6A5.45 5.45 0 0 0 23 14C23 8.3 15 5 12 .6Z',
  'M12 23C9 19 1 14 1 7.85C1 1 9-1.2 12 5.5 15-1.2 23 1 23 7.85 23 14 15 19 12 23Z',
  'M9.5 10.7a5.3 5.3 0 1 1 5 0l.4.6a5.2 5.2 0 1 1-1.5 5.95C13.75 20 15 21.85 17 23.5H7c2-1.65 3.25-3.5 3.6-6.25a5.2 5.2 0 1 1-1.5-5.95Z',
  'M12 .3 22 12 12 23.7 2 12Z',
];
const pips = pipPaths.map((path, i) => {
  const shape = `<path d="${path}"/>`;
  return `<span class="pip" data-suit="${suits[i]}" aria-hidden="true"><svg viewBox="0 0 24 24">${shape}</svg></span><svg aria-hidden="true" class="footPip" viewBox="0 0 24 24">${shape}</svg>`;
});
function face(c, lv, i) {
  const red = redCard(c),
    wild = c === lv * 4 + 1,
    j = c >= 52;
  const cls = 'card' + (red ? ' red' : '') + (wild ? ' wild' : '') + (j ? ' joker' : '');
  const v = j
    ? jokerWord
    : `<b>${ranks[rk(c)]}</b>${pips[c % 4]}${wild ? '<i aria-hidden="true">配</i>' : ''}`;
  return i == null
    ? `<span class="${cls}" aria-label="${cardName(c)}${wild ? ' wild' : ''}">${v}</span>`
    : btn(
        'card:' + i,
        v,
        cls,
        `data-i="${i}" aria-label="${cardName(c)}${wild ? ' wild' : ''}" aria-pressed="${selected.includes(i)}"`,
      );
}
// The wild is always the bottom card in the level stack.
// Reverse only the rank columns. Never reorder a rules-engine move in place.
const suitPriority = [3, 2, 1, 0]; // indexed by ♠ ♥ ♣ ♦
const suitOrder = (c, lv) => (c === lv * 4 + 1 ? 4 : suitPriority[c % 4]);
const bySuit = (a, b, lv) => suitOrder(a, lv) - suitOrder(b, lv);
function displayCards(cards, lv) {
  const groups = new Map();
  for (const card of cards) {
    const rank = rk(card);
    if (!groups.has(rank)) groups.set(rank, []);
    groups.get(rank).push(card);
  }
  return Array.from(groups.values()).flatMap((group) => group.sort((a, b) => bySuit(a, b, lv)));
}
// The engine stores physical cards by ID. Lay out the declared pattern for
// the table, including low aces and a wild in each missing rank's position.
function playCards([kind, key, cards], lv) {
  const sorted = displayCards(cards, lv);
  const copies = { 5: 1, 6: 2, 7: 3, 9: 1 }[kind];
  if (!copies && kind !== 4) return sorted;
  const wild = lv * 4 + 1;
  const rest = sorted.filter((c) => c !== wild);
  const ordered = [];
  const take = (rank, count) => {
    for (let i = 0; i < count; i++) {
      const index = rest.findIndex((c) => rk(c) === rank);
      ordered.push(index < 0 ? wild : rest.splice(index, 1)[0]);
    }
  };
  if (kind === 4) {
    take(key === 13 ? lv : key, 3);
    take(rest.length ? rk(rest[0]) : lv, 2);
  } else {
    for (let i = 0; i < cards.length / copies; i++) take((key + i + 12) % 13, copies);
  }
  return rest.length ? sorted : ordered;
}
const cardStrip = (cs, lv) =>
  `<span class="mini ${cs.length > 6 ? 'many' : ''}">${cs.map((c) => face(c, lv)).join('')}</span>`;
const mini = (cs, lv) => cardStrip(displayCards(cs, lv), lv);
const moveStrip = (m, lv) => cardStrip(playCards(m, lv), lv);
function sorted(s) {
  const strength = (c) => (rk(c) === s.level ? 12.5 : rk(c));
  const sign = sortBy === 'asc' ? 1 : -1;
  return [...s.hand].sort((a, b) => sign * (strength(a) - strength(b)) || bySuit(a, b, s.level));
}
function sortControl() {
  const label = sortNames[sortBy];
  return btn(
    'sort',
    (sortBy === 'asc' ? '↑ ' : '↓ ') + label,
    'thin orderButton',
    `aria-label="${label} order. Reverse card order"`,
  );
}
function changeSort(next) {
  const planning = view === 'organize';
  const hand = planning ? plan.s : view === 'table' ? current() : null;
  const before = hand && sorted(hand);
  pref.sort = sortBy = next;
  savePref();
  if (!hand) return;
  // Preserve the selected copy of each duplicate pair when reversing columns.
  const after = sorted(hand);
  const remap = (i) => after.indexOf(before[i]) + i - before.indexOf(before[i]);
  if (planning) {
    plan.ordered = after;
    plan.picks = plan.picks.map(remap);
    plan.groups = plan.groups.map((g) => g.map(remap));
  } else selected = selected.map(remap);
}
function handView(s, mode = 'table') {
  const planning = mode === 'plan';
  const cards = planning ? plan.ordered : sorted(s);
  const used = new Set(planning ? plan.groups.flat() : []);
  const empty = planning ? 'All cards grouped' : 'Your hand is empty. Watch the finish.';
  const groups = new Map();
  cards.forEach((c, i) => {
    if (used.has(i)) return;
    const rank = rk(c);
    if (!groups.has(rank)) groups.set(rank, []);
    const html = planning
      ? btn(
          'shapeCard:' + i,
          face(c, s.level),
          '',
          `aria-label="${cardName(c)}" aria-pressed="${plan.picks.includes(i)}"`,
        )
      : face(c, s.level, mode === 'table' ? i : null);
    groups.get(rank).push(html);
  });
  const id = mode === 'table' ? 'id="rack"' : '';
  if (!groups.size) return `<div class="rankPiles" ${id}><p class="muted">${empty}</p></div>`;
  const rows = Math.max(...[...groups.values()].map((g) => g.length));
  return `<div class="rankPiles" ${id} aria-label="Your hand" style="--cols:${groups.size};--rows:${rows}">${Array.from(
    groups,
    ([rank, group]) =>
      `<div class="pile" role="group" aria-label="${ranks[rank]} × ${group.length}" data-rank="${rank}">${group.join('')}</div>`,
  ).join('')}</div>`;
}
const current = () => table.view(me),
  mine = () => table.s.cur === me && table.s.phase < 2;
const booking = () => (table.game ? 'full' : 'single');
function saveGame() {
  if (series || attempt?.practice) return;
  return write(booking(), {
    ...table.save(),
    round: table.s.round,
    level: table.s.level,
    notes,
    id: attempt.id,
    elapsed: Date.now() - attempt.start,
    hints: attempt.hints,
    retryAt: attempt.retryAt,
    undone: attempt.undone,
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
    retryAt: base?.retryAt,
    undone: base?.undone || [],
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
  table.leadSearch = pref.leadSearch;
  table.deepSearch = pref.deepSearch;
  const state = table.s,
    thinking = attempt.showGift ? null : table.think();
  if (!attempt.showGift) prepareTurn(table, thinking);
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
    // Both delays start when the turn is displayed. The worker decides whether
    // this is a pass. Only wait for the time still left on the chosen clock.
    const started = performance.now();
    const playDelay = mine() ? 350 : pref.speed;
    const passDelay = mine() || pref.passSpeed === 'same' ? playDelay : pref.passSpeed;
    const active = () => view === 'table' && table.s === state && !sheet.open;
    timer = setTimeout(
      async () => {
        const scheduled = timer;
        if (thinking) await thinking;
        if (scheduled !== timer || !active()) return;
        const m = table.decision().m;
        const commit = () => {
          if (!active()) return;
          table.act(m);
          if (m[0]) fx('tap');
          fresh();
          saveGame();
          run();
        };
        const remaining = (m[0] === 0 ? passDelay : playDelay) - (performance.now() - started);
        if (remaining > 1) timer = setTimeout(commit, remaining);
        else commit();
      },
      Math.min(playDelay, passDelay),
    );
  }
}
const receivedCard = (c) => (c >= 52 ? 'a ' + cardName(c).toLowerCase() : cardName(c));
function cancelledText(s) {
  const names = GD.cancelledPayers(s).map((p) => who(p));
  if (!names.length) return '';
  if (names.length === 1) return names[0] + ' started with both big jokers.';
  if (names.includes('You')) return 'Your team started with both big jokers.';
  return names.join(' and ') + ' started with both big jokers between them.';
}
function showTribute(reviewing = false) {
  // During rewind only show exchanges that have happened in this frame.
  const s = view === 'lookback' ? lookback.frames[lookback.pos].s : current();
  // Keep each tribute alongside its own return, even if two pairs exchanged cards.
  const transfer = ([from, to, c, returned]) => `<div class="transfer">
    ${mini([c], s.level)}
    <div><b>${who(to)} received ${receivedCard(c)}</b>
    <small>${returned ? 'Return' : 'Tribute'} from ${from === me ? 'you' : who(from)}</small></div></div>`;
  const list = s.tribute
    .filter((t) => !t[3])
    .sort((a, b) => Number(b.slice(0, 2).includes(me)) - Number(a.slice(0, 2).includes(me)))
    .map((gift) => {
      const [from, to] = gift;
      const back = s.tribute.find((t) => t[3] && t[0] === to && t[1] === from);
      return `<div class="exchangePair${from === me || to === me ? ' minePair' : ''}">${transfer(gift)}
      ${back ? transfer(back) : `<div class="awaitReturn">${to === me ? 'Return' : who(to) + ' will return'} a card to ${from === me ? 'you' : who(from)}.</div>`}</div>`;
    })
    .join('');
  const hint =
    s.phase === 0
      ? `<p class="muted">Return a 2–10, excluding level cards. If none qualify, return your lowest card.${s.tribute.filter((t) => !t[3]).length > 1 ? ' Both returns are revealed together.' : ''}</p>`
      : '';
  const message = s.anti ? '<p>Tribute cancelled. ' + cancelledText(s) + '</p>' : list + hint;
  modal(
    'Hand ' + s.round + ' · Tribute',
    `<div class="stack">${message}${reviewing ? btn('close', 'Done', 'primary') : btn('acceptGift', 'Continue', 'primary')}</div>`,
    reviewing ? 'tributeReview' : 'gift',
  );
}
function seatName(s, p) {
  const gift = s.tribute.find(([, to]) => to === p);
  if (!gift) return who(p);
  const [from, , c, returned] = gift;
  const label = `${who(p)} received ${receivedCard(c)} from ${who(from)} ${returned ? 'as a return' : 'as tribute'}`;
  const mark = `<span class="tributeMark${returned ? ' returned' : ''}${redCard(c) ? ' red' : ''}${c >= 52 ? ' word' : ''}">${c >= 52 ? 'JOKER' : cardName(c)}</span>`;
  return btn(
    'tribute',
    `<span class="giftName">${who(p)}${mark}</span><span class="giftFrom">from ${from === me ? 'you' : who(from)}</span>`,
    'recipient',
    `aria-label="${label}. View exchange" title="${label}"`,
  );
}
function mySeat(s) {
  return `<strong>${seatName(s, me)}${s.hand.length <= 10 ? ` <small>· ${s.hand.length}</small>` : ''}</strong>`;
}
function seat(s, offset, actor = s.cur) {
  const p = (me + offset) % 4,
    active = p === actor && s.phase < 2,
    out = s.out.indexOf(p),
    n = s.counts[p];
  return `<div class="seat seat${offset} ${active ? 'active' : ''} ${offset === 2 ? 'ally' : ''}">
    <div class="backs"><i></i><i></i><i></i>${n <= 10 ? '<b>' + (n || '✓') + '</b>' : ''}</div>
    <strong>${seatName(s, p)}</strong>${out >= 0 ? '<small>' + orderTitles[out] + ' out</small>' : ''}</div>`;
}
// Count physical cards, including the two copies in each deck pair. Only use
// the viewing seat's hand and actions up to the displayed point in history.
function highCounts(s, trace) {
  const played = trace.flatMap(({ m }) => m[2]);
  const row = (rank, label, total, match) => {
    const held = s.hand.filter(match).length,
      used = played.filter(match).length;
    return { rank, label, held, used, left: total - held - used };
  };
  const wild = s.level * 4 + 1;
  const level = ranks[s.level];
  const high = [
    row(14, 'Big joker', 2, (c) => c === 53),
    row(13, 'Small joker', 2, (c) => c === 52),
    row('wild', 'Wild ' + level + '♥', 2, (c) => c === wild),
    row(s.level, 'Non-wild ' + level, 6, (c) => rk(c) === s.level && c !== wild),
  ];
  if (s.level !== 12) high.push(row(12, 'Aces', 8, (c) => rk(c) === 12));
  return high;
}
function countHelper(s, trace) {
  if (!pref.countHelper) return '';
  const high = highCounts(s, trace);
  const lines = high.map(({ rank, label, left }) => {
    const mark = rank === 'wild' ? '配' : rank > 12 ? 'J' : ranks[rank];
    return `<span class="rankTally${left ? '' : ' empty'}" data-rank="${rank}" title="${label}"><b>${mark}</b><strong>${left}</strong></span>`;
  });
  const label = high.map(({ label, left }) => label + ' ' + left).join(', ');
  return btn(
    'showCounts',
    lines.join(''),
    'highCounts',
    `aria-label="Count helper. In other hands, ${label}. Show breakdown"`,
  );
}
function countDetails() {
  if (!pref.countHelper || !['table', 'finish', 'lookback', 'replay'].includes(view)) return;
  const frame = view === 'lookback' ? lookback.frames[lookback.pos] : null;
  const s = frame ? frame.s : current();
  const high = highCounts(s, frame ? table.trace.slice(0, frame.count) : table.trace);
  const cancelled = cancelledText(s);
  const line = ({ label, held, used, left }) =>
    `<tr><th scope="row">${label}</th><td>${held}</td><td>${used}</td><td>${left}</td></tr>`;
  modal(
    'Count helper',
    `<div class="stack">
    <p>The numbers on the table show how many cards are left in the other three hands combined, including your partner’s.</p>
    <table class="countDetails"><thead><tr><th>Rank</th><th>Yours</th><th>Played</th><th>Left</th></tr></thead>
    <tbody>${high.map(line).join('')}</tbody></table>
    ${cancelled ? '<small>Tribute cancelled. ' + cancelled + '</small>' : ''}
    <small>配 counts the two ${ranks[s.level]}♥ wilds. The ${ranks[s.level]} row counts only spades, clubs and diamonds.</small>
    ${btn('close', 'Done', 'primary')}</div>`,
    'counts',
  );
}

function exchangeFace(c, level) {
  return `<div class="pile exchangeFace" data-rank="${rk(c)}">${face(c, level)}</div>`;
}
function trickView(s, status, own, trace = table.trace, actor, returned) {
  const t = trace.at(-1)?.t;
  const past = s.phase === 1 && actor == null && t != null && t !== s.trick;
  const actions = trace.filter((e) => e.t === t);
  const latest = new Map();
  let high;
  actions.forEach(({ p, m }, i) => {
    latest.set(p, { m, i });
    if (m[0]) high = p;
  });
  const placed = Array.from(latest, ([p, { m, i }]) => {
    const title = 'Play ' + (i + 1) + ' · ' + who(p) + ' · ' + (m[0] ? desc(m, s.level) : 'Pass');
    return `<div class="spot spot${rel(p, me)} ${p === high ? 'high' : ''} ${past ? 'previous' : ''} ${p === actor ? 'reviewed' : ''}" aria-label="${title}" data-seat="${p}">
      ${m[0] ? moveStrip(m, s.level) : '<span class="passed">Pass</span>'}</div>`;
  }).join('');
  const target = returned
    ? `<div class="onTable">${who(actor)} returned${exchangeFace(returned[2][0], s.level)}<small>to ${who(s.tribute.find((t) => t[1] === actor && !t[3])[0])}</small></div>`
    : !s.phase
      ? `<div class="onTable">${who(s.cur)} received${exchangeFace(
          s.tribute.find((t) => t[1] === s.cur && !t[3])[2],
          s.level,
        )}<small>from ${s.pending === me ? 'you' : who(s.pending)}</small></div>`
      : !actions.length
        ? `<div class="onTable"><div class="crest">♠</div><small>Opening trick</small></div>`
        : placed;
  const lead =
    actor != null
      ? returned
        ? 'Tribute'
        : 'Trick ' + (t + 1)
      : s.last && s.phase === 1
        ? who(s.owner) + ' · ' + desc(s.last, s.level)
        : past
          ? 'Last trick'
          : '';
  return `${countHelper(s, trace)}${[1, 2, 3].map((offset) => seat(s, offset, actor)).join('')}${target}
    <div class="turn ${own ? 'yours' : ''}" aria-live="polite">${lead ? '<span>' + lead + '</span>' : ''}${status}</div>`;
}
const evNum = (v) => (v >= 0.005 ? '+' : v <= -0.005 ? '−' : '') + Math.abs(v).toFixed(2);
const chance = (v) =>
  v > 1e-6 && v < 0.005
    ? '&lt;1%'
    : v > 0.995 && v < 0.999999
      ? '&gt;99%'
      : Math.round(100 * v) + '%';
const values = new WeakMap();
function handValue(g) {
  if (!values.has(g.s)) values.set(g.s, GD.estimate(g.view(g.s.cur), g.trace));
  return values.get(g.s);
}
function valueDetails(v) {
  const basis =
    v.basis === 'finish'
      ? '<p>You can go out first now. These odds assume you do.</p>'
      : v.basis === 'forced'
        ? '<p>Based on your only legal move.</p>'
        : v.basis === 'policy'
          ? '<p>Assumes the top network play before search.</p>'
          : '';
  const progress = table.game ? GD.expectedProgress(table.s, v.prob) : null;
  return `${basis}${v.late ? `<p>Based on ${v.n} simulated deals using the cards played and passes so far.</p>` : ''}<div class="evStats"><div><small>Hand EV</small><strong>${evNum(v.ev)}</strong></div>
    <div><small>Team win</small><strong>${chance(v.win)}</strong></div>
    <div><small>1–2 finish</small><strong>${chance(v.sweep)}</strong></div></div>
    <div class="outcomes">${v.prob.map((p, i) => `<span>${['−3', '−2', '−1', '+1', '+2', '+3'][i]}<b>${chance(p)}</b></span>`).join('')}</div>
    ${progress == null ? '' : `<p>Expected change in your level lead <b>${evNum(progress)}</b>. Your team can advance only as far as A.</p>`}`;
}
// Use the values as displayed, so the difference always agrees to the cent.
const evDiff = (after, before) =>
  evNum((Math.round(after.toFixed(2) * 100) - Math.round(before.toFixed(2) * 100)) / 100);
function pickLabel(f) {
  // Distinguish the original recommendation from stronger review evidence.
  const check = f.note?.check;
  if (check?.hand && check.hand.mean + 1.65 * check.hand.se < -0.1)
    return f.note.search === 'policy' ? 'Network pick' : 'Search pick';
  return 'Coach pick';
}
// Show the pair alongside the triple so e.g. 666JJ and 666AA are distinct.
function playName(m, level) {
  if (m[0] !== 4) return desc(m, level);
  const triple = m[1] === 13 ? level : m[1];
  const pair = m[2].find((c) => c !== level * 4 + 1 && rk(c) !== triple);
  return pair == null ? desc(m, level) : ranks[triple] + ' full of ' + ranks[rk(pair)];
}
const forecastPage = 5;
function forecastRows(f, compare) {
  const { ranked, move, value, selected } = f;
  const find = (m) => m && ranked.find((x) => same(x.m, m));
  // Keep the first page intact. Include comparisons below it without
  // displacing a higher-ranked play or counting the same move twice.
  const visible = new Set(ranked.slice(0, forecastPage));
  for (const row of [move, compare, find(value?.baseline), ranked.find((x) => !x.m[0])])
    if (row) visible.add(row);
  for (const item of f.attempts || []) {
    const row = find(item.note.m);
    if (row) visible.add(row);
  }
  visible.add(selected);
  for (const row of ranked) {
    if (visible.size >= (f.forecastLimit || forecastPage)) break;
    visible.add(row);
  }
  return ranked.filter((row) => visible.has(row));
}
function forecastNumbers(v) {
  return v ? [evNum(v.ev), chance(v.win), chance(v.sweep)] : ['…', '…', '…'];
}
// Never show a provisional penalty. Every alternative uses the same cutoff,
// paired deals, progress cap and rounding as a committed move.
function forecastRating(f, row) {
  if (row === f.move) return noteRating(f.note);
  if (row === f.best) return 'Best';
  const gap = Math.max(0, f.topScore - row.q);
  let check;
  if (f.s.phase && needsReview(gap)) {
    if (!f.best.scores || !row.scores) return null;
    check = GD.compareScores(f.s, f.best.scores, row.scores, f.game);
  }
  return noteRating({ gap: gradeGap(gap, check), check });
}
function setPreview(row, data) {
  row.outlook ??= data.outlook;
  if (data.groups) row.groups ??= data.groups;
  if (data.scores) row.scores = data.scores;
}
// Reuse the turn's previews, including any check still running when the
// player opened the coach. Stop queuing rows after a screen change.
async function fillForecasts(f, body) {
  if (!body) return;
  const current = () => body.isConnected && feedback === f;
  const load = async (row, verify) => {
    const entry = (f.preview ??= previewCache(f.s, f.trace));
    let data = await previewMove(entry, row.m, verify);
    if (!current()) return;
    if (!data) {
      await new Promise(requestAnimationFrame);
      if (!current()) return;
      data = GD.reviewAction(f.s, f.trace, row.m, verify);
      entry.ready.set(row.m.join(), data);
    }
    setPreview(row, data);
  };
  for (const tr of body.querySelectorAll('tr[aria-busy]')) {
    if (!current()) return;
    const choice = f.ranked[Number(tr.dataset.index)];
    const verify = !forecastRating(f, choice);
    if (verify && !f.best.scores) await load(f.best, true);
    if (!current()) return;
    if (!choice.outlook || (verify && !choice.scores)) await load(choice, verify);
    if (!current()) return;
    const labels = forecastNumbers(choice.outlook);
    tr.querySelectorAll('td b').forEach((cell, i) => {
      cell.innerHTML = labels[i];
    });
    const grade = forecastRating(f, choice);
    tr.querySelector('.forecastIcon').innerHTML = medal(grade);
    tr.querySelector('.forecastGrade').textContent = grade;
    tr.removeAttribute('aria-busy');
  }
}
function compareValues(f, compare) {
  const { s, move, selected, best, value, ranked } = f;
  const choices = forecastRows(f, compare);
  for (const choice of choices) {
    if (value?.baseline && same(choice.m, value.baseline)) choice.outlook ??= value;
    if (choice === move || choice === best || choice === compare || choice === selected)
      choice.outlook ??= GD.estimate(s, f.trace, choice.m);
  }
  const label = (c) => playName(c.m, s.level);
  const line = (c) => {
    const i = ranked.indexOf(c),
      active = c === selected,
      grade = forecastRating(f, c);
    const cards = playCards(c.m, s.level).map(cardName).join(' ');
    const duplicate = choices.some((other) => other !== c && label(c) === label(other));
    const wild = c.m[2].includes(s.level * 4 + 1) && c.m[0] > 1 && c.m[0] !== 11;
    const text =
      esc(label(c)) +
      (wild ? ' <span class="wildMark">配</span>' : '') +
      (duplicate ? `<small>${esc(cards)}</small>` : '') +
      (value?.baseline && c !== best && same(c.m, value.baseline)
        ? `<small>${value.basis === 'finish' ? 'Go out' : 'Network pick'}</small>`
        : '');
    const content = `<span class="forecastIcon">${grade ? medal(grade) : ''}</span>
      <span>${text}<small>#${i + 1} · <span class="forecastGrade">${grade || 'Checking…'}</span>${c === move ? ' · You' : ''}</small></span>`;
    return `<tr class="forecastMove${active ? ' afterEV' : ''}" data-index="${i}" ${c.outlook && grade ? '' : 'aria-busy="true"'}>
     <th scope="row">${btn('forecast:' + i, content, 'forecastPick', `aria-pressed="${active}" title="${esc(cards || label(c))}"`)}</th>
     ${forecastNumbers(c.outlook)
       .map((v) => `<td><b>${v}</b></td>`)
       .join('')}</tr>`;
  };
  const prediction = selected.outlook;
  const reference = best.outlook;
  const anchor = value?.baseline && choices.find((c) => same(c.m, value.baseline));
  const progress = f.game ? GD.expectedProgress(s, prediction.prob) : null;
  const remaining = ranked.length - choices.length;
  const more =
    remaining || f.forecastLimit
      ? `<div class="forecastMore">
    ${remaining ? btn('moreForecasts', 'Show ' + Math.min(forecastPage, remaining) + ' more', 'thin') : ''}
    ${f.forecastLimit ? btn('fewerForecasts', 'Show fewer', 'thin') : ''}
    <small>${choices.length} of ${ranked.length}</small></div>`
      : '';
  return `<div class="forecast"><div class="forecastScroll"><table aria-label="Expected results for your team">
    <thead><tr><th>${reference.late ? reference.n + ' simulated deals' : 'Hand forecast'}</th><th>EV</th><th>Win</th><th>1–2</th></tr></thead>
    <tbody>${choices.map(line).join('')}</tbody>
    </table></div>${more}
    ${value && anchor !== best ? `<div class="row change"><span>${value.basis === 'finish' ? 'EV vs going out' : 'EV vs network pick'}</span><b>${evDiff(prediction.ev, value.ev)} levels</b></div>` : ''}
    ${selected !== best ? `<div class="row change"><span>EV vs ${pickLabel(f).toLowerCase()}</span><b>${evDiff(prediction.ev, reference.ev)} levels</b></div>` : ''}
    ${progress == null ? '' : `<div class="row change"><span>Level lead change · capped at A</span><b>${evNum(progress)}</b></div>`}
    </div>`;
}
function planFor(s, choice) {
  if (s.phase === 0) return [];
  if (choice.groups) return choice.groups;
  const cards = s.hand.slice();
  for (const c of choice.m[2]) cards.splice(cards.indexOf(c), 1);
  return (choice.groups = GD.groupHand(cards, s.level));
}
function remainder(s, choice) {
  const cards = sorted(s);
  for (const c of choice.m[2]) cards.splice(cards.indexOf(c), 1);
  if (!cards.length) return '<b class="gold">You go out with this play.</b>';
  const groups = planFor(s, choice);
  const label = choice.m[0] ? 'After ' + desc(choice.m, s.level) : 'After passing';
  return `<div class="row"><b>${esc(label)}</b><small>${cards.length} ${cards.length === 1 ? 'card' : 'cards'} left</small></div>
    ${handView({ ...s, hand: cards }, 'preview')}
    ${
      groups.length
        ? `<details class="groupExample"><summary>See one way to go out in ${groups.length} ${groups.length === 1 ? 'play' : 'plays'}</summary>
    <p class="small">Each row is a legal play if you lead. You may need more turns if another player takes the lead.</p>
    ${groups.map((m) => `<div class="row"><small>${desc(m, s.level)}</small>${lineMove(m, s.level)}</div>`).join('')}</details>`
        : ''
    }`;
}
// Look back through the current hand without replacing or advancing the live table.
let lookback = null;
const handStart = () => table.log.lastIndexOf(null) + 1;
const moveCount = () =>
  table.s.phase === 0
    ? current().tribute.filter((t) => t[3]).length
    : table.log.length - handStart();
function historyControls(pos = null) {
  const n = moveCount();
  const previous = btn(
    'recent:-1',
    ic('back'),
    'historyStep',
    'aria-label="Previous move" title="Previous move" ' + (!n || pos === 0 ? 'disabled' : ''),
  );
  const next = btn(
    'recent:1',
    ic('next'),
    'historyStep',
    'aria-label="Next move" title="Next move" ' + (pos == null || pos === n ? 'disabled' : ''),
  );
  const label = pos == null ? ic('history') + 'History' : pos + ' / ' + n;
  return `<div class="historyControls" role="group" aria-label="Move history">${previous}${btn('log', label, 'historyList', 'aria-label="Open move list"')}${next}</div>`;
}
function timeline() {
  const saved = table.save(),
    base = handStart();
  const copy = new Table({ ...saved, log: saved.log.slice(0, base) });
  const frames = [{ s: copy.view(me), count: 0 }];
  for (const m of saved.log.slice(base)) {
    const p = copy.s.cur;
    copy.act(m, true);
    const s = copy.view(me);
    const faceDown = m[0] === 11 && s.phase === 0 && p !== me;
    frames.push({ s, count: copy.trace.length, p, m, faceDown });
  }
  return { frames, started: Date.now(), pos: frames.length - 1 };
}
function seekMove(pos) {
  if (!['table', 'finish', 'lookback'].includes(view) || !moveCount()) return;
  if (sheet.open) close();
  clearTimeout(timer);
  drag = null;
  if (view !== 'lookback') lookback = timeline();
  view = 'lookback';
  const n = moveCount();
  pos = Math.max(0, Math.min(pos, n));
  lookback.pos = pos;
  const { s, p, m, count, faceDown } = lookback.frames[pos];
  const trace = table.trace.slice(0, count);
  const tribute = m?.[0] === 11;
  const caption = !m
    ? 'Dealt'
    : faceDown
      ? who(p) + ' chose a return'
      : who(p) + (m[0] === 0 ? ' passed' : (tribute ? ' returned ' : ' · ') + desc(m, s.level));
  const descAt = (index) => {
    if (index === 0) return 'Deal';
    const frame = lookback.frames[index];
    if (frame.faceDown) return who(frame.p) + ' · Face down';
    return (
      who(frame.p) + ' · ' + (frame.m[0] === 11 ? 'Return ' : '') + desc(frame.m, frame.s.level)
    );
  };
  const first = Math.max(0, Math.min(pos - 1, n - 2));
  const nearby = Array.from({ length: Math.min(3, n + 1) }, (_, i) => {
    const index = first + i;
    const label = `<small>${index === 0 ? 'Deal' : 'Move ' + index}</small><b>${index === 0 ? 'Opening hand' : esc(descAt(index))}</b>`;
    return index === pos
      ? `<div aria-current="step">${label}</div>`
      : btn('jump:' + index, label, 'neighbor');
  }).join('');
  const back = attempt.finished
    ? btn('live', 'Result', 'live', 'aria-label="Back to final play"')
    : btn('live', ic('play', true) + 'Live', 'live', 'aria-label="Back to live play"');
  app.innerHTML = `<main class="boardWrap browsing">
    <header>${circle('live', 'back', 'Return to table')}<div class="grow"><h3>Move history</h3><small>${attempt.finished ? 'Hand complete' : 'Game paused'}</small></div>${circle('log', 'history', 'Play history')}</header>
    <div class="felt"><div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>
    ${trickView(s, caption, false, trace, p, tribute && !faceDown ? m : null)}</div>
    <div class="trail">${historyControls(pos)}${back}</div>
    <div class="handBar row">${mySeat(s)}
    <input id="seekMove" aria-label="Review move" type="range" min="0" max="${n}" value="${pos}"></div>
    ${handView(s, 'replay')}
    <div class="moveNeighbors">${nearby}</div>
  </main>`;
}
function stepHistory(delta) {
  if ((view === 'table' || view === 'finish') && delta < 0) seekMove(moveCount());
  else if (view === 'lookback') seekMove(lookback.pos + delta);
}
function returnLive() {
  if (view !== 'lookback') return;
  turnStart += Date.now() - lookback.started;
  lookback = null;
  run();
}

// Reuse the same return previews across changes of card, sort order and history.
const returnValues = new WeakMap();
function returnValue(m, g = table) {
  if (!returnValues.has(g.s)) returnValues.set(g.s, new Map());
  const cache = returnValues.get(g.s),
    c = m[2][0];
  if (!cache.has(c)) cache.set(c, GD.estimate(g.view(g.s.cur), [], m));
  return cache.get(c);
}
const estimateText = (v) =>
  `${v.basis === 'finish' ? 'Go out · ' : ''}EV <b>${evNum(v.ev)}</b> · Win <b>${chance(v.win)}</b> ${ic('info')}`;
// The bot return policy uses hand-shape points, which have no level units.
// Use the same matched-deal forecasts and displayed precision as Compare returns.
function rankedReturns(g, savedNote) {
  const moves = g.options();
  const currentRules = moves.length;
  // Keep previous choices reviewable without offering them in a new hand.
  if (savedNote) {
    for (const m of [savedNote.m, savedNote.b])
      if (m && !moves.some((x) => same(m, x))) moves.push(m);
  }
  return moves
    .map((m, i) => {
      const outlook = returnValue(m, g);
      return { m, outlook, q: Number(outlook.ev.toFixed(2)), oldRule: i >= currentRules };
    })
    .sort((a, b) => b.outlook.ev - a.outlook.ev);
}
function receivedText(s) {
  const gift = s.tribute.find((t) => t[1] === s.cur && !t[3]);
  return gift ? `You received ${receivedCard(gift[2])} from ${who(gift[0], s.cur)}.` : '';
}
function returnPanel() {
  const state = table.s;
  const moves = table.options();
  const selectedCard = picked()[0];
  const pending =
    state.tribute.filter((t) => !t[3]).length - state.tribute.filter((t) => t[3]).length;
  modal(
    'Compare returns',
    `<div class="stack">
    <p class="small">${receivedText(state)} Estimated team results after your return. ${pending > 1 ? 'Your partner’s return is simulated. ' : ''}Tap a row to select a card.</p>
    <div class="returnGrid" id="returnList" aria-live="polite"><p class="muted">Comparing returns…</p></div>
    <small>These are estimates from 32 possible deals. Small differences can be noise. Hint picks the highest EV. Returns tied at the displayed precision get the same grade.</small></div>`,
    'returnEV',
  );
  const list = $('returnList'),
    results = [];
  // Yield between groups of cards so the dialog is responsive on phones.
  function fill() {
    if (!list.isConnected || !sheet.open || table.s !== state) return;
    const start = performance.now();
    while (results.length < moves.length) {
      const m = moves[results.length];
      results.push({ m, v: returnValue(m) });
      if (performance.now() - start >= 12 && results.length < moves.length)
        return requestAnimationFrame(fill);
    }
    results.sort((a, b) => b.v.ev - a.v.ev);
    movesPanel.items = results.map((r) => r.m);
    list.innerHTML =
      `<div class="returnRow"><span>Card</span><span>EV</span><span>Win</span><span>1–2</span></div>` +
      results
        .map(({ m, v }, i) =>
          btn(
            'pick:' + i,
            `${mini(m[2], state.level)}<b>${evNum(v.ev)}</b><span>${chance(v.win)}</span><span>${chance(v.sweep)}</span>`,
            'returnRow',
            `aria-pressed="${m[2][0] === selectedCard}"`,
          ),
        )
        .join('');
  }
  requestAnimationFrame(fill);
}
function tableBar(s, own, canHint) {
  const show = own && pref.coach && canHint && s.phase === 1 && !series;
  const waiting = show && !values.has(table.s) && previews.get(table.s)?.initial;
  const v = show && !waiting ? handValue(table) : null;
  const current = table.trace.at(-1);
  const line =
    own && s.phase === 0
      ? btn('returnEV', '', 'estimate', 'id="returnEV" aria-live="polite"')
      : waiting
        ? btn('ev', 'EV …', 'estimate', 'id="liveEV" aria-busy="true" disabled')
        : v
          ? btn('ev', estimateText(v), 'estimate')
          : `<span>${current ? who(current.p) + ' · ' + desc(current.m, s.level) : s.phase ? 'Opening trick' : 'Tribute'}</span>`;
  return `<div class="trail">${historyControls()}${line}</div>`;
}
function board() {
  const s = current(),
    puz = !!series,
    own = mine(),
    full = table.game,
    canHint = !puz || !series.duel;
  const title = puz
    ? series.title
    : attempt.practice
      ? 'Practice'
      : full
        ? 'Full Game'
        : 'Single Hand';
  const detail = puz ? `${series.at + 1} / ${series.ids.length}` : full ? `Hand ${s.round}` : '';
  const ret = s.phase === 0;
  const status = own
    ? ret
      ? 'Choose a return'
      : puz
        ? 'Find your play'
        : s.last
          ? 'Your turn'
          : 'Your lead'
    : s.counts[me]
      ? who(s.cur) + (ret ? ' returns' : s.last ? ' to play' : ' leads')
      : 'You finished ' + orderTitles[s.out.indexOf(me)];
  const team = full
    ? `<span>Us <b>${ranks[s.levels[me % 2]]}</b> &nbsp; Them <b>${ranks[s.levels[1 - (me % 2)]]}</b></span>`
    : puz
      ? topics[series.ids[series.at].split('-')[0]][0]
      : 'Trick ' + (s.trick + 1);
  app.innerHTML = `<main class="boardWrap">
 <header>${circle('leave', 'back', 'Leave table')}<div class="grow"><h3>${title} ${detail ? '<small> · ' + detail + '</small>' : ''}</h3><small>${team}</small></div>
 ${!puz ? circle('toggle:coach', 'bulb', pref.coach ? 'Coach on' : 'Coach off', `aria-pressed="${pref.coach}"`) : ''}
 ${circle('log', 'history', 'Play history')}${circle('settings', 'tune', 'Table settings')}</header>
 <div class="felt">
 <div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>${btn('help', ic('info'), 'info', 'aria-label="Rules"')}
 ${trickView(s, status, own)}${moveBadge()}
 </div>
 ${tableBar(s, own, canHint)}
 <div class="handBar row">${mySeat(s)}<div class="flex">
 ${sortControl()}
 ${canHint ? btn('hint', ic('bulb') + 'Hint', 'thin', own ? '' : 'disabled') : ''}${btn('options', ic('layers') + 'Moves', 'thin', own ? '' : 'disabled')}</div></div>
 ${handView(s)}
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
  if (mineNow && view === 'table') prioritizeMove(table.s, opts[0]);
  const preview = $('returnEV');
  if (preview) {
    preview.innerHTML = opts.length
      ? estimateText(returnValue(opts[0]))
      : 'Compare return EV ' + ic('info');
    preview.title = opts.length
      ? 'Estimated result after returning ' + desc(opts[0])
      : 'Compare all legal returns';
  }
  const s = table.s;
  const base =
    s.phase === 0
      ? (table.options()[0][1] > 8
          ? 'Return your lowest card to '
          : 'Return a non-level 2–10 to ') + who(s.pending)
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
          ? s.phase === 0
            ? cs.some((c) => rk(c) === s.level)
              ? 'Level cards cannot be returned'
              : base
            : 'Select a legal combination'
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
      row((declare ? 'use:' : 'pick:') + i, null, desc(m), '', moveStrip(m, table.s.level)),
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
  const s = current(),
    interactive = ['table', 'finish', 'lookback'].includes(view);
  let prev = -1,
    pos = 0;
  function event(html) {
    pos++;
    return interactive
      ? btn('jump:' + pos, html, 'row event', lookback?.pos === pos ? 'aria-current="step"' : '')
      : `<div class="row event">${html}</div>`;
  }
  let text = s.tribute
    .map(([a, b, c, r]) => {
      const desc = `<span>${who(a)} ${r ? 'returned' : 'gave'} ${cardName(c)} to ${who(b)}</span>`;
      return r ? event(desc) : `<p>${desc}</p>`;
    })
    .join('');
  for (const { p, m, t } of table.trace) {
    if (prev !== t) {
      text += `<div class="kicker line" style="padding-top:12px;margin-top:12px">Trick ${t + 1}</div>`;
      prev = t;
    }
    text += event(
      `<span class="${rel(p, me) % 2 ? '' : 'gold'}"><small>${pos + 1}</small> ${who(p)}</span>${m[0] ? moveStrip(m, s.level) : '<small>Pass</small>'}`,
    );
  }
  modal(
    'Play history',
    (interactive && pos ? '<small>Tap any move to review it at the table.</small>' : '') +
      '<div id="trickLog">' +
      (text || '<p>No cards played yet.</p>') +
      '</div>',
  );
  const list = $('trickLog'),
    active = list.querySelector('[aria-current]');
  if (active) active.scrollIntoView({ block: 'center' });
  else list.scrollTop = list.scrollHeight;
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
const gradeBands = [
  [0, 'Best', 'Top choice or tied for best'],
  [0.0001, 'Excellent', 'Very close to the top choice'],
  [0.1, 'Inaccuracy', 'A small step down'],
  [0.27, 'Mistake', 'A clearer loss of value'],
  [0.58, 'Blunder', 'A large missed opportunity'],
];
const gradeGap = (gap, check) =>
  check?.close ? 0 : Math.round(Math.min(gap, check?.supported ?? Infinity) * 10000) / 10000;
const needsReview = (gap) => gap >= gradeBands[2][0];
const rating = (gap) => gradeBands.findLast(([min]) => Math.max(0, gap) >= min)[1];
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
const unassisted = (n) => !n.hint && !n.retry;
const graded = (a) => firsts(a).flatMap((r) => r.notes.filter(unassisted));
const accuracy = (ns) => (ns.length ? Math.round(avg(ns.map((n) => points(n.gap)))) + '%' : '—');
const gradeSymbols = {
  Best: ic('star', true),
  Excellent:
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M3 10h4v11H3zm6 0 4-5 .8-3c3 0 3 2 2.7 4L16 9h4q3 0 2 3l-2 7q-.5 2-3 2H9z"/></svg>',
  Inaccuracy: '?!',
  Mistake: '?',
  Blunder: '??',
};
const medal = (label) =>
  `<span aria-hidden="true" class="medal ${label.toLowerCase()}">${gradeSymbols[label]}</span>`;
const noteRating = (n) => (n.check?.close ? 'Excellent' : rating(n.gap));
function scoreLabel(g, check) {
  const label = noteRating({ gap: g, check });
  return `<span class="grade">${medal(label)}${label}</span>`;
}
// A forced play or auto-pass retires the previous grade. Bot actions leave it in place.
function lastDecision() {
  if (!pref.coach || series || table.s.phase > 1) return;
  const n = notes.at(-1);
  if (!n) return;
  const i = table.trace.findLastIndex((e) => e.p === me);
  if (n.m[0] === 11 && i < 0 && n.at >= handStart() && n.at < table.log.length) return n;
  if (i >= 0 && n.at === table.log.length - table.trace.length + i) return n;
}
function moveBadge() {
  const n = lastDecision();
  if (!n) return '';
  const label = noteRating(n);
  if (n.m[0] === 11) {
    const acc = accuracy([n]);
    return btn(
      'lastMove',
      medal(label) + `<span>${acc}</span>`,
      'moveBadge returnBadge',
      `aria-label="Review tribute return, ${label}, ${acc} accuracy" title="Tribute return · ${label}"`,
    );
  }
  return btn(
    'lastMove',
    medal(label),
    'moveBadge',
    `aria-label="Review your last move, rated ${label}" title="${label} · Review move"`,
  );
}
function reviewLastMove() {
  if (view !== 'table') return;
  const note = lastDecision();
  if (!note) return;
  clearTimeout(timer);
  // Recreate the information available at the decision, even after opponents have replied.
  const report =
    lastReport?.note === note
      ? lastReport.report
      : analyze(
          new Table({ ...table.save(), log: table.log.slice(0, note.at) }),
          note.m,
          true,
          note,
        );
  if (lastReport?.note === note) attachPreviews(report, lastReport.entry);
  feedback = { ...report, note, selected: report.move, pausedAt: Date.now() };
  showFeedback();
  window.scrollTo(0, 0);
}
function gradeKey() {
  const check = view === 'feedback' ? feedback.note.check : null;
  const gap = view === 'feedback' ? (check?.close ? check.policyGap : feedback.note.gap) : null;
  const returning = gap != null && feedback.note.m[0] === 11;
  const rules = check
    ? 'The coach played your move and its pick on the same ' +
      check.n +
      ' possible deals. ' +
      (check.close
        ? 'There was no clear loss, so your move received full accuracy credit.'
        : check.supported != null
          ? 'The grade is limited to the advantage that remains after allowing for variation between deals.'
          : 'The comparison supported the coach’s pick. The network score sets the grade.') +
      (check.progress
        ? ' Near A the coach also checks how far each team can actually advance.'
        : '')
    : returning
      ? 'The coach compares every legal return on the same 32 possible deals. The gap is the difference in displayed EV from the best return, in levels.'
      : gap != null && !feedback.note.policy
        ? 'This hand used V6. The gap measures how far your play scored below its top choice.'
        : (gap != null && feedback.note.policy === 18 ? 'V18' : 'V54') +
          ' ranks the moves. Hybrid search checks close choices using possible deals. Its pick gets full credit. A new penalty needs support from a direct comparison on 64 or 128 deals. Earlier reviews keep their original grades.';
  const intro =
    gap == null
      ? 'Tap the symbol on the table to review your last move. The coach pauses play automatically for Inaccuracy, Mistake and Blunder.'
      : check?.close
        ? 'The original network gap was <b>' +
          gap.toFixed(4) +
          '</b>. The paired check overrode that penalty.'
        : 'Your recorded score gap was <b>' +
          gap.toFixed(4) +
          '</b>. Each grade starts at the gap shown below.';
  modal(
    'Coach ratings',
    `<div class="stack"><p class="small">${rules}</p><p class="small">${intro}</p>
    ${gradeBands.map(([min, , meaning]) => `<div class="row">${scoreLabel(min)}<small>${gap == null ? meaning : min.toFixed(4)}</small></div>`).join('')}
    <p class="small">${returning ? 'Return accuracy starts at 100%. Each 0.01 level beyond a 0.10 gap costs one percentage point. Small forecast differences can be noise.' : 'Play ratings use the coach’s ranking and can differ from forecast EV. Tribute returns use the displayed EV gap.'}</p>${btn('close', 'Got it', 'primary')}</div>`,
  );
}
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
  sendPending();
}
function analyze(g, m, coaching = true, savedNote = null) {
  // A saved review keeps the recommendation and grade made at the table.
  const s = g.view(g.s.cur),
    ranked = !s.phase
      ? rankedReturns(g, savedNote)
      : g.score(m, !!savedNote && !savedNote.policy, savedNote?.policy ?? 43),
    top = ranked[0],
    pick = savedNote ? savedNote.b : !s.phase ? top.m : g.decision().m,
    best = ranked.find((r) => same(pick, r.m)) || top,
    move = ranked.find((r) => same(m, r.m));
  if (best !== top) ranked.unshift(ranked.splice(ranked.indexOf(best), 1)[0]);
  // Search compares a short list. Give its pick full credit without inventing
  // scores for unsearched moves or calling a policy tie a mistake.
  const gap = savedNote?.gap ?? (move === best ? 0 : Math.max(0, top.q - move.q));
  return {
    s,
    game: g.game,
    ranked,
    topScore: top.q,
    best,
    move,
    gap,
    value: coaching && s.phase ? handValue(g) : null,
    trace: coaching ? g.trace.slice() : [],
  };
}
function wildFlush(s, best, move) {
  const wild = s.level * 4 + 1;
  const suit = best[2].find((c) => c !== wild) % 4;
  const natural = best[2].filter((c) => c !== wild);
  const missing = Array.from({ length: 5 }, (_, i) => ((best[1] + 12 + i) % 13) * 4 + suit).filter(
    (c) => !natural.includes(c),
  );
  const names = missing.map(cardName).join(' and ');
  const fill =
    missing.length === 2
      ? `Both ${cardName(wild)} cards fill the ${names} slots.`
      : missing[0] === wild
        ? `${cardName(wild)} plays at its own rank.`
        : `${cardName(wild)} stands in for ${names}.`;
  const left = s.hand.slice();
  for (const c of move[2]) left.splice(left.indexOf(c), 1);
  const preserved = best[2].every((c) => {
    const i = left.indexOf(c);
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
  const effect =
    s.last && s.last[0] < 8
      ? 'This straight flush takes the lead and can only be beaten by a higher straight flush, six or more of a kind, or all four jokers.'
      : 'The straight flush sheds five cards and beats any four- or five-card bomb.';
  const keep =
    preserved && !same(move, best)
      ? move[0]
        ? ' Your play keeps this straight flush available.'
        : ' Passing keeps this straight flush available.'
      : '';
  return fill + ' ' + effect + keep;
}
// Use observable facts and layout features for coaching. Scores are relative to this choice set.
function explain({ s, best, move, gap, ranked, note, game, trace }) {
  if (s.phase === 0) {
    const name = (c) => cardName(c.m[2][0]);
    if (move === best)
      return `Returning ${name(move)} to ${who(s.pending)} had the highest estimated team EV across 32 possible deals.`;
    if (!gap) return `Returning ${name(move)} tied ${name(best)} for the highest displayed EV.`;
    return `Returning ${name(move)} to ${who(s.pending)} came out ${gap.toFixed(2)} levels below ${name(best)} across the same 32 possible deals.`;
  }
  if (note?.check?.close) {
    const p = best.m;
    const { hand, n } = note.check;
    let reason =
      hand && hand.mean + 1.65 * hand.se < -0.1
        ? `Your play scored higher across the ${n} simulated deals. You get full credit.`
        : `No clear loss across ${n} deals. You get full credit.`;
    const played = move.m;
    if (
      !s.last &&
      p[0] === 1 &&
      p[2][0] === 53 &&
      s.hand.length === 6 &&
      played[0] === 4 &&
      !played[2].includes(53)
    ) {
      reason +=
        ' If someone bombs your big joker, you still have to get the lead back or beat another full house. Leading the full house leaves the joker to go out over a lower single.';
    } else if (!s.last && p[0] === 6 && p[1] === 10 && played[0] === 4) {
      reason +=
        ' Only Q–A pairs or a bomb can beat J–K pairs. A higher full house can beat your lead.';
      if (planFor(s, move).some((m) => m[0] === 6 && m[1] === 11))
        reason += ' Your line keeps Q–A for later.';
    } else if (
      s.last &&
      s.owner === (s.cur + 2) % 4 &&
      !played[0] &&
      p[0] === 1 &&
      p[2][0] === 52 &&
      s.hand.length === 2 &&
      trace?.flatMap((x) => x.m[2]).filter((c) => c === 53).length === 2
    ) {
      const last = cardName(s.hand.find((c) => c !== 52) ?? 52);
      reason += ` Both big jokers are gone. Only a bomb can beat your small joker. If it holds, lead ${last} to go out. Passing saves the joker for another single.`;
    } else if (s.last && !move.m[0] && p[0] === 2 && p[1] === 13) {
      const wild = 4 * s.level + 1;
      const natural = s.hand.filter((c) => c !== wild && c >> 2 === s.level);
      const straight = [8, 9, 10, 11, 12].every((r) =>
        s.hand.some((c) => c !== wild && c >> 2 === r),
      );
      if (
        s.level >= 8 &&
        straight &&
        natural.length === 2 &&
        s.hand.includes(wild) &&
        !p[2].includes(wild)
      )
        reason +=
          ' Passing keeps a natural 10–A. If you play the pair, that straight will need your wild ' +
          cardName(wild) +
          '.';
      else reason += ' Passing saves the level pair. Playing it takes the lead for now.';
    } else if (s.last && !move.m[0] && rel(s.owner, s.cur) === 2)
      reason += ' Passing gives your partner a chance to keep the lead.';
    else if (p[0] === 9 && p[2].includes(s.level * 4 + 1) && !move.m[2].includes(s.level * 4 + 1))
      reason += ' Your play saves the wild. The coach would spend it on a straight flush.';
    if (game && s.levels[s.cur % 2] === 11) reason += ' Any win takes your team to A.';
    return reason;
  }
  const b = best.m,
    other =
      (gap < 0.0001 ? ranked.find((r) => Math.abs(r.q - best.q) > 0.0001) : move) || ranked[1];
  const partner = s.last && rel(s.owner, s.cur) === 2;
  const tips = [];
  if (b[2].length === s.hand.length)
    return 'This play empties your hand immediately. Your finishing place is locked in even if another player beats it.';
  if (b[0] === 9 && b[2].includes(s.level * 4 + 1)) return wildFlush(s, b, move.m);
  // Identify a concrete natural straight flush before describing a generic
  // loss of bomb potential. A second copy can leave the flush intact.
  if (b[0] === 5 && b[1] === 9 && !s.last) {
    tips.push(
      '10–A is the highest straight. Leading it now forces anyone who wants to beat it to bomb. Saving it gives you a reply to a lower straight later.',
    );
  }
  const preserves = (play, flush) =>
    flush.every(
      (c) => s.hand.filter((k) => k === c).length > play[2].filter((k) => k === c).length,
    );
  const flush =
    other &&
    other.m[0] &&
    other.m[0] !== 9 &&
    b[0] !== 9 &&
    ranked.find(
      ({ m }) =>
        m[0] === 9 &&
        !m[2].includes(s.level * 4 + 1) &&
        preserves(b, m[2]) &&
        !preserves(other.m, m[2]),
    );
  if (flush)
    tips.push(
      'The coach’s pick keeps the ' +
        flush.m[2].map(cardName).join(' ') +
        ' straight flush intact.',
    );
  else if (other?.f[31] && !best.f[31] && b[0] !== 9)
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
      tips.push(
        'Passing keeps a bomb in reserve. You can use it to take the lead on a later trick.',
      );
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
    if (other && other.m[0] && planFor(s, best).length < planFor(s, other).length)
      tips.push(
        'The planner sees ' +
          planFor(s, best).length +
          ' more play' +
          (planFor(s, best).length === 1 ? '' : 's') +
          ' to empty your hand, compared with ' +
          planFor(s, other).length +
          ' after the alternative, assuming you keep the lead.',
      );
    else if (
      other &&
      planFor(s, best).filter((m) => m[0] === 1).length <
        planFor(s, other).filter((m) => m[0] === 1).length
    )
      tips.push('The coach’s example grouping leaves fewer singles than the other example.');
    if (!tips.length && b[2].includes(s.level * 4 + 1) && b[0] > 1)
      tips.push(
        'Using your wild here completes a ' +
          kinds[b[0]].toLowerCase() +
          '. Check the groups you can still make without it.',
      );
    if (!tips.length) {
      const n = planFor(s, best).length;
      const plays = n + (n === 1 ? ' more play' : ' more plays');
      const left = s.hand.length - b[2].length;
      const pick = move === best ? 'Your play' : 'The coach’s pick';
      const remaining = left + (left === 1 ? ' card' : ' cards');
      if (move !== best && move.m[0] && planFor(s, move).length === n) {
        const yours = s.hand.length - move.m[2].length;
        tips.push(
          left === yours
            ? 'Both plays leave ' + remaining + '.'
            : pick + ' leaves ' + remaining + '. Your play leaves ' + yours + '.',
          'Both have a route out in ' + plays + ' if you keep the lead.',
        );
      } else {
        tips.push(
          pick +
            ' leaves ' +
            remaining +
            '. The planner finds a way out in ' +
            plays +
            ' if you keep the lead.',
        );
      }
    }
  }
  if (gap > 0 && gap < 0.1) tips.unshift('Close call. The model gives these plays similar scores.');
  return tips.slice(0, 2).join(' ');
}
// One cache per immutable turn. Previews receive only public information
// and run separately from bot search. Never enqueue the whole legal menu.
const previews = new WeakMap();
let lastReport;
function previewCache(publicView, trace) {
  return { publicView, trace, ready: new Map(), pending: new Map() };
}
function prepareTurn(g, thinking) {
  const state = g.s;
  if (!pref.coach || series || !mine() || state.phase !== 1 || g.options().length < 2) return;
  const previous = previews.get(state);
  if (previous && previous.leadSearch === g.leadSearch && previous.deepSearch === g.deepSearch)
    return;
  const entry = {
    leadSearch: g.leadSearch,
    deepSearch: g.deepSearch,
    ...previewCache(g.view(state.cur), g.trace.slice()),
  };
  previews.set(state, entry);
  const current = () =>
    view === 'table' && table === g && g.s === state && previews.get(state) === entry;
  // Start the independent review worker immediately. The network pick is
  // known before the search returns and is also the baseline for the EV bar.
  const ranked = g.score();
  const finish = !state.out.length && ranked.find((r) => r.m[2].length === state.hand.length);
  const baseline = (finish || ranked[0]).m;
  const initial = previewMove(entry, baseline);
  if (initial && GD.useRollouts(state) && !values.has(state)) {
    entry.initial = initial.then((data) => {
      const v = data ? { ...data.outlook, basis: finish ? 'finish' : 'policy', baseline } : null;
      if (v) values.set(state, v);
      entry.initial = null;
      if (!current() || !pref.coach) return;
      const bar = $('liveEV');
      if (bar) {
        bar.innerHTML = estimateText(v || handValue(g));
        bar.disabled = false;
        bar.removeAttribute('aria-busy');
      }
    });
  }
  Promise.resolve(thinking).then(async () => {
    if (!current() || checking || !pref.coach || typeof Worker === 'undefined') return;
    const best = g.decision().m;
    const pass = state.last ? [0, 0, []] : null;
    entry.best = best;
    // The coach arm is shared by every check. Prioritize a selected move,
    // then pass. Only warm a few additional previews while the player thinks.
    const task = previewMove(entry, best);
    if (!task) return;
    await task;
    if (!current() || checking || !pref.coach) return;
    if (entry.selected) await previewMove(entry, entry.selected);
    if (!current() || checking || !pref.coach) return;
    if (pass) await previewMove(entry, pass);
    if (!current() || checking || !pref.coach) return;
    const top = ranked.filter((row) => !same(row.m, best)).slice(0, forecastPage - 1);
    for (const row of top) {
      if (!current() || checking || !pref.coach) return;
      await previewMove(entry, row.m, needsReview(ranked[0].q - row.q));
    }
  });
}
function previewMove(entry, m, verify = true) {
  const key = m.join();
  const saved = entry.ready.get(key);
  if (saved && (!verify || saved.scores)) return Promise.resolve(saved);
  const active = entry.pending.get(key);
  if (active)
    return !verify || active.verify
      ? active.promise
      : active.promise.then(() => previewMove(entry, m, true));
  const task = GD.previewAction(entry.publicView, entry.trace, m, verify);
  if (!task) return null;
  const promise = task.then((data) => {
    entry.pending.delete(key);
    if (data) entry.ready.set(key, data);
    return data;
  });
  entry.pending.set(key, { verify, promise });
  return promise;
}
function prioritizeMove(state, m) {
  const entry = previews.get(state);
  if (!entry) return;
  clearTimeout(entry.timer);
  entry.selected = m;
  if (!m || !pref.coach) return;
  // Ignore intermediate singles while a combination is being selected.
  entry.timer = setTimeout(async () => {
    // Only the latest selection should queue behind a busy worker.
    if (entry.pending.size)
      await Promise.all([...entry.pending.values()].map((job) => job.promise));
    if (
      entry.selected === m &&
      view === 'table' &&
      table.s === state &&
      previews.get(state) === entry &&
      !checking &&
      pref.coach &&
      entry.best
    )
      previewMove(entry, m);
  }, 110);
}
function attachPreviews(report, entry) {
  if (!entry) return;
  report.preview = entry;
  for (const row of report.ranked) {
    const data = entry.ready.get(row.m.join());
    if (data) setPreview(row, data);
  }
}
async function checkDecision(report, entry) {
  const { s, trace, move, best, game } = report;
  if (entry) {
    const [a, b] = await Promise.all([previewMove(entry, best.m), previewMove(entry, move.m)]);
    if (a && b) {
      attachPreviews(report, entry);
      return GD.compareScores(s, a.scores, b.scores, game);
    }
  }
  return GD.checkPlay(s, trace, best.m, move.m, game);
}

let checking = false;
function choose(m, background = false) {
  if (checking || !mine() || view !== 'table') return;
  close();
  clearTimeout(timer);
  const elapsed = Math.max(0, Date.now() - turnStart);
  const pick = table.s.phase <= 1 && (series || table.options().length > 1);
  const report = pick ? analyze(table, m, !!series || pref.coach) : null;
  const entry = previews.get(table.s);
  if (report && entry) {
    clearTimeout(entry.timer);
    attachPreviews(report, entry);
  }
  if (report && report.s.phase && needsReview(report.gap)) {
    const args = [report.s, table.trace.slice(), report.best.m, m, table.game];
    if (background) {
      const state = table.s,
        read = $('read');
      checking = true;
      app.inert = true;
      const slow = setTimeout(() => {
        if (read?.isConnected)
          read.textContent = 'Checking your play on ' + GD.reviewCount(state) + ' deals…';
      }, 160);
      return checkDecision(report, entry)
        .then((check) => {
          if (view === 'table' && table.s === state) commitMove(m, report, elapsed, check);
        })
        .finally(() => {
          clearTimeout(slow);
          checking = false;
          app.inert = false;
          if (view === 'table' && table.s === state) updateHand();
        });
    }
    return commitMove(m, report, elapsed, GD.comparePlay(...args));
  }
  return commitMove(m, report, elapsed);
}
function commitMove(m, report, elapsed, check) {
  const note = report && {
    at: table.log.length,
    m,
    b: report.best.m,
    policy: 43,
    solver: 54,
    search: m[0] === 11 ? 'return' : table.decision().stage,
    ...(m[0] !== 11 && { searchDeals: table.decision().worlds, deepSearch: table.deepSearch }),
    ...(check && { check: { ...check, policyGap: +report.gap.toFixed(4) } }),
    gap: gradeGap(report.gap, check),
    ms: elapsed,
    hint: hinted,
    retry: attempt.retryAt === table.log.length,
    tag:
      m[0] === 11
        ? 'tribute'
        : series
          ? series.ids[series.at].split('-')[0]
          : theme(report.s, report.best.m),
  };
  if (note) notes.push(note);
  lastReport = note && report.value && { note, report, entry: previews.get(table.s) };
  delete attempt.retryAt;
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
  if (note && (series || (pref.coach && needsReview(note.gap)))) {
    feedback = { ...report, note, selected: report.move, key: series?.ids[series.at] };
    showFeedback();
  } else {
    fresh();
    run();
  }
}
function lineMove(m, level) {
  return m[0] ? moveStrip(m, level) : '<strong class="passText">Pass</strong>';
}
function comparison({ move, best, ranked }) {
  return move === best ? ranked.find((r) => Math.abs(r.q - best.q) > 0.0001) || ranked[1] : best;
}
// Identify the actual loaded rules and weights, even in an offline or cached copy.
let engineIDs;
function debugReport(f) {
  const { s, note, move, best, selected, ranked } = f;
  engineIDs ??= packs.map((pack) => {
    let h = 2166136261;
    for (let i = 0; i < pack.length; i++) h = Math.imul(h ^ pack.charCodeAt(i), 16777619);
    return (h >>> 0).toString(16);
  });
  // Only the decision-time seat view and public plays. A saved deal or its seed
  // would reveal hidden hands. Avoid later plays and account / record metadata.
  const rank = (x) => ranked.indexOf(x) + 1;
  const shown = new Set([move, comparison(f), selected].filter(Boolean));
  return JSON.stringify({
    format: 'Guandan/1',
    build: document.documentElement.dataset.build,
    engine: engineIDs,
    solver: note.solver === 54 ? 54 : note.policy === 18 ? 18 : 6,
    policy: note.policy === 43 ? 43 : note.policy === 18 ? 18 : 6,
    search: ['policy', 'early', 'middle', 'late', 'lead', 'finish', 'return', 'forced'].includes(
      note.search,
    )
      ? note.search
      : 'none',
    mode: f.key ? 'puzzle' : f.game ? 'full' : 'single',
    level: ranks[s.level],
    seats: s.counts.map((_, p) => who(p, s.cur)),
    hand: s.hand.map(cardName).join(' '),
    position: s,
    trace: f.trace.map(({ t, p, m }) => [t, p, m]),
    grade: noteRating(note),
    searchDeals: note.searchDeals ?? null,
    deepSearch: note.deepSearch ?? null,
    forecastVersion: 5,
    comparison: note.check || null,
    recordedGap: note.gap,
    recordedPick: note.b,
    hint: !!note.hint,
    thresholds: Object.fromEntries(gradeBands.map(([min, name]) => [name, min])),
    explanation: explain(f),
    before: f.value,
    played: rank(move),
    coach: rank(best),
    selected: rank(selected),
    scoreGap: Math.max(...ranked.map((x) => x.q)) - move.q,
    shown: Array.from(shown, (x) => ({
      rank: rank(x),
      play: desc(x.m, s.level),
      cards: x.m[2].map(cardName).join(' '),
      score: x.q,
      forecast: x.outlook,
      plan: planFor(s, x),
    })),
    ranking: ranked.map(({ m, q }) => [m, q]),
    encoding: {
      trace: '[trick,seat,move]',
      ranking: '[move,score] in rank order from 1',
      move: '[kind,key,card IDs]',
      kinds,
      cards: '0–51 by rank 2 to A, suits ♠♥♣♦, 52 small joker, 53 big joker',
    },
  });
}
async function copyDebug(f) {
  const report = debugReport(f);
  try {
    await navigator.clipboard.writeText(report);
    toast('Debug info copied');
  } catch {
    if (view !== 'feedback' || feedback !== f) return;
    modal(
      'Copy debug info',
      `<div class="stack"><p class="small">Automatic copy is unavailable. Select all and copy this text to share your hand and the public plays.</p>
      <textarea class="field" aria-label="Debug info" id="debugText" rows="6" readonly></textarea>
      ${btn('close', 'Done', 'primary')}</div>`,
    );
    const field = $('debugText');
    field.value = report;
    field.focus();
    field.select();
  }
}
function searchSummary(note) {
  const name = {
    early: 'Early',
    middle: 'Midgame',
    finish: 'Finish',
    late: 'Endgame',
    lead: 'Bomb',
  }[note.search];
  const n = note.searchDeals ?? (['lead', 'finish'].includes(note.search) ? 32 : 0);
  return name && n ? ' · ' + name + ' search · ' + n + ' deals' : '';
}
function showFeedback() {
  const f = feedback,
    { note: n, s, move, best, ranked, selected: r, key } = f;
  const isReview = !!f.rec;
  view = 'feedback';
  document.body.className = 'inside';
  const compare = comparison(f);
  const alt = ranked.filter((x) => x !== best && x !== move && x !== compare);
  const limit = f.limit || 12;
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
    : f.pausedAt
      ? 'Back to table'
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
    : `<div class="row coachButtons">${series ? btn('fork', 'Play it out', 'secondary') : canUndo(f) ? btn('undoMove', ic('undo') + 'Undo', 'secondary', 'aria-label="Undo my move"') : ''}${btn('continue', label + ic('arrow'), 'primary grow')}</div>`;
  app.innerHTML = `<main class="page stack feedback">
 <header>${circle(isReview ? 'backReview' : f.pausedAt ? 'continue' : 'leave', 'back', 'Back')}<b class="grow">${isReview ? (f.attempts ? 'Review' : 'Decision review') : series ? series.title + ' · ' + (series.at + 1) + ' / ' + series.ids.length : 'Coach'} · Level ${ranks[s.level]}</b>${saveBtn}${btn('copyDebug', ic('copy') + 'Copy debug', 'thin', 'title="Copy your hand, public plays and coach analysis"')}</header>
 ${attemptTabs(f)}
 <div class="box stack"><div class="row">${scoreLabel(n.gap, n.check)}${btn('gradeKey', (n.hint ? 'Hint used · ' : n.retry ? 'Retry · ' : '') + 'Coach rating ' + ic('info'), 'thin gradeKey')}</div>
 <div><small>${!s.phase ? `Tribute return · ${accuracy([n])} accuracy` : s.last ? 'On the table · ' + who(s.owner) + ' · ' + desc(s.last, s.level) + (s.last[0] === 1 ? '' : ' · ' + playCards(s.last, s.level).map(cardName).join(' ')) : 'Free lead'}${searchSummary(n)}</small>
 <p>${!s.phase ? receivedText(s) + ' ' : ''}${explain(f)}</p>
 ${ranked.some((c) => c.oldRule) ? '<small>This hand used the old return rule. Level cards are now excluded.</small>' : ''}</div>
 <div><small>${s.phase ? 'Ranked by the coach. Tap a play' : 'Ranked by EV. Tap a return'} to compare.</small>
 ${block(move, (s.phase ? 'Your play' : 'Your return') + (single ? ' · Coach pick' : ''))}${compare ? block(compare, single ? 'Alternative' : pickLabel(f)) : ''}</div>
 ${compareValues(f, compare)}
 <div class="line after">${remainder(s, r)}</div>
 ${
   alt.length
     ? `<details id="alternates" ${f.expand ? 'open' : ''}><summary>More choices · ${alt.length}</summary><div class="choiceList">${alt
         .slice(0, limit)
         .map((x, i) => block(x, 'Option ' + (i + 1)))
         .join(
           '',
         )}${alt.length > limit ? btn('moreChoices', 'Show ' + Math.min(20, alt.length - limit) + ' more · ' + limit + ' of ' + alt.length, 'secondary wide') : ''}</div></details>`
     : ''
 }
 </div>${slot}</main>`;
  const body = app.querySelector('.forecast tbody');
  requestAnimationFrame(() => fillForecasts(f, body));
}
function canUndo(f) {
  const note = f?.note;
  return (
    !series &&
    !f?.rec &&
    !!note &&
    note === notes.at(-1) &&
    note.at >= handStart() &&
    note.at < table.log.length &&
    same(table.log[note.at], note.m)
  );
}
function undoDecision() {
  if (view !== 'feedback' || !canUndo(feedback)) return;
  const { note } = feedback;
  // Restore from the original deal to just before the decision, including
  // earlier hands and tribute. Later replies belong to the discarded line.
  const restored = new Table({ ...table.save(), log: table.log.slice(0, note.at) });
  if (restored.s.cur !== me || restored.s.phase !== (note.m[0] === 11 ? 0 : 1)) return;
  clearTimeout(timer);
  (attempt.undone ??= []).push({
    note,
    trick: restored.s.trick,
    line: table.log.slice(handStart(), note.at),
  });
  table = restored;
  notes = notes.slice(0, -1);
  attempt.retryAt = note.at;
  fresh();
  saveGame();
  run();
}

function nextDecision() {
  if (feedback?.pausedAt) {
    turnStart += Date.now() - feedback.pausedAt;
    feedback = null;
    return run();
  }
  if (series) {
    if (++series.at >= series.ids.length) return finishSeries();
    return nextPuzzle();
  }
  fresh();
  run();
}
function finishHand() {
  clearTimeout(timer);
  if (attempt.finished) return finalBoard(attempt.finished);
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
    ...(attempt.undone?.length && { undone: finishedUndos() }),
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
      // Leave the finished position untouched for the board and its timeline.
      // Save the next deal immediately in case the app closes before Continue.
      const next = new Table(rec.data);
      next.next();
      write('full', {
        ...next.save(),
        round: next.s.round,
        level: next.s.level,
        showGift: true,
      });
    } else write(booking(), null);
  }
  attempt.finished = rec;
  fx('end');
  finalBoard(rec);
}
function finishOrder(rec) {
  const { order, me: m } = rec;
  return `<div class="order">${order.map((p, i) => `<div><small>${rec.out.length === 2 && i >= 2 ? 'Tied' : orderTitles[i]}</small><strong class="${rel(p, m) % 2 ? '' : 'gold'}">${who(p, m)}</strong></div>`).join('')}</div>`;
}
function endingHands(g, viewer) {
  // A live hand can still have the previous hand's result after tribute.
  if (g.s.phase < 2) return '';
  const rows = g.s.result.order
    .filter((p) => g.s.counts[p] > 0)
    .map((p) => {
      const s = g.view(p);
      const cards = sorted(s)
        .map((c) => face(c, s.level))
        .join('');
      return `<div class="endingHand" data-seat="${p}">
        <div><strong>${who(p, viewer)}</strong><small>${s.hand.length} left</small></div>
        <div class="endingCards" style="--count:${s.hand.length}">${cards}</div>
      </div>`;
    });
  return `<section class="endingHands" aria-label="Cards left at the end of the hand">${rows.join('')}</section>`;
}
function recordedEnding(rec) {
  // Rebuild from the saved moves so existing records can show the actual cards.
  // A legacy log that can no longer be replayed should still open for review.
  let g;
  try {
    g = new Table(rec.data);
  } catch {
    return '';
  }
  return endingHands(g, rec.me);
}
function finalBoard(rec) {
  view = 'finish';
  document.body.className = 'inside atTable';
  const s = current(),
    last = table.trace.at(-1);
  const won = rec.gain > 0;
  const result =
    rec.over && table.game
      ? won
        ? 'Game won'
        : 'Game lost'
      : won
        ? 'Your team won'
        : 'Opponents won';
  const banner = `${won ? ic('trophy') : ''}<strong>${result}</strong><b>${won ? '+' : '−'}${Math.abs(rec.gain)}</b>`;
  const caption = `${who(last.p)} · ${desc(last.m, s.level)}`;
  const title = rec.practice
    ? 'Practice'
    : table.game
      ? 'Full Game · Hand ' + rec.round
      : 'Single Hand';
  app.innerHTML = `<main class="boardWrap handFinish">
    <header>${circle(rec.practice ? 'returnBranch' : 'tab:play', 'back', rec.practice ? 'Return to decision' : 'Back to Play')}<div class="grow"><h3>${title}</h3><small>Final trick · ${last.t + 1}</small></div>${circle('log', 'history', 'Play history')}</header>
    <div class="felt"><div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>
    ${trickView(s, banner, won)}</div>
    <div class="trail">${historyControls()}<b>${caption}</b></div>
    ${finishOrder(rec)}
    ${endingHands(table, rec.me)}
    ${btn('reviewHand', 'Continue' + ic('arrow'), 'primary', 'aria-label="Continue to hand review"')}
  </main>`;
  window.scrollTo(0, 0);
}
// The final move log drives replay. Keep earlier attempts alongside it for
// review, without putting them in the list used for accuracy or live badges.
function finishedUndos() {
  const base = handStart();
  return (attempt.undone || []).map(({ note, trick, line }) => {
    // A second rewind can change the position that led to a previous undo.
    // Only that case needs an independent prefix in the finished record.
    const matched =
      notes.some((n) => n.at === note.at) &&
      line.every((m, i) => table.log[base + i] && same(m, table.log[base + i]));
    return matched ? { note, trick } : { note, trick, line };
  });
}
function attemptsAt(rec, i) {
  const final = rec.notes[i];
  const earlier = (rec.undone || []).flatMap(({ note, line, trick }, j) =>
    !line && note.at === final.at ? [{ note, action: 'undone:' + j, trick }] : [],
  );
  return [...earlier, { note: final, action: 'review:' + i }];
}
function attemptLabel(i, total) {
  if (i === total - 1) return 'Played';
  return total === 2 ? 'Before undo' : 'Undo ' + (i + 1);
}
function decisionRows(rec) {
  const rows = rec.notes.map((n, i) => {
    const items = attemptsAt(rec, i);
    const title = 'Decision ' + (i + 1);
    if (items.length === 1)
      return row(
        'review:' + i,
        '',
        desc(n.m, rec.lv),
        title + ' · ' + topics[n.tag][0] + (n.hint ? ' · Hint' : n.retry ? ' · Retry' : ''),
        scoreLabel(n.gap, n.check),
      );
    const turn = n.m[0] === 11 ? 'Tribute return' : 'Trick ' + (items[0].trick + 1);
    return `<div class="retriedDecision"><div class="retryHeading">${ic('undo')}${title} · ${turn}</div>
      ${items.map(({ note, action }, j) => row(action, '', playName(note.m, rec.lv), attemptLabel(j, items.length) + (note.hint ? ' · Hint' : ''), scoreLabel(note.gap, note.check))).join('')}</div>`;
  });
  (rec.undone || []).forEach(({ note, trick, line }, j) => {
    if (!line) return;
    const turn = note.m[0] === 11 ? 'Tribute return' : 'Trick ' + (trick + 1);
    rows.push(
      row(
        'undone:' + j,
        'undo',
        playName(note.m, rec.lv),
        'Before undo · ' + turn + ' · Earlier line',
        scoreLabel(note.gap, note.check),
      ),
    );
  });
  return rows.join('') || '<p>No graded decisions this hand.</p>';
}
function attemptTabs(f) {
  if (!f.attempts?.length) return '';
  if (f.attempts.length === 1) return '<small class="gold">Before undo · Earlier line</small>';
  return `<div class="attemptTabs" role="group" aria-label="Review attempts">${f.attempts.map(({ note, action }, i) => btn(action, medal(noteRating(note)) + attemptLabel(i, f.attempts.length), '', `aria-pressed="${note === f.note}"`)).join('')}</div>`;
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
  const back = live ? 'tab:play' : full ? 'backMatch:' + rec.id : 'tab:history';
  const backLabel = live ? 'Back to Play' : full ? 'Back to match' : 'Back to History';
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
    ? scoreLabel(ns[0].gap)
    : `${rec.practice ? 'Practice' : modes[type]} · ${full ? 'Hand ' + rec.round + ' · ' : ''}Level ${ranks[rec.lv]}`;
  app.innerHTML = `<main class="page stack">
 <header>${circle(back, 'back', backLabel)}<span class="grow">${summaryText}</span>${live ? btn('tab:play', 'Done', 'thin') : ''}</header>
 <h1>${title}</h1>
 ${rec.key ? '' : `<div class="box stack"><div class="row"><b class="gold">${win ? '+' : ''}${gain} team levels</b><b>${accuracy(ns.filter(unassisted))} accuracy</b></div>${finishOrder(rec)}${full ? `<div class="line"><p>Us · ${ranks[levels[0]]} &nbsp; Them · ${ranks[levels[1]]}</p>${rec.reset ? '<p>Three missed attempts at Ace. Level reset to 2.</p>' : ''}</div>` : ''}</div>`}
 ${rec.key ? '' : recordedEnding(rec)}
 ${live && end && !rec.practice ? btn('match:' + rec.id, ic('trophy') + 'View match result', 'primary') : ''}
 ${rec.practice ? btn('returnBranch', 'Return to decision', 'primary') : ''}${!rec.key ? btn('replay', ic('history') + 'Replay hand', 'secondary') : ''}${again ? btn(again, again === 'nextHand' ? 'Next hand' : 'Deal again', 'primary') : ''}
 <section class="box decisions"><h3>Decision review</h3>${rec.undone?.length ? '<small>Undone moves and retries are excluded from accuracy.</small>' : ''}${decisionRows(rec)}</section>
 ${btn(back, backLabel, 'secondary')}</main>`;
  window.scrollTo(0, 0);
}
function openReview(i, undone = false) {
  const prior = undone ? review.undone?.[i] : null;
  const n = undone ? prior?.note : review.notes[i];
  if (!n) return;
  const index = prior ? review.notes.findIndex((note) => note.at === n.at) : i;
  const items = prior?.line ? [{ note: n }] : attemptsAt(review, index);
  series = null;
  table = review.key
    ? puzzleTable(review.key)
    : new Table({
        ...review.data,
        log: prior?.line
          ? review.data.log.slice(0, review.data.log.lastIndexOf(null) + 1).concat(prior.line)
          : review.data.log.slice(0, n.at),
      });
  me = table.s.cur;
  const f = analyze(table, n.m, true, n);
  feedback = {
    ...f,
    note: n,
    selected: f.move,
    rec: review,
    key: review.key,
    attempts: prior || items.length > 1 ? items : null,
  };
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
  const ns = graded(visibleRecords());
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
  if (!puzzlesEnabled) return false;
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
  if (!puzzlesEnabled) return false;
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
  if (!puzzlesEnabled) return false;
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
 <div class="box">${ns.map((n, i) => row('summary:' + done[i].id, '', topics[n.tag][0], desc(n.m, done[i].lv), peer ? points(n.gap) + ' vs ' + peer[i] : scoreLabel(n.gap, n.check))).join('')}</div>
 ${btn('drill:mixed', 'More puzzles', 'primary') + btn('tab:play', 'Done', 'secondary')}</main>`;
  window.scrollTo(0, 0);
}
function learnPage() {
  const heading = `<div class="heading row"><h1>Learn</h1>${btn('help', ic('info') + 'Rules', 'thin')}</div>`;
  const drills = `<div class="box"><div class="kicker">Table drills</div>${row('organize', 'layers', 'Hand planning', 'Arrange 27 cards into legal groups.') + row('count', 'eye', 'Card counting', 'Track a rank through a sequence of plays.')}</div>`;
  if (!puzzlesEnabled) {
    return `<main class="page stack">${heading}
      <div class="box"><div class="kicker">At the table</div>
      ${row('gradeKey', 'star', 'Coach ratings', 'Learn the five move symbols and when the coach pauses.')}</div>
      ${drills}</main>`;
  }
  const missed = [
    ...new Set(records.filter((r) => r.key && r.notes[0].gap >= 0.1).map((r) => r.key)),
  ].filter((k) => records.find((r) => r.key === k)?.notes[0].gap >= 0.1);
  const count = (k) =>
    new Set(records.filter((r) => r.key?.startsWith(k + '-')).map((r) => r.key)).size;
  return `<main class="page stack">${heading}
 <div class="box stack"><div class="kicker">Personal practice</div><h2>${records.length ? 'Train your weakest skill' : 'Find your starting point'}</h2><p class="muted">${records.length ? 'Ten decisions chosen from your recent results.' : 'Try ten positions across six skills. Your choices guide future practice.'}</p>
 ${btn('drill:' + (records.length ? 'adaptive' : 'mixed'), ic('play', true) + 'Start practice', 'primary wide')}
 ${missed.length || saved.length ? `<div>${missed.length ? row('missed', 'history', 'Try again', missed.length + ' missed positions') : ''}${saved.length ? row('saved', 'save', 'Saved puzzles', saved.length + ' bookmarked') : ''}</div>` : ''}</div>
 ${drills}
 <div class="box"><div class="kicker">Practice by skill</div>${keys.map((k) => row('drill:' + k, topics[k][2], topics[k][0], topics[k][1], `<small>${count(k)}/60</small>`)).join('')}</div></main>`;
}
// Every full-game save includes the previous hands, separated by nulls.
// Check the actual move prefix as well as the seed so old saves can be
// grouped without writing new records or joining divergent games.
function followsHand(hand, next) {
  const { seed, log } = hand.data;
  if (
    hand.over ||
    !Number.isInteger(seed) ||
    next?.seed !== seed ||
    next.log?.[log.length] !== null
  )
    return false;
  return log.every((move, i) => {
    const other = next.log[i];
    return move && other ? same(move, other) : move === other;
  });
}
function groupMatches(hands, save = read('full', null)) {
  const bySeed = new Map();
  const list = [];
  const ordered = hands
    .filter((r) => r.type === 'full')
    .sort((a, b) => a.round - b.round || a.date - b.date);
  for (const hand of ordered) {
    const seed = hand.data.seed;
    if (!bySeed.has(seed)) bySeed.set(seed, []);
    const games = bySeed.get(seed);
    let game = games.find((g) => g.last.round < hand.round && followsHand(g.last, hand.data));
    if (!game) {
      game = { hands: [], date: hand.date };
      games.push(game);
      list.push(game);
    }
    game.hands.push(hand);
    game.date = Math.max(game.date, hand.date);
    game.last = hand;
  }
  for (const game of list) {
    const { last } = game;
    game.active = save?.round > last.round && followsHand(last, save);
    game.label = last.over
      ? last.gain > 0
        ? 'Match won'
        : 'Match lost'
      : game.active
        ? 'In progress'
        : 'Incomplete match';
  }
  return list;
}
function matchLevels(hand) {
  const us = hand.me % 2;
  return [ranks[hand.levels[us]], ranks[hand.levels[1 - us]]];
}
const handCount = (n) => n + (n === 1 ? ' hand' : ' hands');
function historyRow(r) {
  if (r.hands) {
    const { last, label } = r;
    const [us, them] = matchLevels(last);
    return row(
      'match:' + last.id,
      last.over ? 'trophy' : 'clock',
      label,
      timeLabel(r.date) + ' · ' + handCount(last.round),
      `<span class="matchScore"><small>Us · Them</small><b>${us} – ${them}</b></span>`,
    );
  }
  const puzzle = !!r.key;
  return row(
    'summary:' + r.id,
    puzzle ? 'bulb' : 'layers',
    puzzle ? topics[r.notes[0].tag][0] : 'Single hand · ' + ranks[r.lv],
    timeLabel(r.date) + (r.retry ? ' · Retry' : '') + (r.help ? ' · Assisted' : ''),
    puzzle
      ? scoreLabel(r.notes[0].gap)
      : `<b class="${r.gain > 0 ? 'gold' : 'muted'}">${r.gain > 0 ? '+' : ''}${r.gain}</b>`,
  );
}
function matchHand(r) {
  const [us, them] = matchLevels(r);
  const win = r.gain > 0;
  const place = 5 - Math.abs(r.gain);
  const score = accuracy(r.notes.filter(unassisted));
  return row(
    'summary:' + r.id,
    '',
    `Hand ${r.round} · Level ${ranks[r.lv]}`,
    `${win ? 'Us' : 'Them'} 1–${place}${score === '—' ? '' : ' · ' + score + ' accuracy'}${r.reset ? ' · Ace reset' : ''}`,
    `<span class="matchScore"><b class="${win ? 'gold' : 'muted'}">${win ? '+' : '−'}${Math.abs(r.gain)}</b><small>Us ${us} · Them ${them}</small></span>`,
  );
}
let matchScroll = 0,
  historyScroll = 0,
  matchHandId;
function matchPage(id, back = false) {
  const game = groupMatches(visibleRecords()).find((g) => g.hands.some((r) => r.id === id));
  if (!game) return home('history');
  if (!back) historyScroll = view === 'home' ? scrollY : 0;
  const { hands, last, active, label, date } = game;
  const [us, them] = matchLevels(last);
  const won = hands.filter((r) => r.gain > 0).length;
  const decisions = hands.flatMap((r) => r.notes.filter(unassisted));
  const partial = hands.length !== last.round;
  matchHandId = id;
  view = 'match';
  document.body.className = 'inside';
  app.innerHTML = `<main class="page stack matchPage">
    <header>${circle('matchHistory', 'back', 'Back to History')}<b class="grow">Full Game</b><small>${timeLabel(date)}</small></header>
    <div class="box stack matchResult">
      <div class="kicker">${handCount(last.round)}</div>
      <h1>${label}</h1>
      <div class="matchLevels" aria-label="${last.over ? 'Final' : 'Latest'} levels">
        <span>Us <strong>${us}</strong></span><span>Them <strong>${them}</strong></span>
      </div>
      <div class="stats">${stat(won, 'Hands won') + stat(hands.length - won, 'Hands lost') + stat(accuracy(decisions), 'Accuracy')}</div>
      ${partial ? `<small>Stats cover ${hands.length} of ${last.round} hands saved here.</small>` : ''}
    </div>
    ${active ? btn('resumeMatch:' + last.id, ic('play', true) + 'Resume game', 'primary') : ''}
    <section class="box matchHands"><h3>Hand results</h3>${hands.map(matchHand).join('')}</section>
    ${btn('matchHistory', 'Back to History', 'secondary')}
  </main>`;
  window.scrollTo(0, back ? matchScroll : 0);
}
function historyPage() {
  const filters = { all: 'All', single: 'Hands', full: 'Games' };
  if (puzzlesEnabled) filters.puzzle = 'Puzzles';
  const rows = visibleRecords().filter((r) => historyType === 'all' || r.type === historyType);
  const list = [...rows.filter((r) => r.type !== 'full'), ...groupMatches(rows)].sort(
    (a, b) => b.date - a.date,
  );
  const empty =
    historyType === 'full'
      ? 'Finish the first hand of a full game to see the match here.'
      : 'Completed hands will appear here. Open one to review your decisions.';
  return `<main class="page stack"><div class="row heading"><h1>History</h1>${btn('export', 'Export', 'thin')}</div>
 ${seg('history', filters, historyType)}
 <div class="box">${
   list.slice(0, histLimit).map(historyRow).join('') || `<p class="muted">${empty}</p>`
 }
 ${list.length > histLimit ? btn('more', 'Show more', 'thin wide') : ''}</div>${btn('import', 'Import history', 'thin')}</main>`;
}
function streak() {
  const days = new Set(visibleRecords().map((x) => day(new Date(x.date))));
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
  const visible = visibleRecords(),
    filtered = firsts(visible),
    rs = filtered.slice(0, +windowSize),
    hs = rs.filter((r) => !r.key),
    n = graded(rs);
  const scores = filtered
    .map((r) => r.notes.filter(unassisted))
    .filter((ns) => ns.length)
    .map((ns) => avg(ns.map((n) => points(n.gap))));
  const ys = scores
    .slice(0, 60)
    .map((_, i) => avg(scores.slice(i, i + +windowSize)))
    .reverse();
  const chart =
    ys.length > 1
      ? `<svg viewBox="0 0 360 84" class="wide" aria-label="Rolling accuracy"><path d="M0 8H360M0 41H360M0 74H360" stroke="#ffffff33" stroke-dasharray="3 5"/><polyline points="${ys.map((y, i) => (i * 350) / (ys.length - 1) + 5 + ',' + (74 - y * 0.66)).join(' ')}" fill="none" stroke="#efcc81" stroke-width="3" stroke-linejoin="round"/></svg>`
      : '';
  return `<main class="page stack"><div class="row heading"><h1>Profile</h1>${btn('settings', ic('tune') + 'Settings', 'thin')}</div><div class="box stack" id="account">${cloudPanel()}</div><div class="box stats">${stat(visible.filter((r) => !r.key).length, 'Hands') + stat(visible.filter((r) => r.gain > 0).length, 'Hands won') + stat(streak(), 'Day streak')}</div>
 <div class="box stack"><h3>First attempts</h3>${seg('window', { 10: '10', 25: '25', 50: '50', 100: '100' }, windowSize)}
 <small>Last ${rs.length} of ${filtered.length} unassisted attempts · Rolling accuracy</small>${chart}
 <div class="stats">${stat(accuracy(n), 'Accuracy') + stat(pct(n.map((z) => +(z.gap >= 0.58))), 'Blunder rate') + stat(n.length ? (avg(n.map((z) => z.ms)) / 1000).toFixed(1) + 's' : '—', 'Per decision') + stat(pct(hs.map((r) => +(r.gain > 0))), 'Team wins') + stat(pct(hs.map((r) => +(r.order[0] === r.me))), 'First out') + stat(pct(hs.map((r) => +(r.gain === 3))), '1–2 finishes')}</div>
 <p class="small">Accuracy averages decision points. Close calls earn full credit. Forced moves and assisted hands are excluded.</p></div>
 <div class="box stack"><h3>Skills</h3>${skillScores()
   .map(
     ({ k, a }) =>
       `<div class="row"><span class="grow">${topics[k][0]}</span><meter min="0" max="100" value="${avg(a.map((n) => points(n.gap)))}"></meter><b>${accuracy(a)}</b></div>`,
   )
   .join('')}<small>Last 30 graded decisions per skill.</small></div>
 </main>`;
}

function exportFile() {
  const blob = new Blob([JSON.stringify({ version: 1, records, saved })], {
      type: 'application/json',
    }),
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
function validNote(n) {
  return (
    n &&
    validMove(n.m) &&
    validMove(n.b) &&
    Number.isInteger(n.at) &&
    [...keys, 'shape', 'tribute'].includes(n.tag) &&
    Number.isFinite(n.gap) &&
    Number.isFinite(n.ms)
  );
}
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
    r.notes.every(validNote) &&
    (r.undone === undefined ||
      (r.type !== 'puzzle' &&
        Array.isArray(r.undone) &&
        r.undone.every(
          (item) =>
            item &&
            validNote(item.note) &&
            Number.isInteger(item.trick) &&
            item.trick >= 0 &&
            (item.line === undefined
              ? r.notes.some((n) => n.at === item.note.at)
              : Array.isArray(item.line) &&
                item.line.every(validMove) &&
                Array.isArray(r.data?.log) &&
                item.line.length + r.data.log.lastIndexOf(null) + 1 === item.note.at),
        ))) &&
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
  const uid = account?.uid;
  const el = document.createElement('input');
  el.type = 'file';
  el.accept = '.json';
  el.onchange = async () => {
    try {
      const file = JSON.parse(await el.files[0].text());
      if (file.version !== 1 || !Array.isArray(file.records) || !file.records.every(validRecord))
        throw Error();
      if (uid !== account?.uid) return toast('Account changed. Choose your file again.');
      let n = merge(file.records);
      if (n) sendPending();
      saved = Array.from(
        new Set([...saved, ...(file.saved || []).filter((x) => allIDs.includes(x))]),
      );
      write('bookmarks', saved);
      home('history');
      toast('Imported ' + n + ' attempts');
    } catch {
      toast('Choose a Guandan history export.');
    }
  };
  el.click();
}
const hosted = location.protocol !== 'file:' && !!window.guandanConfig;
let cloud = null,
  account = null,
  connection = null,
  authReady = false,
  syncText = '';
function guestAttempts() {
  if (!account) return [];
  const ids = new Set(records.map((r) => r.id));
  return read('records', []).filter((r) => validRecord(r) && !ids.has(r.id));
}
function cloudPanel() {
  if (!hosted)
    return (
      '<h3>On this device</h3><p class="small">History and active games are saved locally.</p>' +
      btn('export', 'Export history', 'secondary') +
      btn('import', 'Import history', 'thin')
    );
  if (!authReady)
    return (
      '<h3>Google sync</h3><small>' +
      esc(syncText || 'Checking sign-in…') +
      '</small>' +
      (syncText ? btn('retryLogin', 'Retry', 'thin') : '')
    );
  if (!account)
    return (
      '<h3>' +
      esc(pref.name) +
      '</h3><small>' +
      esc(
        syncText ||
          'Sign in to sync completed hands across devices. Guest history stays separate until you import it.',
      ) +
      '</small>' +
      btn('login', ic('profile') + 'Sign in with Google', 'primary')
    );
  const count = guestAttempts().length;
  return `<div class="row"><div class="grow identity"><h3>${esc(account.name || 'Google account')}</h3><small>${esc(account.email || '')}</small></div>${btn('logout', 'Sign out', 'thin')}</div>
    <div class="row"><small role="status">${esc(syncText)}</small>${btn('sync', 'Sync now', 'thin')}</div>
    ${count ? btn('guestImport', 'Import guest history (' + count + ')', 'secondary') : ''}
    <small>Active games and bookmarks stay on this device.</small>`;
}
function updateAccount(msg = '') {
  syncText = msg;
  if ($('account')) $('account').innerHTML = cloudPanel();
}
function refreshRecords() {
  if (view === 'match') {
    matchScroll = scrollY;
    return matchPage(matchHandId, true);
  }
  if (view === 'home' && !sheet.open && ['profile', 'history', 'learn'].includes(tab)) {
    const y = scrollY;
    home(tab);
    window.scrollTo(0, y);
  }
}
function syncError(session) {
  if (session === connection)
    updateAccount('Sync interrupted. Your history is saved on this device.');
}
async function sendPending(session = connection) {
  if (!session?.remote || session !== connection || session.sending) return;
  const pending = records.filter((r) => !session.remote.has(r.id) && validRecord(r));
  if (!pending.length) return updateAccount('History synced');
  session.sending = true;
  updateAccount('Syncing…');
  try {
    await cloud.save(pending, session.uid);
    if (session !== connection) return;
    for (const r of pending) session.remote.add(r.id);
    session.sending = false;
    sendPending(session);
  } catch {
    session.sending = false;
    syncError(session);
  }
}
function sync() {
  connection?.stop();
  connection = null;
  if (!account) return;
  const session = (connection = { uid: account.uid, remote: null, sending: false });
  updateAccount(navigator.onLine ? 'Syncing…' : 'Offline · Changes saved locally');
  session.stop = cloud.watch(
    session.uid,
    (incoming) => {
      if (session !== connection) return;
      if (!incoming) {
        if (!navigator.onLine || session.remote) updateAccount('Offline · Changes saved locally');
        return;
      }
      session.remote = new Set(incoming.map((r) => r.id));
      if (merge(incoming)) refreshRecords();
      sendPending(session);
    },
    () => syncError(session),
  );
}
function accountChanged(user) {
  authReady = true;
  if (account?.uid !== user?.uid) {
    account = user;
    records = read(user ? 'records-' + user.uid : 'records', []);
  }
  updateAccount();
  sync();
  refreshRecords();
}
async function setupCloud() {
  updateAccount();
  try {
    cloud = await import('./cloud.js');
    cloud.connect(accountChanged);
  } catch {
    updateAccount('Could not connect. You can keep playing as a guest.');
  }
}
window.addEventListener('online', () => {
  if (account) sync();
});
window.addEventListener('offline', () => {
  if (account) updateAccount('Offline · Changes saved locally');
});
function dismiss() {
  const gift = dialogName === 'gift',
    settingsOpen = dialogName === 'settings';
  close();
  if (settingsOpen && view === 'home') home(tab);
  if (gift) {
    attempt.showGift = false;
    saveGame();
  }
  if (
    view === 'table' &&
    (!mine() ||
      gift ||
      pref.auto ||
      table.leadSearch !== pref.leadSearch ||
      table.deepSearch !== pref.deepSearch)
  )
    run();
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
  if (checking) return;
  const [a, v] = action.split(':');
  // An early tap should reuse the worker's result, not run the same rollouts
  // a second time on the UI thread. Discard taps on a superseded hand or selection.
  if (
    view === 'table' &&
    mine() &&
    ['hint', 'play', 'pass', 'use'].includes(a) &&
    table.s.phase === 1
  ) {
    const state = table.s,
      selection = $('read')?.firstElementChild,
      label = selection?.textContent,
      panel = sheet.firstElementChild;
    const searchTask = table.think();
    const valueTask = a !== 'hint' && previews.get(state)?.initial;
    const pending = valueTask ? Promise.all([searchTask, valueTask]) : searchTask;
    if (pending) {
      const later = setTimeout(() => {
        if (selection?.isConnected && !sheet.open) selection.textContent = 'Checking moves…';
      }, 140);
      try {
        await pending;
      } finally {
        clearTimeout(later);
        if (selection?.isConnected) selection.textContent = label;
      }
      if (
        view !== 'table' ||
        table.s !== state ||
        !selection?.isConnected ||
        (a === 'use' ? !sheet.open || sheet.firstElementChild !== panel : sheet.open)
      )
        return;
    }
  }
  switch (a) {
    case 'close':
      dismiss();
      break;
    case 'reload':
      await reloadApp();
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
      if (!Object.hasOwn(modes, v)) break;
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
      if (v === 'coach' && view === 'table' && mine() && table.s.phase === 1) {
        if (pref.coach) prepareTurn(table, table.think());
        else previews.delete(table.s);
      }
      if (dialogName === 'settings') settings();
      else if (view === 'table') board();
      else home();
      break;
    case 'speed':
    case 'passSpeed': {
      const value = v === 'same' ? 'same' : Number(v);
      const delays = a === 'speed' ? playDelays : passDelays;
      if (!delays.includes(value)) break;
      pref[a] = value;
      savePref();
      // Keep this part of the dialog in view on short screens.
      for (const button of sheet.querySelectorAll(`[data-act^="${a}:"]`)) {
        button.setAttribute('aria-pressed', button.dataset.act === action);
      }
      break;
    }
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
    case 'tribute':
      showTribute(true);
      break;
    case 'acceptGift':
      dismiss();
      break;
    case 'layout':
      changeSort(v);
      settings();
      break;
    case 'sort':
      changeSort(sortBy === 'desc' ? 'asc' : 'desc');
      if (view === 'replay') replayAt(replayAt.pos);
      else if (view === 'organize') renderPlan();
      else board();
      break;
    case 'returnEV':
      if (view === 'table' && mine() && table.s.phase === 0) returnPanel();
      break;
    case 'ev':
      if (view === 'table' && mine() && table.s.phase === 1 && !series)
        modal(
          'Current hand',
          '<div class="stack">' +
            valueDetails(handValue(table)) +
            btn('close', 'Done', 'primary') +
            '</div>',
        );
      break;
    case 'recent':
      stepHistory(+v);
      break;
    case 'live':
      returnLive();
      break;
    case 'jump':
      seekMove(+v);
      break;
    case 'showCounts':
      countDetails();
      break;
    case 'log':
      logPanel();
      break;
    case 'hint':
      if (mine()) {
        hinted = true;
        attempt.hints++;
        selectMove(table.s.phase ? table.decision().m : rankedReturns(table)[0].m);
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
      if (mine() && table.s.phase === 0) returnPanel();
      else if (mine()) movesPanel(table.options());
      break;
    case 'pick': {
      let m = movesPanel.items[v];
      close();
      if (!m[0]) await choose(m, true);
      else {
        selectMove(m);
        chosen = null;
        updateHand();
      }
      break;
    }
    case 'use':
      await choose(movesPanel.items[v], true);
      break;
    case 'play': {
      if (!mine()) break;
      let opts = table.options(picked());
      if (opts.length > 1) movesPanel(opts, true);
      else if (opts.length) await choose(opts[0], true);
      break;
    }
    case 'pass':
      if (mine() && table.s.last) await choose([0, 0, []], true);
      break;
    case 'lastMove':
      reviewLastMove();
      break;
    case 'gradeKey':
      gradeKey();
      break;
    case 'copyDebug':
      if (view === 'feedback' && feedback) await copyDebug(feedback);
      break;
    case 'moreForecasts':
    case 'fewerForecasts':
    case 'forecast': {
      if (view !== 'feedback' || !feedback) break;
      const f = feedback;
      const pane = app.querySelector('.forecastScroll');
      const prev = pane.scrollTop,
        height = pane.scrollHeight;
      const keep = app.querySelector('.forecast').getBoundingClientRect().top;
      const scroll = app.querySelector('.choiceList')?.scrollTop || 0;
      f.expand = $('alternates')?.open;
      if (a === 'forecast') f.selected = f.ranked[Number(v)];
      else
        f.forecastLimit =
          a === 'moreForecasts' ? pane.querySelectorAll('.forecastMove').length + forecastPage : 0;
      showFeedback();
      const next = app.querySelector('.forecastScroll');
      next.scrollTop =
        a === 'forecast' ? prev : a === 'moreForecasts' ? Math.max(0, height - 64) : 0;
      const list = app.querySelector('.choiceList');
      if (list) list.scrollTop = scroll;
      // Leave the newly revealed rows and comparison above the sticky controls.
      const box = app.querySelector('.forecast').getBoundingClientRect();
      const bottom = app.querySelector('.coachButtons')?.getBoundingClientRect().top ?? innerHeight;
      const target =
        a === 'moreForecasts' ? Math.max(12, Math.min(keep, bottom - box.height - 12)) : keep;
      window.scrollBy(0, box.top - target);
      break;
    }
    case 'moreChoices': {
      const scroll = document.querySelector('.choiceList').scrollTop;
      feedback.expand = true;
      feedback.limit = (feedback.limit || 12) + 20;
      showFeedback();
      document.querySelector('.choiceList').scrollTop = scroll;
      break;
    }
    case 'line':
      feedback.scroll = document.querySelector('.choiceList')?.scrollTop || 0;
      feedback.expand = $('alternates')?.open;
      feedback.selected = feedback.ranked[v];
      showFeedback();
      const pane = app.querySelector('.forecastScroll');
      const active = pane.querySelector('.afterEV');
      if (active && active.offsetTop + active.offsetHeight > pane.clientHeight)
        pane.scrollTop = active.offsetTop - pane.clientHeight / 2;
      if (feedback.expand) {
        document.querySelector('.choiceList').scrollTop = feedback.scroll;
        document.querySelector('.forecast').scrollIntoView({ block: 'center' });
      }
      break;
    case 'undoMove':
      undoDecision();
      break;
    case 'reviewHand':
      if (view === 'finish' && attempt.finished) summary(attempt.finished, true);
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
    case 'undone':
      openReview(+v, true);
      break;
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
    case 'match':
    case 'backMatch':
      matchPage(v, a === 'backMatch');
      break;
    case 'matchHistory':
      home('history');
      window.scrollTo(0, historyScroll);
      break;
    case 'resumeMatch': {
      const save = read('full', null);
      const hand = visibleRecords().find((r) => r.type === 'full' && r.id === v);
      if (!hand || !followsHand(hand, save)) return matchPage(v);
      mode = 'full';
      savePref();
      beginHand(true, save);
      break;
    }
    case 'summary': {
      if (view === 'match') matchScroll = scrollY;
      const r = visibleRecords().find((x) => x.id === v);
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
    case 'retryLogin':
      await setupCloud();
      break;
    case 'guestImport': {
      if (!account) break;
      const n = merge(guestAttempts());
      refreshRecords();
      sendPending();
      toast('Imported ' + n + ' attempts');
      break;
    }
    case 'login':
      updateAccount('Finish signing in with Google…');
      await cloud
        .login()
        .catch((e) =>
          updateAccount(
            e.code === 'auth/popup-blocked'
              ? 'Allow pop-ups for this site and try again.'
              : e.code === 'auth/network-request-failed'
                ? 'Check your connection and try again.'
                : 'Sign-in was not completed. Try again when ready.',
          ),
        );

      break;
    case 'logout':
      await cloud.logout();
      break;
    case 'sync':
      sync();
      break;
  }
}
function changeCard(i) {
  chosen = null;
  if (table.s.phase === 0) selected = selected.includes(i) ? [] : [i];
  else selected = selected.includes(i) ? selected.filter((c) => c !== i) : selected.concat(i);
  updateHand();
  fx();
}
let drag = null;
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b || e.button !== 0 || view !== 'table' || !mine()) return;
  e.preventDefault();
  drag = {
    id: e.pointerId,
    seen: new Set([+b.dataset.i]),
    adding: !selected.includes(+b.dataset.i),
  };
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
for (let name of ['pointerup', 'pointercancel'])
  document.addEventListener(name, () => (drag = null));
document.addEventListener('click', (e) => {
  const b =
    e.target.closest('button[data-act]') ||
    e.target.closest('tr.forecastMove')?.querySelector('button');
  if (!b || b.disabled || (b.hasAttribute('data-i') && e.detail)) return;
  const a = b.dataset.act;
  if (!['toggle:sound', 'play', 'pass'].includes(a)) fx();
  dispatch(a).catch((err) => {
    console.error(err);
    toast('Could not complete that action.');
  });
});
document.addEventListener('keydown', (e) => {
  if (
    checking ||
    sheet.open ||
    !['table', 'finish', 'lookback'].includes(view) ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey
  )
    return;
  if (e.key === 'Escape' && view === 'lookback') {
    e.preventDefault();
    returnLive();
    return;
  }
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.matches('input,select,textarea'))
    return;
  e.preventDefault();
  stepHistory(e.key === 'ArrowLeft' ? -1 : 1);
});
let tableSwipe;
document.addEventListener('pointerdown', (e) => {
  tableSwipe =
    e.isPrimary &&
    e.button === 0 &&
    !sheet.open &&
    ['table', 'finish', 'lookback'].includes(view) &&
    e.target.closest('.felt') &&
    !e.target.closest('button')
      ? { id: e.pointerId, x: e.clientX, y: e.clientY }
      : null;
});
document.addEventListener('pointercancel', () => {
  tableSwipe = null;
});
document.addEventListener('pointerup', (e) => {
  if (!tableSwipe || tableSwipe.id !== e.pointerId) return;
  const dx = e.clientX - tableSwipe.x,
    dy = e.clientY - tableSwipe.y;
  tableSwipe = null;
  if (!sheet.open && Math.abs(dx) > Math.max(42, 1.6 * Math.abs(dy))) stepHistory(dx > 0 ? -1 : 1);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'seekMove') {
    seekMove(+el.value);
    $('seekMove')?.focus({ preventScroll: true });
    return;
  }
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
if (hosted) setupCloud();
// Each build stamps both the shell and its worker. A newly installed worker
// must never interrupt play, a review or an account dialog.
const sw = location.protocol === 'file:' ? null : navigator.serviceWorker;
const buildID = document.documentElement.dataset.build;
let registration;
function refreshButtons() {
  for (const b of document.querySelectorAll('.reloadApp')) b.outerHTML = reloadButton();
}
function canRefresh() {
  return (
    updateReady &&
    !checkingUpdate &&
    !document.hidden &&
    navigator.onLine &&
    view === 'home' &&
    tab === 'play' &&
    !sheet.open
  );
}
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  if (!canRefresh()) return;
  // A tap should postpone an automatic reload, not disable it for the session.
  const delay = Math.max(0, lastInput + 5000 - performance.now());
  refreshTimer = setTimeout(() => {
    if (!canRefresh()) return;
    try {
      // Guard against a stale CDN response during a deployment.
      if (sessionStorage.getItem('guan-last-refresh') === updateReady) return;
      sessionStorage.setItem('guan-last-refresh', updateReady);
      location.reload();
    } catch {}
  }, delay);
}
function inspectVersion() {
  const current = sw?.controller;
  if (!current || !buildID) return;
  const ch = new MessageChannel();
  const timeout = setTimeout(() => ch.port1.close(), 5000);
  ch.port1.onmessage = ({ data }) => {
    clearTimeout(timeout);
    ch.port1.close();
    if (current !== sw.controller || typeof data !== 'string') return;
    const ready = data === buildID ? null : data;
    if (ready !== updateReady) {
      updateReady = ready;
      refreshButtons();
      if (ready && view === 'table' && !sheet.open) toast('Update ready · Reload in Settings');
    }
    scheduleRefresh();
  };
  current.postMessage('guandan-version', [ch.port2]);
}
function waitForActivation(worker) {
  return new Promise((resolve, reject) => {
    const done = () => {
      if (!['activated', 'redundant'].includes(worker.state)) return;
      clearTimeout(timer);
      worker.removeEventListener('statechange', done);
      if (worker.state === 'activated') resolve();
      else reject(Error('Update interrupted'));
    };
    const timer = setTimeout(() => {
      worker.removeEventListener('statechange', done);
      reject(Error('Update timed out'));
    }, 45000);
    worker.addEventListener('statechange', done);
    done();
  });
}
async function reloadApp() {
  if (checkingUpdate) return;
  checkingUpdate = true;
  refreshButtons();
  try {
    if (sw && navigator.onLine && !updateReady) {
      const reg = await registration;
      if (!reg) throw Error('Offline');
      const active = reg.installing || reg.waiting;
      if (!active) await reg.update();
      const next = active || reg.installing || reg.waiting || reg.active;
      if (next) await waitForActivation(next);
    }
    if (view === 'table' && !series && !attempt?.practice) {
      if (!saveGame()) throw Error('Save failed');
      sessionStorage.setItem('guan-resume', booking());
    }
    location.reload();
  } catch {
    checkingUpdate = false;
    refreshButtons();
    const error = 'Reload failed. Your game is still open. Try again when connected.';
    if (sheet.open) {
      if (!sheet.querySelector('.reloadError'))
        sheet
          .querySelector('.appVersion')
          ?.insertAdjacentHTML('afterend', '<small class="reloadError">' + error + '</small>');
    } else toast(error);
  }
}
try {
  const resume = sessionStorage.getItem('guan-resume');
  sessionStorage.removeItem('guan-resume');
  if (['single', 'full'].includes(resume) && read(resume, null)) {
    mode = resume;
    beginHand(resume === 'full', read(resume, null));
  }
} catch {}
if (sw) {
  for (const type of ['pointerdown', 'keydown', 'change'])
    window.addEventListener(
      type,
      () => {
        lastInput = performance.now();
        if (updateReady) scheduleRefresh();
      },
      true,
    );
  sheet.addEventListener('close', scheduleRefresh);
  const register = () => sw.register('./sw.js', { updateViaCache: 'none' }).catch(() => null);
  registration = register();
  sw.addEventListener('controllerchange', inspectVersion);
  inspectVersion();
  let polling = false;
  const check = async () => {
    if (polling || checkingUpdate || document.hidden || !navigator.onLine) return;
    polling = true;
    try {
      inspectVersion();
      const reg = await registration;
      if (!reg) registration = register();
      else if (!reg.installing && !reg.waiting) await reg.update();
    } catch {
      // A later check can retry after a network or deployment failure.
    } finally {
      polling = false;
    }
  };
  setInterval(check, 60_000);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) check();
  });
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check();
  });
}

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
    done = pos === len,
    step = log[base + pos];
  const n = review.notes.findIndex((n) => n.at === pos + base);
  const caption = done
    ? 'Hand complete'
    : s.phase === 0
      ? 'Return tribute'
      : s.cur === me
        ? 'Your turn'
        : who(s.cur) + ' to play';
  app.innerHTML = `<main class="boardWrap"><header>${circle('backReview', 'back', 'Back to review')}<h3 class="grow">Replay · ${pos} / ${len}</h3>${circle('log', 'history', 'Play history')}</header>
 <div class="felt"><div class="lv"><small>Level</small><b>${ranks[s.level]}</b></div>
 ${trickView(s, caption, false)}</div>
 <input id="scrub" type="range" aria-label="Replay turn" min="0" max="${len}" value="${pos}">
 ${
   done && s.phase >= 2
     ? endingHands(table, me)
     : `<div class="row handBar">${mySeat(s)}${sortControl()}${n >= 0 ? btn('replayNote:' + n, ic('eye') + 'Review choice', 'thin') : '<small>Recorded hand</small>'}</div>
 ${handView(s, 'replay')}`
 }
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
 <div class="box stack"><div class="row"><b>${summary} plays</b>${sortControl()}<span class="gold">Planner · ${baseline}</span></div>
 <small>Ungrouped cards count as singles. Make legal groups to reduce your total. The planner’s target is an estimate.</small>
 ${handView(s, 'plan')}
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
  memory = {
    list,
    rank,
    level: g.s.level,
    i: -1,
    count: ranksSeen.filter((v) => v === rank).length,
  };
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
