// Each table has its own rules instance. Only the public trace and one seat's
// cards cross the boundary into the separately instantiated evaluator.
function createGD(packs) {
  const decode = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const rules = new WebAssembly.Module(decode(packs[0]));
  const fast = decode(packs[7]);
  const net = new WebAssembly.Instance(
    new WebAssembly.Module(WebAssembly.validate(fast) ? fast : decode(packs[1])),
    {},
  ).exports;
  net._initialize?.();
  new Uint8Array(net.memory.buffer, net.weights(), 379636).set(decode(packs[2]));
  const joint = decode(packs[8]);
  new Uint8Array(net.memory.buffer, net.joint_weights(), joint.length).set(joint);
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
  // Lab tribute policy. Count rank groupings and possible natural flushes
  // after each return, including the expected benefit to the receiving seat.
  const marginal = [
    [0, -49, -3, -7, 53, 13, 5, 5, 5],
    [0, -36, -5, -5, 47, 14, 1, 1, 1],
    [0, -15, 11, 10, 19, 10, 0, 0, 0],
  ];
  function combinations(n, k) {
    let v = 1;
    for (let j = 1; j <= k; j++) v *= (n - j + 1) / j;
    return v;
  }
  const gifts = marginal.map((values, group) =>
    values.map((_, n) => {
      const u = Math.max(0, (group === 2 ? 6 : 8) - n);
      let v = 0;
      for (let k = 0; k <= u; k++)
        v += combinations(u, k) * combinations(80 - u, 26 - k) * values[Math.min(8, k + 1)];
      return v / combinations(80, 26);
    }),
  );
  const runs = [5, 3, 2].map((len) =>
    Array.from({ length: 15 - len }, (_, j) =>
      Array.from({ length: len }, (_, i) => (j + i + 12) % 13),
    ),
  );
  function shape(count) {
    const n = [0, 0, 0, 0, 0, 0];
    runs.forEach((seqs, i) => {
      for (const run of seqs) {
        const cards = run.map((r) => count[r]),
          k = i + 1;
        if (Math.min(...cards) < k || Math.max(...cards) > 3) continue;
        const exact = cards.filter((a) => a === k).length;
        n[k === 1 ? (exact < 3 ? 0 : exact === 3 ? 1 : 2) : k === 2 ? (exact < 2 ? 3 : 4) : 5]++;
      }
    });
    return n.reduce((v, a, i) => v + Math.min(2, a) * [3, 12, 31, -4, 9, 7][i], 0);
  }
  function returnScores(s, moves) {
    if (moves.length === 1) return [{ m: moves[0], q: 0, f: [] }];
    const counts = new Uint8Array(13),
      cards = new Uint8Array(52),
      scores = [];
    const sign = s.cur % 2 === s.pending % 2 ? 1 : -1;
    for (const c of s.hand)
      if (c < 52 && c !== s.level * 4 + 1) {
        counts[rk(c)]++;
        cards[c]++;
      }
    return moves.map((m) => {
      const c = m[2][0],
        r = rk(c),
        group = r === s.level ? 2 : +(r >= 5);
      if (r >= 13) return { m, q: -Infinity, f: [] };
      if (scores[r] == null) {
        const n = counts[r]--;
        scores[r] = shape(counts) - marginal[group][n] + sign * gifts[group][n] - r;
        counts[r]++;
      }
      const breaks =
        cards[c] === 1 &&
        runs[0].some((run) => run.includes(r) && run.every((j) => cards[j * 4 + (c % 4)]));
      return { m, q: scores[r] - (breaks ? 15 : 0), f: [] };
    });
  }

  let currentLegacy = false;
  const weights = [null, null];
  // V43 was trained on the original top five, with gaps stored as binary16.
  // Older WebViews do not have Math.f16round. Round ties to even there too.
  const half =
    Math.f16round ||
    ((v) => {
      if (!v || !Number.isFinite(v)) return v;
      const step = 2 ** Math.max(-24, Math.floor(Math.log2(Math.abs(v))) - 10);
      const a = v / step,
        lo = Math.floor(a);
      return (a - lo === 0.5 ? lo + (lo & 1) : Math.round(a)) * step;
    });
  function adjust(x, q, hidden) {
    if (q.length < 2) return 0;
    let best = 0,
      out = 0;
    for (let i = 1; i < q.length; i++) if (q[i] > q[best]) best = i;
    for (let i = 108; i < 112; i++) if (!x[i]) out++;
    const group = 3 * Math.min(2, out) + (!x[114] ? 0 : x[113] === 2 ? 1 : 2);
    const w = new Float32Array(net.memory.buffer, net.joint_weights() + group * 256, 64);
    const gap = q.map((v) => half(Math.fround(v - q[best])));
    const order = Array.from(q, (_, i) => i).sort(
      (a, b) => gap[b] - gap[a] || (b === best) - (a === best) || a - b,
    );
    for (let j = 1; j < Math.min(5, q.length); j++) {
      const i = order[j];
      if (q.length > 5 && gap[i] === gap[order[5]]) break;
      let d = 0;
      for (let k = 0; k < 64; k++) d += (hidden[i * 64 + k] - hidden[best * 64 + k]) * w[k];
      q[i] = Math.fround(q[i] + Math.max(-0.3, Math.min(0.3, d)));
    }
    let pick = 0;
    for (let i = 1; i < q.length; i++) if (q[i] > q[pick]) pick = i;
    return pick;
  }
  function capture(hidden, offset, n) {
    hidden.set(new Float32Array(net.memory.buffer, net.hidden_vectors(), 64 * n), offset * 64);
  }
  function evaluate(s, trace, moves, legacy = false, withBase = false, policy = 43) {
    if (legacy !== currentLegacy) {
      const idx = +legacy;
      weights[idx] ??= decode(packs[legacy ? 6 : 2]);
      new Uint8Array(net.memory.buffer, net.weights(), 379636).set(weights[idx]);
      currentLegacy = legacy;
    }
    if (!s.phase && !legacy) return returnScores(s, moves);
    if (!s.phase) {
      // A separate return policy prefers natural low singletons.
      return moves.map((m) => {
        let r = rk(m[2][0]),
          n = s.hand.filter((c) => rk(c) === r).length;
        return { m, q: -((r === s.level ? 100 : 0) + n * 14 + r), f: [] };
      });
    }
    const x = observation(s, trace),
      hidden =
        !legacy && policy === 43 && moves.length > 1 ? new Float32Array(moves.length * 64) : null,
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
      const out = new Float32Array(
        net.memory.buffer,
        net.evaluate(batch.length),
        batch.length * 33,
      );
      if (hidden) capture(hidden, start, batch.length);
      batch.forEach((m, i) => {
        let f = out.slice(i * 33 + 1, i * 33 + 33);
        rows.push({
          m,
          q: out[i * 33],
          base: withBase
            ? new Float32Array(net.memory.buffer, net.features() + i * 1024, 256).slice()
            : undefined,
          f,
          turns: Math.round(f[0] * 5),
          singles: Math.round(f[7] / 0.33),
        });
      });
    }
    if (hidden) {
      const q = rows.map((r) => r.q);
      adjust(x, q, hidden);
      rows.forEach((r, i) => (r.q = q[i]));
    }
    return rows;
  }
  // The solver is independent of the real table. The only inputs are one
  // view, the public trace and the legal actions generated for that view.
  let solver,
    leadRollout = false;
  function initSearch() {
    if (solver) return;
    new Uint8Array(net.memory.buffer, net.search_weights(), 189303 * 4).set(decode(packs[5]));
    const bytes = (ptr, len) => new Uint8Array(solver.memory.buffer, ptr, len);
    solver = new WebAssembly.Instance(new WebAssembly.Module(decode(packs[4])), {
      policy: {
        rollout(obs, actions, n) {
          const buf = new Uint8Array(net.memory.buffer, net.buffer(), 132 + 256 * 56);
          buf.set(bytes(obs, 129));
          const q = leadRollout === 43 ? new Float32Array(n) : null;
          const h = q ? new Float32Array(n * 64) : null;
          let best = -Infinity,
            picked = 0;
          for (let i = 0; i < n; i += 256) {
            const count = Math.min(n - i, 256);
            buf.set(bytes(actions + 56 * i, count * 56), 132);
            // Finish and bomb checks use the full policy on every simulated
            // turn. Ordinary hybrid search keeps the smaller V3 continuation.
            const stride = leadRollout ? 33 : 1;
            const ptr = leadRollout ? net.evaluate(count) : net.rollout(count);
            const row = new Float32Array(net.memory.buffer, ptr, count * stride);
            if (q) {
              capture(h, i, count);
              for (let j = 0; j < count; j++) q[i + j] = row[j * stride];
              continue;
            }
            for (let j = 0; j < count; j++)
              if (row[j * stride] > best) {
                best = row[j * stride];
                picked = i + j;
              }
          }
          return q ? adjust(buf, q, h) : picked;
        },
        leaf(obs, cards, actor) {
          const hands = Array.from({ length: 4 }, (_, p) => bytes(cards + p * 54, 54));
          const prob = forecast(bytes(obs, 129), hands, actor);
          return prob.reduce((v, p, i) => v + p * [-3, -2, -1, 1, 2, 3][i], 0);
        },
      },
    }).exports;
  }
  function belief(s, trace) {
    initSearch();
    const hist = new Uint8Array(net.memory.buffer, net.history(), 96 * 140);
    hist.fill(0);
    trace
      .slice(-96)
      .reverse()
      .forEach(({ p, m: [kind, key, cards] }, i) => {
        const row = (95 - i) * 140;
        for (const c of cards) {
          const k = row + 2 * c;
          hist[k + hist[k]] = 1;
        }
        hist[row + 108 + kind] = hist[row + 120 + key] = hist[row + 136 + rel(p, s.cur)] = 1;
      });
    new Uint8Array(net.memory.buffer, net.buffer(), 129).set(observation(s, trace));
    return new Float32Array(net.memory.buffer, net.belief(), 324).slice();
  }
  function prepare(s, trace, rows) {
    const z = belief(s, trace);
    const list = (a) => [a.length, ...a],
      pack = ([t, k, c]) => [t, k, ...list(c)];
    const data = [
      s.cur,
      s.level,
      s.owner,
      s.passes,
      ...s.counts,
      ...list(s.hand),
      ...list(s.out),
      ...(s.last ? [1, ...pack(s.last)] : [0]),
      +s.anti,
      ...list(s.result?.order || []),
      s.tribute.length,
      ...s.tribute.flat(),
      trace.length & 255,
      trace.length >> 8,
    ];
    for (const { p, m } of trace) data.push(p, ...pack(m));
    new Uint8Array(solver.memory.buffer, solver.input(), 8192).set(data);
    if (solver.initialize() !== rows.length) throw Error('Search move order mismatch');
    new Float32Array(solver.memory.buffer, solver.belief(), 324).set(z);
    new Float32Array(solver.memory.buffer, solver.scores(), rows.length).set(rows.map((r) => r.q));
  }
  // Guandan Lab leads27. An alternative must leave the exact cards of the
  // bomb intact, including duplicate cards and any level hearts it uses.
  function leadChoices(s, rows, rank) {
    if (s.last || s.hand.length < 6 || s.hand.length > 12 || s.counts.includes(0)) return [];
    const best = rank[0],
      kind = rows[best].m[0];
    const bomb =
      kind === 8 || kind === 9
        ? best
        : kind > 0 && kind < 8
          ? rank.find((i) => rows[i].m[0] === 9)
          : undefined;
    if (bomb === undefined || rows[bomb].f[0] <= 0.21) return [];
    const free = new Uint8Array(54);
    for (const c of s.hand) free[c]++;
    for (const c of rows[bomb].m[2]) free[c]--;
    const keeps = rank.filter((i) => {
      const [k, , cards] = rows[i].m;
      if (k < 1 || k > 7) return false;
      const left = free.slice();
      return cards.every((c) => left[c]-- > 0);
    });
    if (!keeps.length || (best !== bomb && !keeps.includes(best))) return [];
    // Stable sort retains network order for ties in the remaining group count.
    keeps.sort((a, b) => rows[a].f[0] - rows[b].f[0]);
    const kinds = new Set(),
      choices = new Set([best, bomb]);
    for (const i of keeps) {
      const k = rows[i].m[0];
      if (kinds.has(k)) continue;
      kinds.add(k);
      choices.add(i);
      if (kinds.size === 4) break;
    }
    return [...choices];
  }
  // Cover different play types near a finish, outside ordinary close calls.
  function finishChoices(rows, rank, threshold) {
    const best = rank[0],
      arms = [best],
      backup = [],
      seen = new Set([rows[best].m[0]]);
    for (const i of rank.slice(1)) {
      const gap = rows[best].q - rows[i].q;
      if (gap > 0.6) break;
      if ([...arms, ...backup].some((j) => rows[i].base.every((v, k) => v === rows[j].base[k])))
        continue;
      if (gap <= threshold) return [];
      const kind = rows[i].m[0];
      if (arms.length === 1 || !seen.has(kind)) {
        arms.push(i);
        seen.add(kind);
        if (arms.length === 4) break;
      } else if (backup.length < 2) backup.push(i);
    }
    return arms.length > 1 ? arms.concat(backup).slice(0, 4) : [];
  }
  function jointDraws(seed, n, late) {
    const ptr = net.rank_draws(seed, n, +late);
    if (!ptr) throw Error('Invalid public hand sizes');
    const hands = new Uint8Array(net.memory.buffer, ptr, n * 162);
    new Uint8Array(solver.memory.buffer, solver.samples(), hands.length).set(hands);
  }
  // V54 uses the same deal for both arms. Check a belief proposal before
  // either arm is played, including the referee's suit tie-break. The
  // constrained fallback handles cards immediately returned to their payer.
  function transferDraws(s, trace, seed, n, late, salt = 0) {
    const draw = sampleDeals(s, trace, salt);
    const sentBack = s.tribute.some(
      ([a, b, c, ret]) =>
        ret && s.tribute.some(([p, q, k, r]) => !r && a === q && b === p && c === k),
    );
    for (let j = 0; j < n; j++) {
      let accepted = false;
      for (let retry = 0; !sentBack && retry < 16; retry++) {
        const ptr = solver.propose(seed, j, retry, late);
        if (draw.accepts(new Uint8Array(solver.memory.buffer, ptr, 162))) {
          accepted = true;
          break;
        }
      }
      if (!accepted) {
        const h = draw(),
          dest = new Uint8Array(solver.memory.buffer, solver.samples() + 162 * j, 162);
        for (let r = 0; r < 3; r++) dest.set(h[(s.cur + 1 + r) % 4], 54 * r);
      }
    }
  }
  function checkLead(rows, seed, hybrid, choices, policy, sampled, worlds, stage = 'lead') {
    const before = hybrid.after,
      arms = [...new Set([before, ...choices])];
    const sums = arms.map(() => 0),
      squares = arms.map(() => 0);
    // draw() only samples the public position. roll() clones that same sample
    // for each choice. 432 turns cover a whole double deck even with passes.
    leadRollout = policy;
    try {
      for (let j = 0; j < worlds; j++) {
        if (sampled) solver.draw_joint(j);
        else solver.draw(seed, j);
        const base = solver.roll(before, 432);
        sums[0] += base;
        for (let i = 1; i < arms.length; i++) {
          const result = solver.roll(arms[i], 432);
          sums[i] += result;
          squares[i] += (result - base) ** 2;
        }
      }
    } finally {
      leadRollout = false;
    }
    // Compare each paired advantage to one standard error plus a small
    // penalty for falling behind the original pick in the policy ranking.
    const ev = sums.map((n) => n / worlds);
    let pick = 0,
      margin = 0;
    for (let i = 1; i < arms.length; i++) {
      const delta = ev[i] - ev[0];
      const error = Math.sqrt(Math.max(0, squares[i] / worlds - delta ** 2) / (worlds - 1));
      const gain = delta - error - 0.1 * Math.max(0, rows[before].q - rows[arms[i]].q);
      if (gain > margin) {
        pick = i;
        margin = gain;
      }
    }
    return { stage, before, after: arms[pick], worlds, arms, ev };
  }
  // Keep the lab profile available for reference replays and slower devices.
  // A live table passes its search setting explicitly, including in the worker.
  function search(s, trace, moves, seed, leadSearch = true, policy = 43, deep = false) {
    const rows = evaluate(s, trace, moves, false, true, policy);
    const rank = rows.map((r, i) => i).sort((i, j) => rows[j].q - rows[i].q);
    const before = rank[0],
      result = { before, after: before, stage: 'policy', worlds: 0 };
    if (!s.phase || moves.length < 2) return result;
    const total = s.counts.reduce((a, b) => a + b, 0),
      early = total > 56,
      late = total <= 22;
    const closeDeals = deep ? (early ? 48 : 96) : early ? 16 : 36;
    const tacticalDeals = deep ? 96 : 32;
    const endDeals = deep ? 128 : 40;
    // Do not displace a full finish check with a shorter early-game search.
    const nearFinish = policy === 43 && !late && Math.min(...s.counts) <= 5;
    const threshold = late ? 1.3 : deep && !nearFinish ? 0.25 : early ? 0.08 : 0.145;
    const choices = leadSearch && !late ? leadChoices(s, rows, rank) : [];
    const close = rows[before].q - rows[rank[1]].q <= threshold;
    const finish = nearFinish ? finishChoices(rows, rank, threshold) : [];
    if (!close && !choices.length && !finish.length) return result;
    if (seed == null) {
      seed = 2166136261;
      for (const b of observation(s, trace)) seed = Math.imul(seed ^ b, 16777619);
    }
    // A bomb check can qualify even if the best policy score is far ahead.
    const gap = (i) => rows[before].q - rows[i].q;
    const alts = [];
    if (close && !late) {
      // Skip suit permutations with identical base features, as in the lab.
      for (const i of rank.slice(1)) {
        if (gap(i) > 0.4 || alts.length === (early && !deep ? 1 : 3)) break;
        if ([before, ...alts].some((j) => rows[j].base.every((x, k) => x === rows[i].base[k])))
          continue;
        if (!alts.length && gap(i) > threshold) break;
        alts.push(i);
      }
    }
    if (!late && !choices.length && !alts.length && !finish.length) return result;
    prepare(s, trace, rows);
    const transfers = !!(s.anti || s.tribute.length);
    const joint =
      policy === 43 && !transfers && (late ? s.out.length < 2 && s.round === 1 : !early);
    const sampled = transfers || joint;
    if (transfers) {
      transferDraws(
        s,
        trace,
        seed,
        late
          ? endDeals
          : Math.max(
              alts.length ? closeDeals : 0,
              finish.length || choices.length ? tacticalDeals : 0,
            ),
        late,
      );
    } else if (joint && (late || alts.length)) jointDraws(seed, late ? endDeals : closeDeals, late);
    if (late)
      return {
        ...result,
        stage: 'late',
        worlds: endDeals,
        after: solver.solve_late(before, seed, sampled, endDeals),
      };
    let hybrid = alts.length
      ? checkClose(before, alts, gap, seed, early, sampled, closeDeals)
      : result;
    // Draw count affects the random stream used to assign physical copies.
    if (joint && (finish.length || choices.length)) {
      // Close-call rollouts overwrite the scorer's observation buffer.
      // Restore the root before drawing a fresh set of deals for the bomb comparison.
      if (alts.length) belief(s, trace);
      jointDraws(seed, tacticalDeals, false);
    }
    if (finish.length)
      hybrid = checkLead(rows, seed, result, finish, policy, sampled, tacticalDeals, 'finish');
    return choices.length
      ? checkLead(rows, seed, hybrid, choices, policy, sampled, tacticalDeals)
      : hybrid;
  }
  function checkClose(before, alts, gap, seed, early, sampled, n) {
    const depth = early ? 10 : 432;
    const delta = new Map(alts.map((i) => [i, []]));
    const mean = (i) => delta.get(i).reduce((a, b) => a + b, 0) / delta.get(i).length;
    const scout = (i) => mean(i) - 0.65 * gap(i);
    for (let j = 0; j < n; j++) {
      if (j === Math.floor(n / 3) && alts.length > 1)
        alts = [alts.reduce((a, b) => (scout(b) > scout(a) ? b : a))];
      if (sampled) solver.draw_joint(j);
      else solver.draw(seed, j);
      const base = solver.roll(before, depth);
      for (const i of alts) delta.get(i).push(solver.roll(i, depth) - base);
    }
    const other = alts[0],
      value = mean(other);
    const error = Math.sqrt(
      delta.get(other).reduce((t, v) => t + (v - value) ** 2, 0) / (n * (n - 1)),
    );
    return {
      stage: early ? 'early' : 'middle',
      worlds: n,
      before,
      other,
      value,
      error,
      after: value > (early ? 0.6 : 0.45) * error + 0.55 * gap(other) ? other : before,
    };
  }

  function rankChange(s, x) {
    const side = s.cur % 2 ^ Number(x < 0);
    return Math.sign(x) * Math.min(Math.abs(x), 12 - s.levels[side]);
  }
  function expectedProgress(s, prob) {
    if (s.level === 12 || !s.levels.some((x) => x >= 10)) return null;
    return prob.reduce((sum, p, i) => sum + p * rankChange(s, levels[i]), 0);
  }
  // Paired reviews have their own independent stream. Use more deals as
  // continuations get shorter. All choices at the same root share a budget.
  const reviewCount = (s) => (s.counts.reduce((a, b) => a + b, 0) > 56 ? 64 : 128);
  // Independent of the search samples. Late grades and displayed EVs use
  // the same deals and the same continuation, including manual suit choices.
  const reviewSalt = 0x4b7ac261;
  function playToEnd(s, trace, hands, move) {
    const g = simulationAt(s, trace, hands);
    if (move) g.act(move);
    while (g.s.phase === 1) g.act(g.best());
    return (g.s.result.win === s.cur % 2 ? 1 : -1) * g.s.result.gain;
  }
  // Recreate the same ordered public deals for each move, even when the
  // worker has already evaluated a different action or another position.
  function reviewScores(s, trace, move) {
    const late = useRollouts(s);
    const n = reviewCount(s);
    const draw = forecastDeals(s, trace, n, reviewSalt);
    // Preserve the earlier sample stream, including the initial legal menu draw.
    const legal = simulationAt(s, trace, late ? sampleDeals(s, trace)() : draw()).options();
    const idx = legal.findIndex((a) => same(a, move));
    if (idx >= 0) prepare(s, trace, evaluate(s, trace, legal));
    try {
      leadRollout = 43;
      return Array.from({ length: n }, () => {
        const hands = draw();
        if (idx < 0) return playToEnd(s, trace, hands, move);
        const dest = new Uint8Array(solver.memory.buffer, solver.samples(), 162);
        for (let r = 0; r < 3; r++) dest.set(hands[(s.cur + 1 + r) % 4], r * 54);
        solver.draw_joint(0);
        return solver.roll(idx, 432);
      });
    } finally {
      leadRollout = false;
    }
  }
  function reviewAction(s, trace, move, verify) {
    const scores = verify || useRollouts(s) ? reviewScores(s, trace, move) : null;
    const outlook = estimate(s, trace, move, false, scores);
    const remaining = s.hand.slice();
    for (const card of move[2]) remaining.splice(remaining.indexOf(card), 1);
    return { scores, outlook, groups: groupHand(remaining, s.level) };
  }
  function comparePlay(s, trace, recommended, played, full) {
    const a = reviewScores(s, trace, recommended);
    const b = same(recommended, played) ? a : reviewScores(s, trace, played);
    return compareScores(s, a, b, full);
  }
  function compareScores(s, first, second, full) {
    const n = reviewCount(s);
    if (first.length !== n || second.length !== n) throw Error('Unpaired coach samples');
    const results = first.map((x, i) => [x, second[i]]);
    const capped = full && s.level !== 12 && s.levels.some((x) => x >= 10);
    function summary(convert) {
      const d = results.map(([a, b]) => convert(a) - convert(b));
      const mean = d.reduce((a, b) => a + b, 0) / n;
      const se = Math.sqrt(d.reduce((t, v) => t + (v - mean) ** 2, 0) / (n * (n - 1)));
      return { mean, se };
    }
    const hand = summary((x) => x);
    const progress = capped ? summary((x) => rankChange(s, x)) : null;
    // A sampled finish can have a big policy gap despite an uncertain
    // advantage. Limit the penalty to the part supported by the paired deals.
    const bound = (r) => Math.max(0, r.mean - 1.65 * r.se);
    const supported = useRollouts(s) ? bound(hand) : null;
    const clear = (r) => (supported == null ? r.mean >= 0.1 && bound(r) > 0 : bound(r) >= 0.1);
    return {
      n,
      hand,
      progress,
      supported,
      close: !clear(hand) || !!(progress && !clear(progress)),
    };
  }

  // Start work during the bot delay or while a person considers their move.
  // A stale result stays with its old position. Inline/offline builds can run synchronously.
  const decisions = new WeakMap(),
    jobs = new Map();
  let worker,
    reviewWorker,
    sequence = 0;
  function startWorker() {
    if (worker === undefined) worker = createWorker(jobs);
    return worker;
  }
  function createWorker(pending) {
    if (typeof Worker === 'undefined') return null;
    const url = URL.createObjectURL(
      new Blob(
        [
          'const GD=(',
          createGD.toString(),
          ')(',
          JSON.stringify(packs),
          ');',
          'onmessage=({data:{id,args,check,preview}})=>postMessage({id,result:(preview?GD.reviewAction:check?GD.comparePlay:GD.search)(...args)});',
        ],
        { type: 'text/javascript' },
      ),
    );
    try {
      const instance = new Worker(url);
      instance.onmessage = ({ data: { id, result } }) => {
        pending.get(id)?.(result);
        pending.delete(id);
      };
      instance.onerror = () => {
        instance.terminate();
        if (instance === worker) worker = null;
        if (instance === reviewWorker) reviewWorker = null;
        for (const resolve of pending.values()) resolve(null);
        pending.clear();
      };
      return instance;
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  // Speculative reviews must never hold up the next player's search.
  const reviewJobs = new Map();
  function previewAction(...args) {
    if (reviewWorker === undefined) reviewWorker = createWorker(reviewJobs);
    if (!reviewWorker) return null;
    const id = ++sequence;
    return new Promise((resolve) => {
      reviewJobs.set(id, resolve);
      reviewWorker.postMessage({ id, args, preview: true });
    });
  }
  async function checkPlay(...args) {
    if (startWorker()) {
      const id = ++sequence;
      const result = await new Promise((resolve) => {
        jobs.set(id, resolve);
        worker.postMessage({ id, args, check: true });
      });
      if (result) return result;
    }
    return comparePlay(...args);
  }
  function decision(g, background = false) {
    const state = g.s;
    let entry = decisions.get(state);
    if (!entry || entry.leadSearch !== g.leadSearch || entry.deepSearch !== g.deepSearch) {
      const args = [
        g.view(state.cur),
        g.trace.slice(),
        g.options(),
        undefined,
        g.leadSearch,
        43,
        g.deepSearch,
      ];
      entry = { args, leadSearch: g.leadSearch, deepSearch: g.deepSearch };
      decisions.set(state, entry);
      if (args[2].length === 1) entry.result = { stage: 'forced', before: 0, after: 0, worlds: 0 };
    }
    if (background && !entry.result && !entry.pending && state.phase === 1 && startWorker()) {
      const id = ++sequence;
      entry.pending = new Promise((resolve) => {
        jobs.set(id, (r) => {
          if (r) entry.result = r;
          resolve(r);
        });
        worker.postMessage({ id, args: entry.args });
      });
    }
    if (background) return entry.pending;
    if (!entry.result) entry.result = search(...entry.args);
    return { ...entry.result, m: entry.args[2][entry.result.after] };
  }

  class Table {
    constructor({ seed, lv = 0, game = false, log = [] }) {
      this.w = new WebAssembly.Instance(rules).exports;
      this.seed = seed;
      this.lv = lv;
      this.game = game;
      this.leadSearch = true;
      this.deepSearch = true;
      this.log = [];
      this.trace = [];
      this.w.start(seed, lv, +game);
      this.s = this.view(0);
      for (let m of log) m ? this.act(m, true) : this.next();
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
    act(m, recorded = false) {
      if (!Array.isArray(m) || m.length !== 3 || !Array.isArray(m[2]) || m[2].length > 10)
        throw Error('Invalid move');
      this.write([m[0], m[1], ...m[2]]);
      if (!this.w.play(m[2].length, +recorded)) throw Error('Illegal move ' + JSON.stringify(m));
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
    score(extra, legacy = false, policy = 43) {
      const moves = this.options();
      if (extra && !moves.some((m) => same(m, extra))) moves.push(extra);
      return evaluate(this.view(this.s.cur), this.trace, moves, legacy, false, policy).sort(
        (a, b) => b.q - a.q,
      );
    }
    think() {
      return decision(this, true);
    }
    decision() {
      return decision(this);
    }
    best(legacy = false) {
      const ms = this.options();
      return ms.length === 1 ? ms[0] : this.score(null, legacy)[0].m;
    }
    save() {
      return { seed: this.seed, lv: this.lv, game: this.game, log: this.log.slice() };
    }
  }
  new Uint8Array(net.memory.buffer, net.value_weights(), 413680).set(decode(packs[3]));
  // Sample only from the observing seat's information, never the game seed.
  function sampleDeals(s, trace, salt = 0) {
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
    let state = 2166136261 ^ salt;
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
    // Transfer evidence survives the return and all later tricks. A known
    // returned card is already pinned above and is exempt from the payer cap.
    if (s.tribute.length || s.anti) return tributeSampler(s, known, seats, pool, random);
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
  // In a sweep the two payers can split the jokers or hold both in one hand.
  // No other distribution is public. After the hand, result is the new order.
  function cancelledPayers(s) {
    if (!s.anti || s.phase !== 1) return [];
    const order = s.result.order;
    return order.slice(order[0] % 2 === order[1] % 2 ? 2 : 3);
  }
  // A payer cannot still hold a stronger natural card than
  // the one they gave. The rules engine breaks equal ranks by lowest card ID.
  const strength = (c, lv) => (c >= 52 ? rk(c) + 1 : rk(c) === lv ? 13 : rk(c));
  function tributeSampler(s, known, seats, pool, random) {
    const priority = (c) => (c === 4 * s.level + 1 ? -Infinity : strength(c, s.level) * 64 - c);
    const limit = Array(4).fill(Infinity);
    for (const [from, , card, returned] of s.tribute) {
      // If both big jokers were on the paying side, tribute would be cancelled.
      if (!returned) limit[from] = priority(card) - Number(card === 53);
    }
    if (s.anti) {
      // Cancellation reveals both big jokers were on the paying side.
      // Only the previous fourth place pays unless teammates swept.
      const payers = cancelledPayers(s);
      for (let p = 0; p < 4; p++) if (!payers.includes(p)) limit[p] = priority(53) - 1;
    }
    // Known transfers are already fixed. Fill the most restricted seats
    // first, drawing without replacement from the eligible prefix.
    seats.sort((a, b) => limit[a] - limit[b]);
    pool.sort((a, b) => priority(a) - priority(b));
    const end = limit.map((cap) => pool.filter((c) => priority(c) <= cap).length);
    const draw = () => {
      const hands = known.map((h) => h.slice()),
        cards = pool.slice();
      seats.forEach((p, i) => {
        if (end[p] <= i) throw Error('Inconsistent tribute');
        const j = i + Math.floor(random() * (end[p] - i));
        hands[p][cards[j]]++;
        cards[j] = cards[i];
      });
      return hands;
    };
    // Flattened in the same relative order as the solver's proposal.
    draw.accepts = (hidden) => {
      for (let r = 0; r < 3; r++) {
        const seat = (s.cur + 1 + r) % 4;
        for (let c = 0; c < 54; c++) {
          const free = hidden[r * 54 + c] - known[seat][c];
          if (free < 0 || (free > 0 && priority(c) > limit[seat])) return false;
        }
      }
      return true;
    };
    return draw;
  }
  function expandHand(counts) {
    const hand = [];
    counts.forEach((n, c) => {
      for (let i = 0; i < n; i++) hand.push(c);
    });
    return hand;
  }
  function projectedReturn(counts, level, cur, pending) {
    const hand = expandHand(counts);
    const natural = hand.filter((c) => c !== 4 * level + 1);
    const options = [...new Set(natural.filter((c) => strength(c, level) <= 8))].map((c) => [
      11,
      rk(c),
      [c],
    ]);
    if (!options.length) return natural.sort((a, b) => strength(a, level) - strength(b, level))[0];
    const ranked = evaluate({ phase: 0, level, hand, cur, pending }, [], options).sort(
      (a, b) => b.q - a.q,
    );
    return ranked[0].m[2][0];
  }
  // Use only the returning player's public view. The first payer leads.
  // Project any remaining partner return using the same return policy as the bots.
  function afterReturn(s, hands, card) {
    for (const [from, to, , returned] of s.tribute) {
      if (returned || s.tribute.some(([a, b, , r]) => r && a === to && b === from)) continue;
      const c = to === s.cur ? card : projectedReturn(hands[to], s.level, to, from);
      hands[to][c]--;
      hands[from][c]++;
    }
    const cur = s.tribute[0][0];
    return {
      cur,
      level: s.level,
      hand: expandHand(hands[cur]),
      counts: [27, 27, 27, 27],
      last: null,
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
  // Use only public information for the deals. Preserve the physical copies
  // already fixed by the tribute and the exact remaining counts for every seat.
  function useRollouts(s) {
    if (s.phase !== 1) return false;
    const total = s.counts.reduce((a, b) => a + b, 0);
    // Two plays from empty can be decisive even with long opposing hands.
    // Select the method once, before considering any individual action.
    return (
      total <= 33 ||
      (total <= 56 &&
        (Math.min(...s.counts) <= 5 ||
          (s.hand.length <= 12 && !s.out.length && groupHand(s.hand, s.level).length <= 2)))
    );
  }
  function forecastDeals(s, trace, n, salt = 0) {
    if (!useRollouts(s)) return sampleDeals(s, trace, salt);
    if (!Number.isInteger(n) || n < 1 || n > 128) throw Error('Invalid forecast draw count');
    const total = s.counts.reduce((a, b) => a + b, 0);
    const late = total <= 22;
    const transfers = !!(s.tribute.length || s.anti);
    if (late && s.out.length >= 2 && !transfers) return sampleDeals(s, trace, salt);
    let seed = 2166136261 ^ salt;
    for (const b of observation(s, trace)) seed = Math.imul(seed ^ b, 16777619);
    if (transfers) {
      const moves = simulationAt(s, trace, sampleDeals(s, trace)()).options();
      prepare(s, trace, evaluate(s, trace, moves));
      transferDraws(s, trace, seed, n, late, salt);
    } else {
      belief(s, trace);
      jointDraws(seed, n, late);
    }
    // Taking a copy avoids later search/forecast calls overwriting the draws.
    const all = new Uint8Array(solver.memory.buffer, solver.samples(), n * 162).slice();
    const me = new Uint8Array(54);
    for (const c of s.hand) me[c]++;
    let j = 0;
    return () => {
      if (j >= n) throw Error('Forecast draws exhausted');
      const h = [];
      h[s.cur] = me.slice();
      for (let r = 0; r < 3; r++) {
        const lo = j * 162 + r * 54;
        h[(s.cur + 1 + r) % 4] = all.slice(lo, lo + 54);
      }
      j++;
      return h;
    };
  }
  const levels = [-3, -2, -1, 1, 2, 3];
  // Public information at the decision. Use the same adjustment for all
  // alternatives, including a return that has not yet been made.
  function forecastContext(s) {
    const p = s.cur,
      own = p % 2;
    const counts = Array.from({ length: 4 }, (_, i) => s.counts[(p + i) % 4]);
    const [me, left, partner, right] = counts;
    const total = me + left + partner + right;
    const progress = Math.min(1, (108 - total) / 72);
    const gifts = s.tribute.filter((t) => !t[3]);
    let recipient = 0,
      teammate = 0,
      paying = 0;
    for (const [from, to, card] of gifts) {
      if (to === p) recipient++;
      if (to === (p + 2) % 4) teammate++;
      if (from === p) paying++;
    }
    const swing = gifts.reduce((x, [from, to]) => x + (to % 2 === own) - (from % 2 === own), 0);
    const denied = s.anti ? (s.result.order[3] % 2 === own ? 1 : -1) : 0;
    const ranks = new Uint8Array(13);
    let wild = 0,
      small = 0,
      big = 0,
      high = 0;
    for (const c of s.hand) {
      if (c === 53) big++;
      else if (c === 52) small++;
      else if (c === 4 * s.level + 1) wild++;
      else {
        const r = c >> 2;
        ranks[r]++;
        if (r === s.level || r === 12) high++;
      }
    }
    const bombs = ranks.filter((n) => n >= 4).length;
    const triples = ranks.filter((n) => n === 3).length;
    const singles = ranks.filter((n) => n === 1).length;
    const lead = s.phase && !s.last ? 1 : 0;
    const ally = s.last && s.owner % 2 === own ? 1 : 0;
    const edge = Math.min(left, right) - Math.min(me, partner);
    return [
      progress,
      +!s.phase,
      swing,
      swing * progress,
      recipient,
      teammate,
      paying,
      denied,
      denied * progress,
      lead,
      ally,
      s.passes / 2,
      (partner - me) / 8,
      (left + right - me - partner) / 12,
      edge / 8,
      1 / me,
      1 / partner,
      1 / left + 1 / right,
      +(me <= 5),
      +(partner <= 5),
      +(Math.min(left, right) <= 5),
      high / 2,
      wild,
      small,
      big,
      bombs,
      triples / 2,
      singles / 4,
      lead * progress,
      ally * progress,
    ];
  }
  // Per-action differences in the cards left, available controls and
  // groupings. Use the partition features, never a grade or a policy gap.
  function actionInputs(s, m, f) {
    const remain = s.hand.length - m[2].length,
      [me, next, other, prev] = Array.from({ length: 4 }, (_, i) => s.counts[(s.cur + i) % 4]);
    const total = me + next + other + prev;
    const reply = !!s.last,
      pass = !m[0],
      ally = reply && s.cur % 2 === s.owner % 2;
    const win = pass && s.passes === 2;
    const power = m[0] >= 8;
    const later = (108 - total) / 80;
    const last = win ? (ally ? 1 : -1) : 0;
    const natural = m[2].filter((c) => c !== 4 * s.level + 1);
    return [
      remain / 12,
      +(remain === 1),
      1 / remain,
      +(m[0] > 0),
      +power,
      Number(pass && ally),
      last,
      +(next <= 3 && !ally && pass),
      +(other <= 3 && ally && pass),
      +(!reply && power),
      m[2].length - natural.length,
      +m[2].includes(53),
      +m[2].includes(52),
      +(!pass && (m[0] === 1 || m[0] === 2) && m[1] >= 12),
      ...[0, 1, 3, 5, 7, 11, 13, 15, 16, 17, 19, 20, 21, 22, 25, 26, 27, 29, 31].map((i) => f[i]),
      f[0] * later,
      f[3] * later,
      f[13] * later,
      f[20] * later,
      f[25] * later,
      1 / (1 + f[0] * 5),
      +(f[0] < 0.3),
      +(f[0] < 0.3 && f[20] > 0),
      +(!pass && next <= 3),
      +(!pass && other <= 3),
    ];
  }

  function actionTilt(s, trace, move, rows) {
    const top = rows.reduce((a, b) => (b.q > a.q ? b : a));
    if (same(top.m, move) || top.m[2].length === s.hand.length) return 0;
    // Preserve the reference play for manually chosen suits outside the legal menu.
    const row = rows.find((r) => same(r.m, move)) || evaluate(s, trace, [move])[0];
    const weights = [
      0.0218539, -0.00199272, 0.00084376, -0.00617996, -0.01054601, 0.06008429, 0.00585931,
      -0.00394184, 0.03061293, -0.00559661, -0.03137999, -0.00083371, -0.00955712, 0.00618791,
      0.00302812, 0.00986159, 0.02763036, 0.01617359, 0.01165426, 0.01066712, 0.0256001,
      -0.01014852, -0.01203164, 0.00252735, 0.00579348, 0.00707169, -0.00256817, 0.01070071,
      0.01107318, -0.00546271, 0.0033212, -0.00866991, 0.02443753, 0.0028079, 0.01794906,
      -0.01425061, 0.00976239, 0.00510034, 0.00610221, 0.01123036, 0.01123036, -0.00164567,
      -0.01203045,
    ];
    const a = actionInputs(s, move, row.f),
      b = actionInputs(s, top.m, top.f);
    return weights.reduce((z, w, i) => z + w * (a[i] - b[i]), 0);
  }
  // Fitted on V43 self-play. Only the displayed outcome distribution is
  // adjusted. Search continues to use the original V7 leaf evaluator.
  function calibrate(prob, s, delta = 0) {
    const context = forecastContext(s);
    const base = [0.9357541, 0.0887678, 0.3588751, -0.1133074, -0.7989637, -0.4711259];
    const gain = [
      -0.066053, 0.0380192, 0.0376611, -0.0511685, 0.0526149, 0.0681014, -0.0688119, -0.020599,
      -0.0297304, 0.035657, -0.0247228, 0.0051289, -0.0298098, 0.3437509, 0.0106153, 0.0625955,
      -0.0910851, 0.0956811, 0.1293618, 0.0712063, -0.0256759, 0.0136086, 0.1117293, 0.016983,
      0.0335166, 0.0899567, 0.0092718, -0.0295553, 0.0222348, 0.0898144,
    ];
    const spread = [
      0.0663097, -0.0068886, -0.0362447, 0.0397324, -0.031927, 0.0145577, -0.0600925, -0.0540766,
      -0.0100296, 0.0306511, -0.0154722, 0.0144572, 0.0155714,
    ];
    const features = [0, 1, 3, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25];
    const tilt = gain.reduce((v, w, j) => v + w * context[j], delta);
    const width = spread.reduce((v, w, j) => v + w * context[features[j]], 0);
    const weights = prob.map((p, i) =>
      Math.exp(
        0.2740518 * Math.log(Math.max(1e-9, p)) +
          base[i] +
          levels[i] * tilt +
          (Math.abs(levels[i]) - 2) * width,
      ),
    );
    const sum = weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 6; i++) prob[i] = weights[i] / sum;
  }
  function estimate(s, trace, move = null, raw = false, scores = null) {
    const returning = s.phase === 0 && move?.[0] === 11;
    if (s.phase !== 1 && !returning) return null;
    // Choose the estimator before the action. Crossing the boundary while
    // playing a move never changes the sample size for one branch alone.
    const late = useRollouts(s),
      n = returning ? 32 : reviewCount(s);
    const x = observation(s, trace);
    const before = !move && !raw && s.phase === 1;
    let basis,
      delta = 0;
    if (
      before ||
      (move && s.phase && !raw && !late && !s.out.length && move[2].length < s.hand.length)
    ) {
      const legal = simulationAt(s, trace, sampleDeals(s, trace)()).options();
      if (before) {
        const finish = !s.out.length && legal.find((m) => m[2].length === s.hand.length);
        if (finish) {
          move = finish;
          basis = 'finish';
        } else if (legal.length === 1) {
          move = legal[0];
          basis = 'forced';
        } else {
          const rows = evaluate(s, trace, legal);
          move = rows.reduce((a, b) => (b.q > a.q ? b : a)).m;
          basis = 'policy';
        }
      } else {
        const rows = evaluate(s, trace, legal);
        delta = actionTilt(s, trace, move, rows);
      }
    }
    // Use the same V43 continuations for the table and its grade, including
    // when the five-card finish trigger fires before the usual endgame cutoff.
    if (late && !scores && move) scores = reviewScores(s, trace, move);
    const draw = late && scores ? null : forecastDeals(s, trace, n, late ? reviewSalt : 0);
    const prob = [0, 0, 0, 0, 0, 0];
    let order = s.out;
    for (let i = 0; i < n; i++) {
      if (late && scores) {
        prob[levels.indexOf(scores[i])] += 1 / n;
        continue;
      }
      const hands = draw();
      let obs = x,
        actor = s.cur;
      if (returning) {
        const start = afterReturn(s, hands, move[2][0]);
        actor = start.cur;
        obs = observation(start, []);
      } else if (late) {
        const score = playToEnd(s, trace, hands, move);
        prob[levels.indexOf(score)] += 1 / n;
        continue;
      } else if (move) {
        const g = simulationAt(s, trace, hands);
        g.act(move);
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
    // Never adjust actual rollout results or a position with a known winning team.
    if (!raw && !late && !order.length && (!move || move[2].length !== s.hand.length))
      calibrate(prob, s, delta);
    const ev = prob.reduce((v, p, k) => v + p * levels[k], 0);
    return {
      ev,
      win: prob[3] + prob[4] + prob[5],
      sweep: prob[5],
      prob,
      n,
      late,
      ...(basis ? { basis, baseline: move } : {}),
    };
  }
  // Construct an actual example cover. Use the rules engine to pick physical cards for each lead.
  function groupHand(cards, level) {
    if (!cards.length) return [];
    const start = new Uint8Array(54);
    cards.forEach((c) => start[c]++);
    const blank = new Uint8Array(54);
    const snapshot = { cur: 0, level, owner: 0, passes: 0, out: [] };
    const seen = new Map(),
      path = [];
    let best = null,
      budget = 750;
    // Among short plans prefer fewer loose singles, then preserve bombs.
    // Explore ties within the same bounded budget instead of stopping at
    // the network's first estimate of the number of groups.
    const quality = (a) => a.reduce((v, m) => v + (m[0] === 1 ? 32 : m[0] >= 8 ? -1 : 0), 0);
    const category = (c) => (c === level * 4 + 1 ? 15 : rk(c));
    const weight = (m) => m[2].length + (m[0] >= 8 ? 1.5 : 0);
    function visit(hand, left) {
      if (!left) {
        if (
          !best ||
          path.length < best.length ||
          (path.length === best.length && quality(path) < quality(best))
        )
          best = path.slice();
        return;
      }
      if (budget <= 0 || (best && path.length + 1 > best.length)) return;
      const key = String.fromCharCode(...hand);
      const cost = path.length * 1024 + quality(path);
      if ((seen.get(key) ?? Infinity) <= cost) return;
      seen.set(key, cost);
      budget--;
      const moves = simulationAt(snapshot, [], [hand, blank, blank, blank]).options();
      const ways = new Uint16Array(16);
      let longest = 1;
      for (const m of moves) {
        longest = Math.max(longest, m[2].length);
        for (const rank of new Set(m[2].map(category))) ways[rank]++;
      }
      if (best && path.length + Math.ceil(left / longest) > best.length) return;
      let pivot = -1;
      for (let k = 0; k < ways.length; k++)
        if (ways[k] && (pivot === -1 || ways[k] < ways[pivot])) pivot = k;
      const choices = moves
        .filter((m) => m[2].some((c) => category(c) === pivot))
        .sort((a, b) => weight(b) - weight(a));
      for (const m of choices) {
        const next = hand.slice();
        for (const c of m[2]) next[c]--;
        path.push(m);
        visit(next, left - m[2].length);
        path.pop();
        if (budget <= 0) return;
      }
    }
    visit(start, cards.length);
    return (best || []).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  }
  return {
    Table,
    expectedProgress,
    comparePlay,
    checkPlay,
    previewAction,
    reviewAction,
    compareScores,
    reviewCount,
    useRollouts,
    search,
    belief,
    rel,
    same,
    rk,
    observation,
    evaluate,
    estimate,
    cancelledPayers,
    sampleDeals,
    forecastDeals,
    forecast,
    groupHand,
  };
}
const GD = createGD(packs);
