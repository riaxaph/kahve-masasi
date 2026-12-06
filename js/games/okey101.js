(function (root) {
  const COLORS = ['red', 'black', 'blue', 'yellow'];
  const COLOR_NAMES_TR = { red: 'Kırmızı', black: 'Siyah', blue: 'Mavi', yellow: 'Sarı', fake: 'Sahte Okey' };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function createOkeyDeck() {
    const tiles = [];
    for (let copy = 0; copy < 2; copy++) {
      for (const color of COLORS) {
        for (let num = 1; num <= 13; num++) {
          tiles.push({ id: `101-${copy}-${color}-${num}`, color, number: num, isFake: false });
        }
      }
    }
    tiles.push({ id: '101-fake-0', color: 'fake', number: 0, isFake: true });
    tiles.push({ id: '101-fake-1', color: 'fake', number: 0, isFake: true });
    return tiles;
  }

  function getOkeySpec(gosterge) {
    return { color: gosterge.color, number: gosterge.number === 13 ? 1 : gosterge.number + 1 };
  }

  function isOkeyTile(tile, okeySpec) {
    return !!(tile && !tile.isFake && tile.color === okeySpec.color && tile.number === okeySpec.number);
  }

  function effectiveTile(tile, okeySpec) {
    if (isOkeyTile(tile, okeySpec)) return { wild: true, color: okeySpec.color, number: okeySpec.number };
    if (tile.isFake) return { wild: false, color: okeySpec.color, number: okeySpec.number };
    return { wild: false, color: tile.color, number: tile.number };
  }

  /**
   * Validates a single candidate meld group in 'series' (run or set) or 'pairs' mode.
   * Returns { valid, kind: 'run'|'set'|'pair', points, slots, ... }
   */
  function validateMeldGroup(tiles, okeySpec, mode = 'series') {
    if (!Array.isArray(tiles)) return { valid: false };

    if (mode === 'pairs') {
      if (tiles.length !== 2) return { valid: false };
      const [a, b] = tiles;
      const ea = effectiveTile(a, okeySpec);
      const eb = effectiveTile(b, okeySpec);
      if (ea.wild && eb.wild) {
        return { valid: true, kind: 'pair', points: okeySpec.number * 2, slots: [a, b], meta: { color: okeySpec.color, number: okeySpec.number } };
      }
      if (ea.wild || eb.wild) {
        const ref = ea.wild ? eb : ea;
        return { valid: true, kind: 'pair', points: ref.number * 2, slots: [a, b], meta: { color: ref.color, number: ref.number } };
      }
      if (ea.color === eb.color && ea.number === eb.number) {
        return { valid: true, kind: 'pair', points: ea.number * 2, slots: [a, b], meta: { color: ea.color, number: ea.number } };
      }
      return { valid: false };
    }

    // Series mode: Run (>=3 consecutive same-color in 1..13) or Set (3-4 distinct colors same number)
    if (tiles.length < 3 || tiles.length > 13) return { valid: false };

    const wilds = [];
    const normals = [];
    for (const t of tiles) {
      const eff = effectiveTile(t, okeySpec);
      if (eff.wild) wilds.push(t);
      else normals.push({ tile: t, color: eff.color, number: eff.number });
    }

    if (normals.length === 0) return { valid: false };

    // Try SET (Per): all normals share same number, distinct colors, total size <= 4
    if (tiles.length <= 4) {
      const targetNum = normals[0].number;
      const sameNum = normals.every((n) => n.number === targetNum);
      const colorSet = new Set(normals.map((n) => n.color));
      if (sameNum && colorSet.size === normals.length) {
        const missingColors = COLORS.filter((c) => !colorSet.has(c));
        const ordered = normals.map((n) => ({ tile: n.tile, color: n.color, number: targetNum, isWild: false }));
        wilds.forEach((w, idx) => {
          ordered.push({ tile: w, color: missingColors[idx] || 'wild', number: targetNum, isWild: true });
        });
        return {
          valid: true,
          kind: 'set',
          points: targetNum * tiles.length,
          slots: ordered.map((s) => s.tile),
          meta: { number: targetNum, colors: ordered.map((s) => s.color), wildSlots: ordered.filter((s) => s.isWild).map((s) => s.color) }
        };
      }
    }

    // Try RUN (Seri): all normals share same color, unique numbers, consecutive with optional wild gaps in [1..13]
    const runColor = normals[0].color;
    if (normals.every((n) => n.color === runColor)) {
      const sorted = normals.slice().sort((a, b) => a.number - b.number);
      let hasDup = false;
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].number === sorted[i - 1].number) { hasDup = true; break; }
      }
      if (!hasDup) {
        const minN = sorted[0].number;
        const maxN = sorted[sorted.length - 1].number;
        const span = maxN - minN + 1;
        const gapsNeeded = span - sorted.length;
        if (gapsNeeded <= wilds.length) {
          const extraWilds = wilds.length - gapsNeeded;
          // Prefer pushing extra wilds to high end (more points) while staying <= 13
          let startN = minN;
          let endN = maxN;
          for (let e = 0; e < extraWilds; e++) {
            if (endN < 13) endN++;
            else if (startN > 1) startN--;
            else return { valid: false };
          }
          if (startN >= 1 && endN <= 13 && (endN - startN + 1) === tiles.length) {
            const byNum = new Map(sorted.map((s) => [s.number, s.tile]));
            const wPool = wilds.slice();
            const slots = [];
            let pts = 0;
            const slotMeta = [];
            for (let n = startN; n <= endN; n++) {
              pts += n;
              if (byNum.has(n)) {
                slots.push(byNum.get(n));
                slotMeta.push({ number: n, isWild: false, tileId: byNum.get(n).id });
              } else {
                const wTile = wPool.pop();
                slots.push(wTile);
                slotMeta.push({ number: n, isWild: true, tileId: wTile.id });
              }
            }
            return {
              valid: true,
              kind: 'run',
              points: pts,
              slots,
              meta: { color: runColor, start: startN, end: endN, slotMeta }
            };
          }
        }
      }
    }

    return { valid: false };
  }

  /**
   * Checks whether a single tile can be added to an already opened table meld (İşleme).
   */
  function tryAddTileToMeld(meld, tile, okeySpec) {
    if (!meld || !tile || meld.kind === 'pair') return null;
    const eff = effectiveTile(tile, okeySpec);

    if (meld.kind === 'set') {
      if (meld.tiles.length >= 4) return null;
      if (eff.wild) {
        return {
          tiles: [...meld.tiles, tile],
          meta: { ...meld.meta, colors: [...meld.meta.colors, COLORS.find((c) => !meld.meta.colors.includes(c)) || 'wild'] }
        };
      }
      if (eff.number !== meld.meta.number) return null;
      if (meld.meta.colors.includes(eff.color)) return null;
      return {
        tiles: [...meld.tiles, tile],
        meta: { ...meld.meta, colors: [...meld.meta.colors, eff.color] }
      };
    }

    if (meld.kind === 'run') {
      if (meld.tiles.length >= 13) return null;
      if (eff.wild) {
        if (meld.meta.end < 13) {
          return {
            tiles: [...meld.tiles, tile],
            meta: {
              ...meld.meta,
              end: meld.meta.end + 1,
              slotMeta: [...meld.meta.slotMeta, { number: meld.meta.end + 1, isWild: true, tileId: tile.id }]
            }
          };
        }
        if (meld.meta.start > 1) {
          return {
            tiles: [tile, ...meld.tiles],
            meta: {
              ...meld.meta,
              start: meld.meta.start - 1,
              slotMeta: [{ number: meld.meta.start - 1, isWild: true, tileId: tile.id }, ...meld.meta.slotMeta]
            }
          };
        }
        return null;
      }

      if (eff.color !== meld.meta.color) return null;
      if (eff.number === meld.meta.end + 1) {
        return {
          tiles: [...meld.tiles, tile],
          meta: {
            ...meld.meta,
            end: eff.number,
            slotMeta: [...meld.meta.slotMeta, { number: eff.number, isWild: false, tileId: tile.id }]
          }
        };
      }
      if (eff.number === meld.meta.start - 1) {
        return {
          tiles: [tile, ...meld.tiles],
          meta: {
            ...meld.meta,
            start: eff.number,
            slotMeta: [{ number: eff.number, isWild: false, tileId: tile.id }, ...meld.meta.slotMeta]
          }
        };
      }
    }
    return null;
  }

  /**
   * Finds disjoint high-scoring series melds (leaving at least `reserveCount` tiles for discard)
   * AND counts available pairs.
   */
  function findBestOpenPlan(hand, okeySpec, reserveCount = 1) {
    if (!hand || hand.length <= reserveCount) {
      return { groups: [], totalPoints: 0, pairGroups: [], pairCount: 0 };
    }

    const wilds = [];
    const normals = [];
    for (const t of hand) {
      const eff = effectiveTile(t, okeySpec);
      if (eff.wild) wilds.push(t);
      else normals.push({ tile: t, color: eff.color, number: eff.number });
    }

    // Generate candidate series melds from hand
    const candidates = [];
    const byColor = new Map(COLORS.map((c) => [c, []]));
    const byNum = new Map();
    for (const n of normals) {
      byColor.get(n.color).push(n);
      if (!byNum.has(n.number)) byNum.set(n.number, []);
      byNum.get(n.number).push(n);
    }

    // Runs per color
    for (const color of COLORS) {
      const numBuckets = new Map();
      for (const n of byColor.get(color)) {
        if (!numBuckets.has(n.number)) numBuckets.set(n.number, n.tile);
      }
      for (let start = 1; start <= 13; start++) {
        for (let len = 3; len <= 13 && start + len - 1 <= 13; len++) {
          const usedTiles = [];
          let missing = 0;
          let pts = 0;
          for (let k = 0; k < len; k++) {
            const num = start + k;
            pts += num;
            if (numBuckets.has(num)) usedTiles.push(numBuckets.get(num));
            else missing++;
          }
          if (missing <= wilds.length && usedTiles.length >= 2) {
            const groupTiles = [...usedTiles, ...wilds.slice(0, missing)];
            candidates.push({ tiles: groupTiles, ids: groupTiles.map((x) => x.id), points: pts });
          }
        }
      }
    }

    // Sets per number
    for (const [num, entries] of byNum.entries()) {
      const colorOne = new Map();
      for (const e of entries) {
        if (!colorOne.has(e.color)) colorOne.set(e.color, e.tile);
      }
      const unique = Array.from(colorOne.values());
      if (unique.length + wilds.length >= 3) {
        if (unique.length >= 3) {
          const g3 = unique.slice(0, 3);
          candidates.push({ tiles: g3, ids: g3.map((x) => x.id), points: num * 3 });
        }
        if (unique.length >= 4) {
          const g4 = unique.slice(0, 4);
          candidates.push({ tiles: g4, ids: g4.map((x) => x.id), points: num * 4 });
        }
        if (wilds.length >= 1 && unique.length >= 2) {
          const g2w = [unique[0], unique[1], wilds[0]];
          candidates.push({ tiles: g2w, ids: g2w.map((x) => x.id), points: num * 3 });
        }
        if (wilds.length >= 1 && unique.length === 3) {
          const g3w = [...unique, wilds[0]];
          candidates.push({ tiles: g3w, ids: g3w.map((x) => x.id), points: num * 4 });
        }
      }
    }

    // Deduplicate & sort candidates by points desc, length desc
    const seenSig = new Set();
    const uniqueCands = [];
    candidates.sort((a, b) => b.points - a.points || b.ids.length - a.ids.length);
    for (const c of candidates) {
      const sig = c.ids.slice().sort().join('|');
      if (!seenSig.has(sig)) {
        seenSig.add(sig);
        uniqueCands.push(c);
      }
    }

    const maxTilesAllowed = hand.length - reserveCount;
    let bestScore = 0;
    let bestGroups = [];
    let steps = 0;

    function search(idx, usedSet, chosen, score) {
      if (++steps > 6000) return;
      if (score > bestScore) {
        bestScore = score;
        bestGroups = chosen.map((c) => c.tiles);
      }
      for (let i = idx; i < Math.min(uniqueCands.length, idx + 28); i++) {
        const c = uniqueCands[i];
        if (usedSet.size + c.ids.length > maxTilesAllowed) continue;
        let conflict = false;
        for (const id of c.ids) {
          if (usedSet.has(id)) { conflict = true; break; }
        }
        if (conflict) continue;
        for (const id of c.ids) usedSet.add(id);
        chosen.push(c);
        search(i + 1, usedSet, chosen, score + c.points);
        chosen.pop();
        for (const id of c.ids) usedSet.delete(id);
      }
    }

    search(0, new Set(), [], 0);

    // Pair finder
    const pairMap = new Map();
    const leftovers = [];
    const pairGroups = [];
    for (const n of normals) {
      const k = `${n.color}:${n.number}`;
      if (!pairMap.has(k)) pairMap.set(k, []);
      pairMap.get(k).push(n.tile);
    }
    for (const arr of pairMap.values()) {
      let i = 0;
      while (i + 1 < arr.length) {
        pairGroups.push([arr[i], arr[i + 1]]);
        i += 2;
      }
      if (i < arr.length) leftovers.push(arr[i]);
    }
    const wCopy = wilds.slice();
    while (wCopy.length > 0 && leftovers.length > 0) {
      pairGroups.push([leftovers.pop(), wCopy.pop()]);
    }
    while (wCopy.length >= 2) {
      pairGroups.push([wCopy.pop(), wCopy.pop()]);
    }
    // Keep reserveCount tile untouched for discard
    let maxPairsCount = pairGroups.length;
    while (maxPairsCount * 2 > hand.length - reserveCount) {
      pairGroups.pop();
      maxPairsCount--;
    }

    return { groups: bestGroups, totalPoints: bestScore, pairGroups, pairCount: pairGroups.length };
  }

  function tilePenaltyValue(tile, okeySpec) {
    if (isOkeyTile(tile, okeySpec)) return 101;
    if (tile.isFake) return okeySpec.number;
    return tile.number;
  }

  function createMatch(players, options = {}) {
    const openThreshold = Number(options.openThreshold) || 101;
    const totalRounds = Number(options.totalRounds) || 5;
    const state = {
      gameId: 'okey101',
      options: { openThreshold, totalRounds },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: 0,
        hand: [],
        discards: [],
        opened: false,
        openedMode: null, // 'series' | 'pairs'
        penaltyPts: 0,
        showedIndicator: false
      })),
      round: 0,
      dealerIndex: 0,
      turnIndex: 0,
      phase: 'discard', // 'draw' | 'discard' | 'round_over' | 'match_over'
      deck: [],
      tableMelds: [], // [{ id, ownerIndex, ownerName, kind, tiles, meta }]
      meldCounter: 0,
      gosterge: null,
      okeySpec: null,
      lastDrawnByPlayerId: null,
      lastDrawnTileId: null,
      openedThisTurnIndex: null,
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
    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    state.lastMove = null;
    state.winnerInfo = null;
    state.tableMelds = [];
    state.meldCounter = 0;

    const fullDeck = shuffle(createOkeyDeck());
    const gIdx = fullDeck.findIndex((t) => !t.isFake);
    const [gosterge] = fullDeck.splice(gIdx, 1);
    state.gosterge = gosterge;
    state.okeySpec = getOkeySpec(gosterge);

    const starterIdx = (state.dealerIndex + 1) % state.players.length;
    state.turnIndex = starterIdx;
    state.phase = 'discard';
    state.lastDrawnByPlayerId = null;
    state.lastDrawnTileId = null;
    state.openedThisTurnIndex = null;

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      p.hand = fullDeck.splice(0, i === starterIdx ? 22 : 21);
      p.discards = [];
      p.opened = false;
      p.openedMode = null;
      p.penaltyPts = 0;
      p.showedIndicator = false;
    }
    state.deck = fullDeck;

    const starter = state.players[starterIdx];
    state.lastActionText = `${state.round}. El (101 Okey) başladı! Gösterge ${COLOR_NAMES_TR[gosterge.color]} ${gosterge.number} — Okey ${COLOR_NAMES_TR[state.okeySpec.color]} ${state.okeySpec.number}. Sıra ${starter.name}'de (22 taş).`;
  }

  function finalizeRound(state, winnerIdx, finishContext = {}) {
    const winPlayer = state.players[winnerIdx];
    const mult = finishContext.discardedOkey || finishContext.oneTurn ? 2 : 1;
    const winBonus = finishContext.discardedOkey ? -202 : (finishContext.oneTurn ? -202 : -101);
    const someoneOpenedPairs = state.players.some((p) => p.openedMode === 'pairs');

    const breakdown = state.players.map((p, idx) => {
      let roundPts = p.penaltyPts || 0;
      let status = '';
      if (idx === winnerIdx) {
        roundPts += winBonus;
        status = finishContext.discardedOkey ? 'Okey Atarak Bitti!' : (finishContext.oneTurn ? 'Elden Bitti!' : 'Bitti');
      } else if (finishContext.deckEmpty) {
        const handSum = p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0);
        roundPts += handSum;
        status = p.opened ? `Kalan (${p.hand.length})` : 'Açamadı';
      } else if (!p.opened) {
        roundPts += 202 * mult;
        status = 'Açamadı (+202)';
      } else {
        let handSum = p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0);
        if (someoneOpenedPairs) handSum *= 2;
        roundPts += handSum * mult;
        status = `${p.hand.length} taş kaldı`;
      }
      p.score += roundPts;
      return { name: p.name, status, roundPts, totalPts: p.score };
    });

    const isMatchOver = state.round >= state.options.totalRounds;
    state.phase = isMatchOver ? 'match_over' : 'round_over';

    let champ = state.players[0];
    if (isMatchOver) {
      champ = state.players.slice().sort((a, b) => a.score - b.score)[0];
    }

    state.winnerInfo = {
      winnerId: winPlayer.id,
      winnerName: winPlayer.name,
      title: isMatchOver ? `🏆 101 Okey Şampiyonu: ${champ.name}!` : `🎉 ${winPlayer.name} Eli Bitirdi!`,
      detail: `${finishContext.reason || 'El tamamlandı.'} ${isMatchOver ? '(En düşük puan kazanır!)' : ''}`,
      breakdown
    };
    state.dealerIndex = (state.dealerIndex + 1) % state.players.length;
    state.lastActionText = state.winnerInfo.title;
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };
    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'Yeni el başlatılamaz.' };
      startRound(state);
      return { ok: true, event: 'deal' };
    }
    if (state.phase === 'round_over' || state.phase === 'match_over') {
      return { ok: false, error: 'El zaten bitti.' };
    }

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false, error: 'Sıra sende değil!' };
    const player = state.players[pIdx];

    if (action.type === 'DRAW_DECK') {
      if (state.phase !== 'draw') return { ok: false, error: 'Şu an taş atmalısın.' };
      if (state.deck.length === 0) {
        // Determine lowest hand winner cleanly
        const bestIdx = state.players.reduce((best, p, idx) =>
          p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0) <
          state.players[best].hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0) ? idx : best, 0);
        finalizeRound(state, bestIdx, { deckEmpty: true, reason: 'Ortadaki taşlar bitti!' });
        return { ok: true, event: 'round_over' };
      }
      const tile = state.deck.shift();
      player.hand.push(tile);
      state.phase = 'discard';
      state.playSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = tile.id;
      state.lastMove = { type: 'draw_deck', playerIndex: pIdx };
      state.lastActionText = `${player.name} ortadan taş çekti.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'DRAW_DISCARD') {
      if (state.phase !== 'draw') return { ok: false, error: 'Şu an taş atmalısın.' };
      const leftIdx = (pIdx + state.players.length - 1) % state.players.length;
      const leftPlayer = state.players[leftIdx];
      if (leftPlayer.discards.length === 0) return { ok: false, error: 'Solunda alınacak taş yok.' };
      const tile = leftPlayer.discards.pop();
      player.hand.push(tile);
      state.phase = 'discard';
      state.playSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = tile.id;
      state.lastMove = { type: 'draw_discard', playerIndex: pIdx, fromIndex: leftIdx, tile };
      state.lastActionText = `${player.name} solundaki atılan taşı aldı.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'SHOW_INDICATOR') {
      if (state.phase !== 'discard' || player.showedIndicator) return { ok: false, error: 'Gösterge gösterilemez.' };
      const hasInd = player.hand.some((t) => !t.isFake && t.color === state.gosterge.color && t.number === state.gosterge.number);
      if (!hasInd) return { ok: false, error: 'Elinde gösterge taşı yok.' };
      player.showedIndicator = true;
      player.penaltyPts -= 25;
      state.lastActionText = `★ ${player.name} Gösterge gösterdi! (-25 puan)`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'AUTO_OPEN') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce bir taş çekmelisin.' };
      const plan = findBestOpenPlan(player.hand, state.okeySpec, 1);
      if (!player.opened) {
        if (plan.totalPoints >= state.options.openThreshold) {
          return handleAction(state, playerId, {
            type: 'OPEN_MELDS',
            mode: 'series',
            groups: plan.groups.map((g) => g.map((t) => t.id))
          });
        }
        if (plan.pairCount >= 5) {
          return handleAction(state, playerId, {
            type: 'OPEN_MELDS',
            mode: 'pairs',
            groups: plan.pairGroups.map((g) => g.map((t) => t.id))
          });
        }
        return {
          ok: false,
          error: `Henüz açamıyorsun: En yüksek ${plan.totalPoints}/${state.options.openThreshold} seri puanı veya ${plan.pairCount}/5 çift hazır.`
        };
      } else if (player.openedMode === 'pairs') {
        if (plan.pairCount === 0) return { ok: false, error: 'Açılacak yeni çift bulunamadı.' };
        return handleAction(state, playerId, {
          type: 'OPEN_MELDS',
          mode: 'pairs',
          groups: plan.pairGroups.map((g) => g.map((t) => t.id))
        });
      } else {
        if (plan.groups.length === 0) return { ok: false, error: 'Açılacak yeni seri/per bulunamadı.' };
        return handleAction(state, playerId, {
          type: 'OPEN_MELDS',
          mode: 'series',
          groups: plan.groups.map((g) => g.map((t) => t.id))
        });
      }
    }

    if (action.type === 'OPEN_MELDS') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const rawGroups = action.groups;
      if (!Array.isArray(rawGroups) || rawGroups.length === 0) {
        return { ok: false, error: 'Açmak için en az bir grup taş seçmelisin.' };
      }

      const mode = action.mode || (player.openedMode || (rawGroups[0].length === 2 ? 'pairs' : 'series'));
      if (player.opened && player.openedMode !== mode) {
        return { ok: false, error: `Daha önce ${player.openedMode === 'pairs' ? 'Çift' : 'Seri/Per'} açtın; aynı türle devam etmelisin.` };
      }

      const usedIds = new Set();
      const handMap = new Map(player.hand.map((t) => [t.id, t]));
      const validated = [];
      let totalPts = 0;

      for (const gidList of rawGroups) {
        const tiles = [];
        for (const tid of gidList) {
          if (usedIds.has(tid) || !handMap.has(tid)) {
            return { ok: false, error: 'Seçilen taşlar geçersiz veya tekrar ediyor.' };
          }
          usedIds.add(tid);
          tiles.push(handMap.get(tid));
        }
        const check = validateMeldGroup(tiles, state.okeySpec, mode);
        if (!check.valid) {
          return { ok: false, error: `Geçersiz ${mode === 'pairs' ? 'çift' : 'seri/per'} dizilimi!` };
        }
        validated.push(check);
        totalPts += check.points;
      }

      if (player.hand.length - usedIds.size < 1) {
        return { ok: false, error: 'Bitmek için elinde atacağın son 1 taş kalmalı.' };
      }

      if (!player.opened) {
        if (mode === 'series' && totalPts < state.options.openThreshold) {
          return { ok: false, error: `El açmak için toplam en az ${state.options.openThreshold} puan gerekir (şu an: ${totalPts}).` };
        }
        if (mode === 'pairs' && validated.length < 5) {
          return { ok: false, error: `Çift açmak için en az 5 çift gerekir (şu an: ${validated.length}).` };
        }
      }

      const wasUnopened = !player.opened;
      player.opened = true;
      player.openedMode = mode;
      if (wasUnopened) state.openedThisTurnIndex = pIdx;
      player.hand = player.hand.filter((t) => !usedIds.has(t.id));

      for (const v of validated) {
        state.tableMelds.push({
          id: `meld_${++state.meldCounter}`,
          ownerIndex: pIdx,
          ownerName: player.name,
          kind: v.kind,
          tiles: v.slots,
          meta: v.meta
        });
      }

      state.playSeq += 1;
      state.lastMove = { type: 'open_melds', playerIndex: pIdx, count: validated.length };
      state.lastActionText = wasUnopened
        ? `🎉 ${player.name} ${mode === 'pairs' ? `${validated.length} çift ile` : `${totalPts} puanla`} el açtı!`
        : `${player.name} masaya yeni ${mode === 'pairs' ? 'çift' : 'per/seri'} ekledi.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'ADD_TO_MELD') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      if (!player.opened) return { ok: false, error: 'İşleme yapmak için önce kendi elini açmalısın!' };
      if (player.hand.length <= 1) return { ok: false, error: 'Son kalan taşını işleyemezsin, masaya atarak bitmelisin.' };
      const tIdx = player.hand.findIndex((t) => t.id === action.tileId);
      const meld = state.tableMelds.find((m) => m.id === action.meldId);
      if (tIdx === -1 || !meld) return { ok: false, error: 'Taş veya hedef per bulunamadı.' };

      const tile = player.hand[tIdx];
      const updated = tryAddTileToMeld(meld, tile, state.okeySpec);
      if (!updated) return { ok: false, error: 'Bu taş seçilen yere işlenemez.' };

      player.hand.splice(tIdx, 1);
      meld.tiles = updated.tiles;
      meld.meta = updated.meta;
      state.playSeq += 1;
      state.lastMove = { type: 'add_meld', playerIndex: pIdx, meldId: meld.id, tile };
      state.lastActionText = `${player.name} masadaki ${meld.ownerName} perine taş işledi!`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'DISCARD' || action.type === 'FINISH') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const tIdx = player.hand.findIndex((t) => t.id === action.tileId);
      if (tIdx === -1) return { ok: false, error: 'Taş elinde bulunamadı.' };
      const [discarded] = player.hand.splice(tIdx, 1);
      const threwOkey = isOkeyTile(discarded, state.okeySpec);

      if (action.type === 'FINISH' && player.hand.length > 0) {
        // Put back if clicked Bit before melding remaining tiles
        player.hand.splice(tIdx, 0, discarded);
        return { ok: false, error: `Bitmek için kalan ${player.hand.length - 1} taşını önce masaya açmalı veya işlemelisin!` };
      }

      player.discards.push(discarded);
      state.playSeq += 1;
      state.lastDrawnByPlayerId = null;
      state.lastDrawnTileId = null;

      if (player.hand.length === 0) {
        const isOneTurn = state.openedThisTurnIndex === pIdx;
        state.openedThisTurnIndex = null;
        state.lastMove = { type: 'finish', playerIndex: pIdx, tile: discarded };
        finalizeRound(state, pIdx, {
          discardedOkey: threwOkey,
          oneTurn: isOneTurn,
          reason: threwOkey ? 'Okey taşını atarak 2x bitirdi!' : (isOneTurn ? 'Tek elde tüm taşları açıp (Elden) 2x bitirdi!' : 'Tüm taşlarını açıp son taşı attı!')
        });
        return { ok: true, event: 'win' };
      }

      if (threwOkey) {
        player.penaltyPts += 101;
      }

      state.openedThisTurnIndex = null;
      state.lastMove = { type: 'discard', playerIndex: pIdx, tile: discarded };
      state.turnIndex = (state.turnIndex + 1) % state.players.length;
      state.phase = 'draw';
      const nextP = state.players[state.turnIndex];
      state.lastActionText = `${player.name} ${threwOkey ? 'Okey attı (+101 ceza)! ' : 'taş attı. '}Sıra ${nextP.name}'de.`;
      return { ok: true, event: 'tile' };
    }

    return { ok: false, error: 'Bilinmeyen 101 Okey komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase === 'round_over' || state.phase === 'match_over') return { ok: false };
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];

    if (state.phase === 'draw') {
      const leftIdx = (pIdx + state.players.length - 1) % state.players.length;
      const leftTop = state.players[leftIdx].discards[state.players[leftIdx].discards.length - 1];
      let takeLeft = false;
      if (leftTop) {
        if (isOkeyTile(leftTop, state.okeySpec)) {
          takeLeft = true;
        } else if (bot.opened && bot.openedMode === 'series') {
          if (state.tableMelds.some((m) => tryAddTileToMeld(m, leftTop, state.okeySpec))) takeLeft = true;
        } else {
          const curPlan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
          const withPlan = findBestOpenPlan([...bot.hand, leftTop], state.okeySpec, 1);
          if (withPlan.totalPoints > curPlan.totalPoints + 12 || (!bot.opened && withPlan.totalPoints >= state.options.openThreshold && curPlan.totalPoints < state.options.openThreshold)) {
            takeLeft = true;
          }
        }
      }
      return handleAction(state, botId, { type: takeLeft ? 'DRAW_DISCARD' : 'DRAW_DECK' });
    }

    // Discard phase: show indicator if held
    if (!bot.showedIndicator && bot.hand.some((t) => !t.isFake && t.color === state.gosterge.color && t.number === state.gosterge.number)) {
      handleAction(state, botId, { type: 'SHOW_INDICATOR' });
    }

    // Open melds if ready
    const plan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
    if (!bot.opened) {
      if (plan.totalPoints >= state.options.openThreshold) {
        handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'series', groups: plan.groups.map((g) => g.map((t) => t.id)) });
      } else if (plan.pairCount >= 5) {
        handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'pairs', groups: plan.pairGroups.map((g) => g.map((t) => t.id)) });
      }
    } else if (bot.openedMode === 'series' && plan.groups.length > 0 && bot.hand.length - plan.groups.reduce((s, g) => s + g.length, 0) >= 1) {
      handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'series', groups: plan.groups.map((g) => g.map((t) => t.id)) });
    } else if (bot.openedMode === 'pairs' && plan.pairCount > 0 && bot.hand.length - 2 >= 1) {
      handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'pairs', groups: plan.pairGroups.slice(0, 1).map((g) => g.map((t) => t.id)) });
    }

    // Add tiles to existing table melds if opened
    if (bot.opened) {
      let addedAny = true;
      while (addedAny && bot.hand.length > 1) {
        addedAny = false;
        for (const t of bot.hand.slice()) {
          if (bot.hand.length <= 1) break;
          for (const m of state.tableMelds) {
            if (tryAddTileToMeld(m, t, state.okeySpec)) {
              const res = handleAction(state, botId, { type: 'ADD_TO_MELD', tileId: t.id, meldId: m.id });
              if (res.ok) { addedAny = true; break; }
            }
          }
          if (addedAny) break;
        }
      }
    }

    // Pick best tile to discard (prefer highest non-okey singleton that does not fit any table meld)
    const afterPlan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
    const keepIds = new Set();
    afterPlan.groups.forEach((g) => g.forEach((t) => keepIds.add(t.id)));

    const candidates = bot.hand.slice().sort((a, b) => {
      const aOkey = isOkeyTile(a, state.okeySpec) ? 1 : 0;
      const bOkey = isOkeyTile(b, state.okeySpec) ? 1 : 0;
      if (aOkey !== bOkey) return aOkey - bOkey;

      const aInMeld = keepIds.has(a.id) ? 1 : 0;
      const bInMeld = keepIds.has(b.id) ? 1 : 0;
      if (aInMeld !== bInMeld) return aInMeld - bInMeld;

      return tilePenaltyValue(b, state.okeySpec) - tilePenaltyValue(a, state.okeySpec);
    });

    const discardTile = candidates[0] || bot.hand[0];
    return handleAction(state, botId, { type: 'DISCARD', tileId: discardTile.id });
  }

  function getView(state, viewerId) {
    const me = state.players.find((p) => p.id === viewerId);
    const myBest = me ? findBestOpenPlan(me.hand, state.okeySpec, 1) : { totalPoints: 0, pairCount: 0 };
    return {
      gameId: 'okey101',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnPlayerId: state.players[state.turnIndex]?.id,
      gosterge: state.gosterge,
      okeySpec: state.okeySpec,
      deckCount: state.deck.length,
      tableMelds: state.tableMelds,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastMove: state.lastMove,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      myDrawnTileId: state.lastDrawnByPlayerId === viewerId ? state.lastDrawnTileId : null,
      myBestOpenPoints: myBest.totalPoints,
      myPairCount: myBest.pairCount,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        score: p.score,
        opened: p.opened,
        openedMode: p.openedMode,
        penaltyPts: p.penaltyPts,
        tileCount: p.hand.length,
        topDiscard: p.discards[p.discards.length - 1] || null,
        hand: p.id === viewerId ? p.hand : null
      }))
    };
  }

  const Engine = {
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    validateMeldGroup,
    findBestOpenPlan,
    tryAddTileToMeld
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.okey101 = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
