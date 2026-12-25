// Each table has its own rules instance. Only the public trace and one seat's
// cards cross the boundary into the separately instantiated evaluator.
const GD = (() => {
  const decode = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const rules = new WebAssembly.Module(decode(packs[0]));
  const net = new WebAssembly.Instance(new WebAssembly.Module(decode(packs[1])), {}).exports;
  net._initialize?.();
  new Uint8Array(net.memory.buffer, net.weights(), 379636).set(decode(packs[2]));
  const reader = new TextDecoder();
  const map = Array.from({ length: 54 }, (_, i) =>
    i > 51 ? i : [1, 0, 2, 3][i % 4] * 13 + (i >> 2),
  );
  const kinds = [0, 1, 2, 3, 4, 7, 5, 6, 8, 9, 10],
    span = { 5: 2, 6: 1, 7: 4, 9: 4 };
  const rel = (seat, me) => (seat - me + 4) % 4;
  const same = (a, b) => a.join() === b.join();
  const rk = (i) => (i < 52 ? i >> 2 : i - 39);
  function translate([k, v], lv) {
    let t = kinds[k];
    return [
      t,
      span[t] ? (v + 12 + span[t]) % 13 : !t || t === 10 ? 0 : v === 13 ? lv : v > 13 ? v - 1 : v,
    ];
  }
  function observation(s, trace) {
    const x = new Uint8Array(129);
    x.fill(2, 54, 108);
    for (let c of s.hand) {
      x[map[c]]++;
      x[54 + map[c]]--;
    }
    for (let e of trace) for (let c of e.m[2]) x[54 + map[c]]--;
    for (let i = 0; i < 4; i++) x[108 + i] = s.counts[(s.cur + i) % 4];
    x[112] = s.level;
    if (s.last) x.set([rel(s.owner, s.cur), ...translate(s.last, s.level), s.last[2].length], 113);
    trace
      .slice(-4)
      .reverse()
      .forEach(({ p, m }, i) => x.set([rel(p, s.cur), ...translate(m, s.level)], 117 + i * 3));
    return x;
  }
  function evaluate(s, trace, moves) {
    if (!s.phase) {
      // A separate return policy prefers natural low singletons.
      return moves.map((m) => {
        let r = rk(m[2][0]),
          n = s.hand.filter((c) => rk(c) === r).length;
        return { m, q: -((r === s.level ? 100 : 0) + n * 14 + r), f: [] };
      });
    }
    const x = observation(s, trace),
      rows = [];
    const buf = new Uint8Array(net.memory.buffer, net.buffer(), 132 + 56 * 256);
    buf.set(x);
    for (let start = 0; start < moves.length; start += 256) {
      const batch = moves.slice(start, start + 256);
      buf.fill(0, 132, 132 + batch.length * 56);
      batch.forEach((m, i) => {
        const offset = 132 + i * 56;
        for (let c of m[2]) buf[offset + map[c]]++;
        buf.set(translate(m, s.level), offset + 54);
      });
      const out = new Float32Array(net.memory.buffer, net.evaluate(batch.length), batch.length * 33);
      batch.forEach((m, i) => {
        let f = out.slice(i * 33 + 1, i * 33 + 33);
        rows.push({
          m,
          q: out[i * 33],
          f,
          turns: Math.round(f[0] * 5),
          singles: Math.round(f[7] / 0.33),
        });
      });
    }
    return rows;
  }
  class Table {
    constructor({ seed, lv = 0, game = false, log = [] }) {
      this.w = new WebAssembly.Instance(rules).exports;
      this.seed = seed;
      this.lv = lv;
      this.game = game;
      this.log = [];
      this.trace = [];
      this.w.start(seed, lv, +game);
      this.s = this.view(0);
      for (let m of log) m ? this.act(m) : this.next();
    }
    read(ptr) {
      return JSON.parse(
        reader.decode(new Uint8Array(this.w.memory.buffer, ptr, this.w.result_len())),
      );
    }
    write(a) {
      new Uint8Array(this.w.memory.buffer, this.w.input(), 12).set(a);
    }
    view(p) {
      return this.read(this.w.view(p));
    }
    options(cards) {
      if (cards) {
        if (!cards.length || cards.length > 10) return [];
        if (!this.s.phase) return this.options().filter((m) => same(m[2], cards));
        this.write([0, 0, ...cards]);
      }
      return this.read(this.w.choices(cards ? cards.length : -1));
    }
    act(m) {
      if (!Array.isArray(m) || m.length !== 3 || !Array.isArray(m[2]) || m[2].length > 10)
        throw Error('Invalid move');
      this.write([m[0], m[1], ...m[2]]);
      if (!this.w.play(m[2].length)) throw Error('Illegal move ' + JSON.stringify(m));
      if (this.s.phase === 1) this.trace.push({ p: this.s.cur, m, t: this.s.trick });
      this.log.push(m);
      this.s = this.view(0);
    }
    next() {
      if (this.s.phase !== 2) throw Error('Hand still active');
      this.w.next();
      this.trace = [];
      this.log.push(null);
      this.s = this.view(0);
    }
    score(extra) {
      const moves = this.options();
      if (extra && !moves.some((m) => same(m, extra))) moves.push(extra);
      return evaluate(this.view(this.s.cur), this.trace, moves).sort((a, b) => b.q - a.q);
    }
    best() {
      const ms = this.options();
      return ms.length === 1 ? ms[0] : this.score()[0].m;
    }
    save() {
      return { seed: this.seed, lv: this.lv, game: this.game, log: this.log.slice() };
    }
  }
  new Uint8Array(net.memory.buffer, net.value_weights(), 413680).set(decode(packs[3]));
  // Sample only from the observing seat's information, never the game seed.
  function sampleDeals(s, trace) {
    const free = new Array(54).fill(2);
    const known = Array.from({ length: 4 }, () => new Uint8Array(54));
    for (const [from, to, c] of s.tribute) {
      if (known[from][c]) known[from][c]--;
      if (to !== s.cur) known[to][c]++;
    }
    for (const { m, p } of trace)
      for (const c of m[2]) {
        free[c]--;
        if (known[p][c]) known[p][c]--;
      }
    for (const c of s.hand) known[s.cur][c]++;
    const seats = [],
      pool = [];
    let state = 2166136261;
    for (const n of observation(s, trace)) state = Math.imul(state ^ n, 16777619);
    // Keep the same sample set for a live decision and its replay.
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    known.forEach((h, p) => {
      let left = s.counts[p];
      h.forEach((n, c) => {
        free[c] -= n;
        left -= n;
      });
      for (let k = 0; k < left; k++) seats.push(p);
    });
    free.forEach((n, c) => {
      for (let k = 0; k < n; k++) pool.push(c);
    });
    if (pool.length !== seats.length) throw Error('Inconsistent public card counts');
    return () => {
      const hands = known.map((h) => h.slice());
      for (let i = pool.length - 1; i >= 0; --i) {
        const j = Math.floor(random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
        hands[seats[i]][pool[i]]++;
      }
      return hands;
    };
  }
  function forecast(x, hands, cur) {
    const buf = new Uint8Array(net.memory.buffer, net.buffer(), 129 + 216);
    buf.set(x);
    for (let i = 0; i < 4; ++i) {
      const hand = hands[(cur + i) % 4];
      for (let c = 0; c < 54; ++c) buf[129 + i * 54 + map[c]] = hand[c];
    }
    return Array.from(new Float32Array(net.memory.buffer, net.outcomes(), 6));
  }
  let simulation;
  function simulationAt(s, trace, hands) {
    const g = (simulation ??= new Table({ seed: 1 }));
    const input = new Uint8Array(g.w.memory.buffer, g.w.sample_buffer(), 240);
    input.fill(0);
    hands.forEach((h, p) => input.set(h, p * 54));
    input.set([s.cur, s.level, s.owner, s.passes, s.out.length, ...s.out], 216);
    if (s.last) input.set([s.last[0], s.last[1], s.last[2].length, ...s.last[2]], 223);
    if (!g.w.sample_start()) throw Error('Invalid position');
    g.s = g.view(0);
    g.trace = trace.slice();
    g.log = [];
    return g;
  }
  function estimate(s, trace, move = null) {
    if (s.phase !== 1) return null;
    const draw = sampleDeals(s, trace),
      x = observation(s, trace);
    const late = s.counts.reduce((a, b) => a + b) - (move?.[2].length || 0) < 24;
    const n = late ? 24 : 32;
    const prob = [0, 0, 0, 0, 0, 0];
    let order = s.out;
    for (let i = 0; i < n; i++) {
      const hands = draw();
      let obs = x,
        actor = s.cur;
      if (late || move) {
        const g = simulationAt(s, trace, hands);
        if (move) g.act(move);
        if (late) while (g.s.phase === 1) g.act(g.best());
        if (g.s.phase !== 1) {
          const { win, gain } = g.s.result;
          prob[win === s.cur % 2 ? 2 + gain : 3 - gain] += 1 / n;
          continue;
        }
        order = g.s.out;
        actor = g.s.cur;
        for (const c of move[2]) hands[s.cur][c]--;
        obs = observation(g.view(actor), g.trace);
      }
      // The outcome head is relative to the next actor. Report our team's sign.
      forecast(obs, hands, actor).forEach(
        (p, k) => (prob[actor % 2 === s.cur % 2 ? k : 5 - k] += p / n),
      );
    }
    if (!late && order.length) {
      // First out fixes the winning team. Opposite teams out rule out a 1–2.
      const win = order[0] % 2 === s.cur % 2;
      for (let k = 0; k < 6; k++)
        if (k >= 3 !== win || (order.length === 2 && (k === 0 || k === 5))) prob[k] = 0;
      const total = prob.reduce((a, b) => a + b);
      if (total > 0) for (let k = 0; k < 6; k++) prob[k] /= total;
      else prob[win ? 4 : 1] = 1;
    }
    const ev = prob.reduce((v, p, k) => v + p * [-3, -2, -1, 1, 2, 3][k], 0);
    return { ev, win: prob[3] + prob[4] + prob[5], sweep: prob[5], prob, n, late };
  }
  return { Table, rel, same, rk, observation, evaluate, estimate, sampleDeals, forecast };
})();
