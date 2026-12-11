(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function createInitialBoard() {
    const points = new Array(25).fill(0);
    // White (+): moves 24 -> 1 (home 1..6)
    points[24] = 2;
    points[13] = 5;
    points[8] = 3;
    points[6] = 5;
    // Black (-): moves 1 -> 24 (home 19..24)
    points[1] = -2;
    points[12] = -5;
    points[17] = -3;
    points[19] = -5;
    return {
      points,
      bar: { w: 0, b: 0 },
      borneOff: { w: 0, b: 0 }
    };
  }

  function cloneSnap(s) {
    return {
      points: s.points.slice(),
      bar: { w: s.bar.w, b: s.bar.b },
      borneOff: { w: s.borneOff.w, b: s.borneOff.b }
    };
  }

  function canBearOff(snap, color) {
    if (snap.bar[color] > 0) return false;
    if (color === 'w') {
      for (let p = 7; p <= 24; p++) {
        if (snap.points[p] > 0) return false;
      }
      return true;
    }
    for (let p = 1; p <= 18; p++) {
      if (snap.points[p] < 0) return false;
    }
    return true;
  }

  function hasFurtherHomeChecker(snap, color, point) {
    if (color === 'w') {
      for (let q = point + 1; q <= 6; q++) {
        if (snap.points[q] > 0) return true;
      }
      return false;
    }
    for (let q = 19; q < point; q++) {
      if (snap.points[q] < 0) return true;
    }
    return false;
  }

  function getSingleDieMoves(snap, color, die) {
    const sign = color === 'w' ? 1 : -1;
    const dir = color === 'w' ? -1 : 1;
    const pts = snap.points;
    const moves = [];

    if (snap.bar[color] > 0) {
      const entry = color === 'w' ? 25 - die : die;
      if (pts[entry] * sign >= -1) {
        moves.push({ from: 'bar', to: entry, die, hit: pts[entry] * sign === -1 });
      }
      return moves;
    }

    const bearAllowed = canBearOff(snap, color);
    for (let p = 1; p <= 24; p++) {
      if (pts[p] * sign <= 0) continue;
      const target = p + dir * die;
      if (target >= 1 && target <= 24) {
        if (pts[target] * sign >= -1) {
          moves.push({ from: p, to: target, die, hit: pts[target] * sign === -1 });
        }
      } else if (bearAllowed) {
        const dist = color === 'w' ? p : 25 - p;
        if (dist === die || (dist < die && !hasFurtherHomeChecker(snap, color, p))) {
          moves.push({ from: p, to: 'off', die, hit: false });
        }
      }
    }
    return moves;
  }

  function applyStepToSnap(snap, color, move) {
    const next = cloneSnap(snap);
    const sign = color === 'w' ? 1 : -1;
    const opp = color === 'w' ? 'b' : 'w';

    if (move.from === 'bar') {
      next.bar[color] -= 1;
    } else {
      next.points[move.from] -= sign;
    }

    if (move.to === 'off') {
      next.borneOff[color] += 1;
    } else {
      if (next.points[move.to] * sign === -1) {
        next.points[move.to] = 0;
        next.bar[opp] += 1;
      }
      next.points[move.to] += sign;
    }
    return next;
  }

  /**
   * Computes legal first-step moves respecting official Tavla rule:
   * must maximize number of dice used (and play higher die if only 1 of 2 distinct dice can be used).
   */
  function getLegalFirstMoves(snap, color, remainingDice) {
    if (!remainingDice || remainingDice.length === 0) return [];
    const uniqueDice = [...new Set(remainingDice)];
    const evaluated = [];

    function maxDiceUsage(curSnap, diceLeft, depth) {
      if (diceLeft.length === 0 || curSnap.borneOff[color] >= 15) return depth;
      const uniq = [...new Set(diceLeft)];
      let best = depth;
      for (const d of uniq) {
        const stepMoves = getSingleDieMoves(curSnap, color, d);
        if (stepMoves.length === 0) continue;
        const idx = diceLeft.indexOf(d);
        const rem = diceLeft.slice(0, idx).concat(diceLeft.slice(idx + 1));
        for (const m of stepMoves) {
          const nxt = applyStepToSnap(curSnap, color, m);
          const got = maxDiceUsage(nxt, rem, depth + 1);
          if (got > best) best = got;
          if (best === depth + diceLeft.length) return best;
        }
      }
      return best;
    }

    let globalMax = 0;
    for (const d of uniqueDice) {
      const mvs = getSingleDieMoves(snap, color, d);
      const idx = remainingDice.indexOf(d);
      const rem = remainingDice.slice(0, idx).concat(remainingDice.slice(idx + 1));
      for (const m of mvs) {
        const nxt = applyStepToSnap(snap, color, m);
        const totalUsed = maxDiceUsage(nxt, rem, 1);
        if (totalUsed > globalMax) globalMax = totalUsed;
        evaluated.push({ move: m, maxUsed: totalUsed });
      }
    }

    if (globalMax === 0) return [];
    let filtered = evaluated.filter((e) => e.maxUsed === globalMax).map((e) => e.move);

    if (globalMax === 1 && uniqueDice.length === 2) {
      const maxDie = Math.max(uniqueDice[0], uniqueDice[1]);
      const highMoves = filtered.filter((m) => m.die === maxDie);
      if (highMoves.length > 0) filtered = highMoves;
    }
    return filtered;
  }

  function scoreBoardForColor(snap, color) {
    const sign = color === 'w' ? 1 : -1;
    const opp = color === 'w' ? 'b' : 'w';
    let score = snap.borneOff[color] * 55 - snap.borneOff[opp] * 55;
    score += snap.bar[opp] * 48 - snap.bar[color] * 52;

    let pip = 0;
    for (let p = 1; p <= 24; p++) {
      const c = snap.points[p] * sign;
      if (c > 0) {
        const dist = color === 'w' ? p : 25 - p;
        pip -= dist * c * 1.4;
        const inHome = color === 'w' ? p <= 6 : p >= 19;
        if (c >= 2) {
          score += inHome ? 22 : 12; // Safe door (kapı)
        } else if (c === 1) {
          score -= inHome ? 14 : 9; // Exposed blot (kırılma riski)
        }
      }
    }
    return score + pip;
  }

  function getAutoGatePlans(snap, color, remainingDice) {
    if (!remainingDice || remainingDice.length === 0) return [];
    const sign = color === 'w' ? 1 : -1;
    const plansByTarget = new Map();
    const firstMoves = getLegalFirstMoves(snap, color, remainingDice);

    for (const m1 of firstMoves) {
      if (m1.to === 'off') continue;
      const curCount = snap.points[m1.to] * sign;
      const from1Count = m1.from === 'bar' ? snap.bar[color] : (snap.points[m1.from] * sign);

      // 1-step gate: moving a checker onto our own blot (count === 1) to make a safe kapı
      if (curCount === 1) {
        const nextSnap = applyStepToSnap(snap, color, m1);
        const breaksGate = m1.from !== 'bar' && from1Count === 2;
        const cand = {
          to: m1.to,
          steps: [m1],
          breaksGate,
          resultSnap: nextSnap,
          score: scoreBoardForColor(nextSnap, color)
        };
        const prev = plansByTarget.get(m1.to);
        if (!prev || cand.score > prev.score) plansByTarget.set(m1.to, cand);
      }

      // 2-step gate: placing 2 checkers on an empty point (or hit opponent blot) using two dice
      if (curCount <= 0 && remainingDice.length >= 2) {
        const idx1 = remainingDice.indexOf(m1.die);
        const rem1 = remainingDice.slice(0, idx1).concat(remainingDice.slice(idx1 + 1));
        const snap1 = applyStepToSnap(snap, color, m1);
        const secondMoves = getLegalFirstMoves(snap1, color, rem1);
        for (const m2 of secondMoves) {
          if (m2.to !== m1.to) continue;
          const from2CountBefore = m2.from === 'bar' ? snap1.bar[color] : (snap1.points[m2.from] * sign);
          const breaksGate = (m1.from !== 'bar' && from1Count === 2 && m2.from !== m1.from)
            || (m2.from !== 'bar' && from2CountBefore === 2 && m2.from !== m1.from);
          const snap2 = applyStepToSnap(snap1, color, m2);
          const cand = {
            to: m1.to,
            steps: [m1, m2],
            breaksGate,
            resultSnap: snap2,
            score: scoreBoardForColor(snap2, color)
          };
          const prev = plansByTarget.get(m1.to);
          if (!prev || cand.score > prev.score) plansByTarget.set(m1.to, cand);
        }
      }
    }

    return Array.from(plansByTarget.values()).sort((a, b) => b.score - a.score);
  }

  function createMatch(players, options = {}) {
    const targetScore = Number(options.targetScore) || 3;
    const state = {
      gameId: 'tavla',
      options: { targetScore },
      players: players.slice(0, 2).map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        color: i === 0 ? 'w' : 'b',
        score: 0
      })),
      round: 0,
      turnIndex: 0,
      phase: 'roll', // 'roll' | 'move' | 'round_over' | 'match_over'
      board: null,
      dice: [],
      remainingDice: [],
      lastRolledDice: [],
      turnUndoStack: [],
      dealSeq: 0,
      playSeq: 0,
      lastMove: null,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function startRound(state) {
    const someoneWonMatch = state.players.some((p) => p.score >= state.options.targetScore);
    if (someoneWonMatch) {
      state.round = 0;
      state.players.forEach((p) => { p.score = 0; });
    }
    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    state.board = createInitialBoard();
    state.dice = [];
    state.remainingDice = [];
    state.lastRolledDice = [];
    state.turnUndoStack = [];
    state.lastMove = null;
    state.phase = 'roll';
    state.turnIndex = (state.round - 1) % 2;
    state.winnerInfo = null;
    const cur = state.players[state.turnIndex];
    state.lastActionText = `${state.round}. Tavla Eli başladı! Sıra ${cur.name}'de (${cur.color === 'w' ? 'Beyaz' : 'Siyah'}) — zar at.`;
  }

  function finishTavlaRound(state, winnerIdx) {
    const winner = state.players[winnerIdx];
    const loser = state.players[1 - winnerIdx];
    const isMars = state.board.borneOff[loser.color] === 0;
    const pts = isMars ? 2 : 1;
    winner.score += pts;

    const matchOver = winner.score >= state.options.targetScore;
    state.phase = matchOver ? 'match_over' : 'round_over';
    state.winnerInfo = {
      winnerId: winner.id,
      title: isMars ? `🔥 MARS! ${winner.name} +2 Puan Aldı!` : `🎲 ${winner.name} Eli Kazandı (+1 Puan)`,
      detail: matchOver ? `${winner.name} ${state.options.targetScore} puana ulaşıp Tavla maçını kazandı!` : `${isMars ? 'Rakip tek pul bile toplayamadı (Mars).' : 'Tüm pullar başarıyla toplandı.'}`,
      breakdown: state.players.map((p, idx) => ({
        name: `${p.name} (${p.color === 'w' ? 'Beyaz' : 'Siyah'})`,
        status: idx === winnerIdx ? (isMars ? 'Mars Kazandı' : 'Kazandı') : `${state.board.borneOff[p.color]}/15 topladı`,
        roundPts: idx === winnerIdx ? pts : 0,
        totalPts: p.score
      }))
    };
    state.lastActionText = state.winnerInfo.title;
  }

  function finalizeHumanOrBotPostMove(state, pIdx, player, prefixText, blockedDieHint) {
    if (state.board.borneOff[player.color] >= 15) {
      finishTavlaRound(state, pIdx);
      return { ok: true, event: 'win' };
    }

    const nextLegal = state.remainingDice.length > 0
      ? getLegalFirstMoves(state.board, player.color, state.remainingDice)
      : [];

    if (nextLegal.length === 0) {
      const blockedOut = state.remainingDice.length > 0;
      if (player.isBot) {
        state.remainingDice = [];
        state.dice = [];
        state.turnUndoStack = [];
        state.turnIndex = 1 - state.turnIndex;
        state.phase = 'roll';
        const nxt = state.players[state.turnIndex];
        state.lastActionText = blockedOut
          ? `${player.name} oynadı; kalan zar (${blockedDieHint}) için hamle kalmadı. Sıra ${nxt.name}'de.`
          : `${player.name} hamlesini tamamladı. Sıra ${nxt.name}'de — zar at.`;
      } else {
        state.phase = 'confirm';
        state.lastActionText = blockedOut
          ? `${prefixText} Kalan zar (${state.remainingDice.join(', ')}) oynanamıyor — Onayla veya Geri Al.`
          : `${prefixText} Tüm zarlar oynandı — Onayla veya Geri Al.`;
      }
    } else {
      state.phase = 'move';
      state.lastActionText = `${prefixText} (Kalan zar: ${state.remainingDice.join(', ')})`;
    }
    return { ok: true, event: 'tile' };
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over' && state.phase !== 'match_over') {
        return { ok: false, error: 'El henüz bitmedi.' };
      }
      startRound(state);
      return { ok: true, event: 'deal' };
    }

    if (state.phase === 'round_over' || state.phase === 'match_over') {
      return { ok: false, error: 'El bitti.' };
    }

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false, error: 'Sıra sende değil!' };
    const player = state.players[pIdx];

    if (action.type === 'ROLL') {
      if (state.phase !== 'roll') return { ok: false, error: 'Önce elindeki zarları oynamalısın.' };
      const [d1, d2] = Cards.rollBalancedDice(player, (a, b) => {
        const td = a === b ? [a, a, a, a] : [a, b];
        const moves = getLegalFirstMoves(state.board, player.color, td);
        if (moves.length === 0) return -120;
        const plans = getAutoGatePlans(state.board, player.color, td);
        const topPlan = plans.reduce((mx, p) => (p.score > mx ? p.score : mx), -999);
        const topStep = moves.reduce((mx, m) => {
          const s = scoreBoardForColor(applyStepToSnap(state.board, player.color, m), player.color) + (m.hit ? 8 : 0);
          return s > mx ? s : mx;
        }, -999);
        return Math.max(topPlan, topStep) + (a === b ? 6 : 0);
      });
      state.dice = [d1, d2];
      state.lastRolledDice = [d1, d2];
      state.remainingDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
      state.turnUndoStack = [];
      state.playSeq += 1;

      const legal = getLegalFirstMoves(state.board, player.color, state.remainingDice);
      if (legal.length === 0) {
        state.remainingDice = [];
        state.dice = [];
        state.turnIndex = 1 - state.turnIndex;
        state.phase = 'roll';
        const nxt = state.players[state.turnIndex];
        state.lastActionText = `${player.name} ${d1}-${d2} attı ama kapılar kapalı (hamle yok)! Sıra ${nxt.name}'de.`;
        return { ok: true, event: 'tile' };
      }

      if (action.autoGate && !player.isBot) {
        const gatePlans = getAutoGatePlans(state.board, player.color, state.remainingDice);
        const baseScore = scoreBoardForColor(state.board, player.color);
        const preferred = gatePlans.find((g) => !g.breaksGate) || gatePlans[0];
        if (preferred && (preferred.score >= baseScore - 15 || gatePlans.some((g) => !g.breaksGate))) {
          state.turnUndoStack.push({
            board: cloneSnap(state.board),
            remainingDice: state.remainingDice.slice(),
            lastMove: state.lastMove
          });
          let hitMade = false;
          for (const st of preferred.steps) {
            state.board = applyStepToSnap(state.board, player.color, st);
            const di = state.remainingDice.indexOf(st.die);
            if (di !== -1) state.remainingDice.splice(di, 1);
            if (st.hit) hitMade = true;
            state.lastMove = { from: st.from, to: st.to, color: player.color, hit: st.hit };
          }
          const rollLabel = `${player.name} ${d1}-${d2}${d1 === d2 ? ' (ÇİFT!)' : ''} attı · 🏰 Otomatik ${preferred.to} kapısı alındı${hitMade ? ' (pul kırıldı!)' : ''}!`;
          return finalizeHumanOrBotPostMove(state, pIdx, player, rollLabel, preferred.steps[0].die);
        }
      }

      state.phase = 'move';
      state.lastActionText = `${player.name} ${d1}-${d2}${d1 === d2 ? ' (ÇİFT!)' : ''} attı.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'MAKE_GATE') {
      if (state.phase !== 'move') return { ok: false, error: 'Önce zar atmalısın!' };
      const toPt = Number(action.to);
      const plans = getAutoGatePlans(state.board, player.color, state.remainingDice);
      const plan = plans.find((p) => p.to === toPt);
      if (!plan) return { ok: false, error: 'Bu hanede mevcut zarlarla kapı alınamıyor.' };

      state.turnUndoStack.push({
        board: cloneSnap(state.board),
        remainingDice: state.remainingDice.slice(),
        lastMove: state.lastMove
      });
      let hitMade = false;
      for (const st of plan.steps) {
        state.board = applyStepToSnap(state.board, player.color, st);
        const dIdx = state.remainingDice.indexOf(st.die);
        if (dIdx !== -1) state.remainingDice.splice(dIdx, 1);
        if (st.hit) hitMade = true;
        state.lastMove = { from: st.from, to: st.to, color: player.color, hit: st.hit };
      }
      state.playSeq += 1;
      const text = `🏰 ${player.name} ${plan.to} kapısını aldı${hitMade ? ' (pul kırıldı!)' : ''}!`;
      return finalizeHumanOrBotPostMove(state, pIdx, player, text, plan.steps[0].die);
    }

    if (action.type === 'MOVE') {
      if (state.phase !== 'move') return { ok: false, error: 'Önce zar atmalısın!' };
      const legal = getLegalFirstMoves(state.board, player.color, state.remainingDice);
      const fromVal = action.from === 'bar' ? 'bar' : Number(action.from);
      const toVal = action.to === 'off' ? 'off' : Number(action.to);
      const dieHint = action.die ? Number(action.die) : null;

      const chosen = legal.find((m) =>
        m.from === fromVal && m.to === toVal && (!dieHint || m.die === dieHint)
      );
      if (!chosen) return { ok: false, error: 'Bu hamle mevcut zarlarla oynanamaz.' };

      state.turnUndoStack.push({
        board: cloneSnap(state.board),
        remainingDice: state.remainingDice.slice(),
        lastMove: state.lastMove
      });
      state.board = applyStepToSnap(state.board, player.color, chosen);
      const dIdx = state.remainingDice.indexOf(chosen.die);
      if (dIdx !== -1) state.remainingDice.splice(dIdx, 1);
      state.playSeq += 1;
      state.lastMove = { from: chosen.from, to: chosen.to, color: player.color, hit: chosen.hit };

      const text = chosen.hit ? `${player.name} pul kırdı!` : `${player.name} oynadı.`;
      return finalizeHumanOrBotPostMove(state, pIdx, player, text, chosen.die);
    }

    if (action.type === 'UNDO') {
      if (state.phase !== 'move' && state.phase !== 'confirm') {
        return { ok: false, error: 'Geri alınacak hamle yok.' };
      }
      if (!state.turnUndoStack || state.turnUndoStack.length === 0) {
        return { ok: false, error: 'Bu turda geri alınacak hamle kalmadı.' };
      }
      const snap = state.turnUndoStack.pop();
      state.board = cloneSnap(snap.board);
      state.remainingDice = snap.remainingDice.slice();
      state.lastMove = snap.lastMove;
      state.phase = 'move';
      state.playSeq += 1;
      state.lastActionText = `↩️ ${player.name} hamlesini geri aldı. (Kalan zar: ${state.remainingDice.join(', ')})`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'COMMIT_TURN') {
      if (state.phase !== 'confirm') return { ok: false, error: 'Henüz tur tamamlanmadı.' };
      state.remainingDice = [];
      state.dice = [];
      state.turnUndoStack = [];
      state.turnIndex = 1 - state.turnIndex;
      state.phase = 'roll';
      state.playSeq += 1;
      const nxt = state.players[state.turnIndex];
      state.lastActionText = `${player.name} elini onayladı. Sıra ${nxt.name}'de — zar at.`;
      return { ok: true, event: 'tile' };
    }

    return { ok: false, error: 'Bilinmeyen Tavla komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase === 'round_over' || state.phase === 'match_over') return { ok: false };
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];

    if (state.phase === 'confirm') {
      return handleAction(state, botId, { type: 'COMMIT_TURN' });
    }
    if (state.phase === 'roll') {
      return handleAction(state, botId, { type: 'ROLL' });
    }

    const legal = getLegalFirstMoves(state.board, bot.color, state.remainingDice);
    if (legal.length === 0) return { ok: false };

    let bestMove = legal[0];
    let bestScore = -Infinity;
    for (const m of legal) {
      const nxt = applyStepToSnap(state.board, bot.color, m);
      let s = scoreBoardForColor(nxt, bot.color);
      // Slight greedy preference on the best subsequent lookahead move
      const remIdx = state.remainingDice.indexOf(m.die);
      const rem = state.remainingDice.slice(0, remIdx).concat(state.remainingDice.slice(remIdx + 1));
      if (rem.length > 0) {
        const nextMoves = getLegalFirstMoves(nxt, bot.color, rem);
        if (nextMoves.length > 0) {
          let bestNext = -Infinity;
          for (const m2 of nextMoves) {
            const s2 = scoreBoardForColor(applyStepToSnap(nxt, bot.color, m2), bot.color);
            if (s2 > bestNext) bestNext = s2;
          }
          s = bestNext;
        }
      }
      if (s > bestScore) {
        bestScore = s;
        bestMove = m;
      }
    }

    return handleAction(state, botId, {
      type: 'MOVE',
      from: bestMove.from,
      to: bestMove.to,
      die: bestMove.die
    });
  }

  function getView(state, viewerId) {
    const me = state.players.find((p) => p.id === viewerId);
    const cur = state.players[state.turnIndex];
    const legalMoves = (state.phase === 'move' && cur?.id === viewerId)
      ? getLegalFirstMoves(state.board, cur.color, state.remainingDice)
      : [];
    const gateTargets = (state.phase === 'move' && cur?.id === viewerId)
      ? getAutoGatePlans(state.board, cur.color, state.remainingDice).map((g) => ({
          to: g.to,
          dice: g.steps.map((s) => s.die),
          stepCount: g.steps.length
        }))
      : [];
    const canUndo = !!(cur?.id === viewerId && (state.phase === 'move' || state.phase === 'confirm') && state.turnUndoStack?.length > 0);
    const canCommit = !!(cur?.id === viewerId && state.phase === 'confirm');

    return {
      gameId: 'tavla',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnPlayerId: cur?.id,
      myColor: me?.color || 'w',
      board: state.board,
      dice: state.dice,
      remainingDice: state.remainingDice,
      lastRolledDice: state.lastRolledDice,
      legalMoves,
      gateTargets,
      canUndo,
      canCommit,
      lastMove: state.lastMove,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        color: p.color,
        score: p.score,
        barCount: state.board.bar[p.color],
        borneOff: state.board.borneOff[p.color]
      }))
    };
  }

  const Engine = {
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    getLegalFirstMoves,
    getAutoGatePlans
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.tavla = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
