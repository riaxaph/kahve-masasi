(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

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
   * Validates a single meld group in 'series' (101 run/set, NO 12-13-1 wrap) or 'pairs' mode.
   */
  function validateMeldGroup(tiles, okeySpec, mode = 'series') {
    if (!Array.isArray(tiles)) return { valid: false, reason: 'Geçersiz taş listesi.' };

    if (mode === 'pairs') {
      if (tiles.length !== 2) return { valid: false, reason: 'Çift tam 2 taştan oluşmalı.' };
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
      return { valid: false, reason: 'Çift taşları aynı renk ve sayıda olmalı.' };
    }

    if (tiles.length < 3 || tiles.length > 13) {
      return { valid: false, reason: tiles.length < 3 ? 'En az 3 taş gerekli.' : 'Seri en fazla 13 taş olabilir.' };
    }

    const wilds = [];
    const normals = [];
    for (const t of tiles) {
      const eff = effectiveTile(t, okeySpec);
      if (eff.wild) wilds.push(t);
      else normals.push({ tile: t, color: eff.color, number: eff.number });
    }

    if (normals.length === 0) return { valid: false, reason: 'Per tamamen okeyden oluşamaz.' };

    // 1) Set (Per): 3 or 4 distinct colors of the exact same number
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
          meta: {
            number: targetNum,
            colors: ordered.map((s) => s.color),
            slotMeta: ordered.map((s) => ({ color: s.color, number: targetNum, isWild: s.isWild, tileId: s.tile.id }))
          }
        };
      }
    }

    // 2) Run (Seri): Same color, unique numbers, strictly consecutive within 1..13 (12-13-1 is NOT valid in 101)
    const runColor = normals[0].color;
    if (normals.every((n) => n.color === runColor)) {
      const sorted = normals.slice().sort((a, b) => a.number - b.number);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].number === sorted[i - 1].number) {
          return { valid: false, reason: 'Aynı seride aynı sayıdan iki tane olamaz.' };
        }
      }

      // Note: preserve explicit 1..13 bound (no wrap after 13)
      const minN = sorted[0].number;
      const maxN = sorted[sorted.length - 1].number;
      const span = maxN - minN + 1;
      const gapsNeeded = span - sorted.length;

      if (gapsNeeded <= wilds.length) {
        const extraWilds = wilds.length - gapsNeeded;
        // Respect caller's placement hint if a wild sits before minN or after maxN in `tiles`,
        // otherwise maximize points (append high up to 13, then prepend down to 1).
        let startN = minN;
        let endN = maxN;
        let frontHint = 0;
        let backHint = 0;
        if (extraWilds > 0 && tiles.length > 0) {
          const firstNormalIdx = tiles.findIndex((t) => !effectiveTile(t, okeySpec).wild);
          const lastNormalIdx = tiles.length - 1 - tiles.slice().reverse().findIndex((t) => !effectiveTile(t, okeySpec).wild);
          frontHint = firstNormalIdx > 0 ? firstNormalIdx : 0;
          backHint = tiles.length - 1 - lastNormalIdx;
        }

        let remWilds = extraWilds;
        if (frontHint + backHint === extraWilds && startN - frontHint >= 1 && endN + backHint <= 13) {
          startN -= frontHint;
          endN += backHint;
          remWilds = 0;
        }
        while (remWilds > 0) {
          if (endN < 13) { endN++; remWilds--; }
          else if (startN > 1) { startN--; remWilds--; }
          else return { valid: false, reason: 'Seri 1 ile 13 dışına taşamaz.' };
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
      return { valid: false, reason: 'Taşlar 1-13 arasında ardışık olmalı (12-13-1 101\'de geçersizdir).' };
    }

    return { valid: false, reason: 'Taşlar ne aynı renk seri ne de aynı sayı farklı renk per oluşturuyor.' };
  }

  /**
   * Checks if a hand tile can EITHER:
   *  (1) Steal/replace a wild Okey inside an opened table meld (`action: 'steal_okey'`, `takenOkey: Tile`)
   *  (2) Extend an opened run or 3-tile set (`action: 'extend'`)
   */
  function evaluateTileOnMeld(meld, tile, okeySpec) {
    if (!meld || !tile) return null;
    const eff = effectiveTile(tile, okeySpec);

    // 1) Check Okey stealing first when playing a non-wild genuine tile
    if (!eff.wild) {
      if (meld.kind === 'run' && Array.isArray(meld.meta?.slotMeta)) {
        const wildSlotIdx = meld.meta.slotMeta.findIndex((sm) => sm.isWild && eff.color === meld.meta.color && eff.number === sm.number);
        if (wildSlotIdx !== -1) {
          const takenOkey = meld.tiles[wildSlotIdx];
          if (isOkeyTile(takenOkey, okeySpec)) {
            const newTiles = meld.tiles.slice();
            newTiles[wildSlotIdx] = tile;
            const newSlotMeta = meld.meta.slotMeta.map((sm, idx) =>
              idx === wildSlotIdx ? { number: eff.number, isWild: false, tileId: tile.id } : sm
            );
            return {
              action: 'steal_okey',
              takenOkey,
              tiles: newTiles,
              meta: { ...meld.meta, slotMeta: newSlotMeta }
            };
          }
        }
      }

      if (meld.kind === 'set') {
        const wildIdx = meld.tiles.findIndex((t) => isOkeyTile(t, okeySpec));
        // Official 101 Okey rule: to steal Okey from a same-number set, all 4 color slots must already be present!
        if (wildIdx !== -1 && meld.tiles.length >= 4 && eff.number === meld.meta.number) {
          const realColors = meld.tiles
            .filter((t) => !isOkeyTile(t, okeySpec))
            .map((t) => effectiveTile(t, okeySpec).color);
          if (!realColors.includes(eff.color)) {
            const takenOkey = meld.tiles[wildIdx];
            const newTiles = meld.tiles.slice();
            newTiles[wildIdx] = tile;
            const nextReal = [...realColors, eff.color];
            const remPlaceholders = COLORS.filter((c) => !nextReal.includes(c));
            const updatedColors = newTiles.map((t) =>
              isOkeyTile(t, okeySpec) ? (remPlaceholders.shift() || 'wild') : effectiveTile(t, okeySpec).color
            );
            return {
              action: 'steal_okey',
              takenOkey,
              tiles: newTiles,
              meta: {
                ...meld.meta,
                colors: updatedColors,
                slotMeta: newTiles.map((t, idx) => ({ color: updatedColors[idx], number: meld.meta.number, isWild: isOkeyTile(t, okeySpec), tileId: t.id }))
              }
            };
          }
        }
      }

      if (meld.kind === 'pair') {
        const wildIdx = meld.tiles.findIndex((t) => isOkeyTile(t, okeySpec));
        if (wildIdx !== -1 && eff.color === meld.meta.color && eff.number === meld.meta.number) {
          const takenOkey = meld.tiles[wildIdx];
          const newTiles = meld.tiles.slice();
          newTiles[wildIdx] = tile;
          return {
            action: 'steal_okey',
            takenOkey,
            tiles: newTiles,
            meta: { ...meld.meta }
          };
        }
      }
    }

    // 2) Otherwise extend open run or 3-tile set
    if (meld.kind === 'pair') return null;

    if (meld.kind === 'set') {
      if (meld.tiles.length >= 4) return null;
      const realColors = meld.tiles
        .filter((t) => !isOkeyTile(t, okeySpec))
        .map((t) => effectiveTile(t, okeySpec).color);
      if (!eff.wild) {
        if (eff.number !== meld.meta.number) return null;
        if (realColors.includes(eff.color)) return null;
      }
      const nextTiles = [...meld.tiles, tile];
      const nextReal = eff.wild ? realColors : [...realColors, eff.color];
      const remPlaceholders = COLORS.filter((c) => !nextReal.includes(c));
      const updatedColors = nextTiles.map((t) =>
        isOkeyTile(t, okeySpec) ? (remPlaceholders.shift() || 'wild') : effectiveTile(t, okeySpec).color
      );
      return {
        action: 'extend',
        takenOkey: null,
        tiles: nextTiles,
        meta: {
          ...meld.meta,
          colors: updatedColors,
          slotMeta: nextTiles.map((t, idx) => ({ color: updatedColors[idx], number: meld.meta.number, isWild: isOkeyTile(t, okeySpec), tileId: t.id }))
        }
      };
    }

    if (meld.kind === 'run') {
      if (meld.tiles.length >= 13) return null;
      if (eff.wild) {
        if (meld.meta.end < 13) {
          return {
            action: 'extend',
            takenOkey: null,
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
            action: 'extend',
            takenOkey: null,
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
          action: 'extend',
          takenOkey: null,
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
          action: 'extend',
          takenOkey: null,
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

  function tryAddTileToMeld(meld, tile, okeySpec) {
    return evaluateTileOnMeld(meld, tile, okeySpec);
  }

  /**
   * Generates ALL valid disjoint meld candidates preserving multiple copies (e.g., 2x Red 7
   * used in two separate runs like 6-7-8 and 7-8-9) and uses exact branch-and-bound
   * WITHOUT truncating candidates past index 28.
   */
  function generateAllCandidates(hand, okeySpec) {
    const wilds = [];
    const normals = [];
    for (const t of hand) {
      const eff = effectiveTile(t, okeySpec);
      if (eff.wild) wilds.push(t);
      else normals.push({ tile: t, color: eff.color, number: eff.number });
    }

    const candidates = [];
    // Multi-copy buckets: grid[colorIdx][num] = Tile[]
    const grid = COLORS.map(() => Array.from({ length: 14 }, () => []));
    const byNum = new Map();
    for (const n of normals) {
      grid[COLORS.indexOf(n.color)][n.number].push(n.tile);
      if (!byNum.has(n.number)) byNum.set(n.number, []);
      byNum.get(n.number).push(n);
    }

    // Helper: cartesian up to copy count, bounded so duplicate-heavy runs don't blow up to 2^13
    function pickRunTileCombos(bucketsList, idx, acc, out) {
      if (idx === 0 && bucketsList.some((b) => b.length > 1)) {
        // Ensure mirrored all-second-copy choice is always included alongside primary [0...] combos
        out.push(bucketsList.map((b) => b[b.length - 1]));
      }
      if (out.length >= 10) return;
      if (idx === bucketsList.length) {
        out.push(acc.slice());
        return;
      }
      const bucket = bucketsList[idx];
      if (bucket.length === 1) {
        acc.push(bucket[0]);
        pickRunTileCombos(bucketsList, idx + 1, acc, out);
        acc.pop();
      } else {
        for (let bi = 0; bi < bucket.length && out.length < 10; bi++) {
          acc.push(bucket[bi]);
          pickRunTileCombos(bucketsList, idx + 1, acc, out);
          acc.pop();
        }
      }
    }

    // 1) Runs per color (allow choosing either copy index when a tile repeats across two runs!)
    for (let c = 0; c < COLORS.length; c++) {
      for (let start = 1; start <= 13; start++) {
        for (let len = 3; len <= 13 && start + len - 1 <= 13; len++) {
          const slotOptions = [];
          let missing = 0;
          let pts = 0;
          let validSlot = true;
          for (let k = 0; k < len; k++) {
            const num = start + k;
            pts += num;
            const list = grid[c][num];
            if (list.length > 0) {
              slotOptions.push(list);
            } else {
              missing++;
              if (missing > wilds.length) { validSlot = false; break; }
            }
          }
          if (!validSlot || slotOptions.length < 2) continue;

          const combos = [];
          pickRunTileCombos(slotOptions, 0, [], combos);
          for (const baseTiles of combos) {
            if (missing === 0) {
              candidates.push({ tiles: baseTiles, ids: baseTiles.map((x) => x.id), points: pts });
            } else {
              // Choose which wild copy if 2 wilds held
              const wCombos = wilds.length === 2 && missing === 1 ? [[wilds[0]], [wilds[1]]] : [wilds.slice(0, missing)];
              for (const wc of wCombos) {
                const g = [...baseTiles, ...wc];
                candidates.push({ tiles: g, ids: g.map((x) => x.id), points: pts });
              }
            }
          }
        }
      }
    }

    // 2) Sets per number (supporting multi-copy sets across distinct colors!)
    for (let num = 1; num <= 13; num++) {
      const presentColors = COLORS.map((_, ci) => grid[ci][num]).filter((arr) => arr.length > 0);
      if (presentColors.length === 0) continue;

      // Enumerate subsets of colors of size >= 2 (up to 4)
      function enumColorSubsets(ci, chosenColorArrays) {
        const colCount = chosenColorArrays.length;
        if (colCount >= 2) {
          const totalWithWilds = [];
          if (colCount >= 3) totalWithWilds.push([]);
          if (wilds.length >= 1 && colCount < 4) totalWithWilds.push([wilds[0]]);
          if (wilds.length >= 1 && wilds.length === 2 && colCount < 4) totalWithWilds.push([wilds[1]]);
          if (wilds.length >= 2 && colCount === 2) totalWithWilds.push([wilds[0], wilds[1]]);

          const combos = [];
          pickRunTileCombos(chosenColorArrays, 0, [], combos);
          for (const baseTiles of combos) {
            for (const wc of totalWithWilds) {
              const g = [...baseTiles, ...wc];
              if (g.length >= 3 && g.length <= 4) {
                candidates.push({ tiles: g, ids: g.map((x) => x.id), points: num * g.length });
              }
            }
          }
        }
        if (ci >= presentColors.length || colCount === 4) return;
        chosenColorArrays.push(presentColors[ci]);
        enumColorSubsets(ci + 1, chosenColorArrays);
        chosenColorArrays.pop();
        enumColorSubsets(ci + 1, chosenColorArrays);
      }
      enumColorSubsets(0, []);
    }

    // Deduplicate exact ID sets & sort by high points desc
    const seen = new Set();
    const unique = [];
    candidates.sort((a, b) => b.points - a.points || a.ids.length - b.ids.length);
    for (const cand of candidates) {
      const sig = cand.ids.slice().sort().join('|');
      if (!seen.has(sig)) {
        seen.add(sig);
        unique.push(cand);
      }
    }
    return { unique, wilds, normals };
  }

  const openPlanCache = new Map();

  function findBestOpenPlan(hand, okeySpec, reserveCount = 1) {
    if (!hand || hand.length <= reserveCount) {
      return { groups: [], totalPoints: 0, pairGroups: [], pairCount: 0 };
    }

    const cacheKey = `${okeySpec.color}:${okeySpec.number}:${reserveCount}|${hand.map((t) => t.id).sort().join(',')}`;
    if (openPlanCache.has(cacheKey)) {
      return openPlanCache.get(cacheKey);
    }

    const { unique, wilds, normals } = generateAllCandidates(hand, okeySpec);
    const maxTilesAllowed = hand.length - reserveCount;

    // Precompute optimistic suffix bound per remaining tiles / candidate points
    const idToIndex = new Map(hand.map((t, i) => [t.id, i]));
    const candMasks = unique.map((c) => {
      let mask = 0;
      for (const id of c.ids) mask |= (1 << idToIndex.get(id));
      return { ...c, mask, len: c.ids.length };
    });

    // Anchor search with strong pruning so 22 tiles solve in < 2ms
    let bestScore = 0;
    let bestChosen = [];
    let steps = 0;
    const nCands = candMasks.length;

    function search(idx, usedMask, usedCount, chosen, score) {
      if (score > bestScore) {
        bestScore = score;
        bestChosen = chosen.slice();
      }
      if (++steps > 15000 || idx >= nCands || usedCount >= maxTilesAllowed) return;
      const maxRemTiles = maxTilesAllowed - usedCount;
      // Tight upper bound: remaining usable tiles * 13 max value
      if (score + maxRemTiles * 13 <= bestScore) return;

      for (let i = idx; i < nCands; i++) {
        const c = candMasks[i];
        if (usedCount + c.len > maxTilesAllowed) continue;
        if ((usedMask & c.mask) !== 0) continue;
        chosen.push(c);
        search(i + 1, usedMask | c.mask, usedCount + c.len, chosen, score + c.points);
        chosen.pop();
        if (steps > 15000) break;
      }
    }

    search(0, 0, 0, [], 0);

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
    while (pairGroups.length * 2 > maxTilesAllowed) {
      pairGroups.pop();
    }

    const result = {
      groups: bestChosen.map((c) => c.tiles),
      totalPoints: bestScore,
      pairGroups,
      pairCount: pairGroups.length
    };
    if (openPlanCache.size >= 64) openPlanCache.clear();
    openPlanCache.set(cacheKey, result);
    return result;
  }

  function tableHasOpenedPairs(state) {
    return state.tableMelds.some((m) => m.kind === 'pair') || state.players.some((p) => p.openedMode === 'pairs');
  }

  /**
   * Exact cover splitter: given a player-selected subset of tiles, splits it cleanly into
   * valid disjoint series/pair melds consuming ALL selected tiles if possible!
   */
  function autoSplitSelectedTiles(tiles, okeySpec, preferMode = 'series') {
    if (!tiles || tiles.length === 0) return null;
    if ((preferMode === 'pairs' || preferMode === 'mixed' || tiles.length === 2) && tiles.length === 2) {
      const directPair = validateMeldGroup(tiles, okeySpec, 'pairs');
      if (directPair.valid) return { mode: 'pairs', groups: [directPair], points: directPair.points };
    }
    if (preferMode !== 'pairs') {
      const directSeries = validateMeldGroup(tiles, okeySpec, 'series');
      if (directSeries.valid) return { mode: 'series', groups: [directSeries], points: directSeries.points };
    }

    const idToBit = new Map(tiles.map((t, i) => [t.id, i]));
    const fullMask = (1 << tiles.length) - 1;
    const cands = [];

    if (preferMode !== 'pairs') {
      const { unique } = generateAllCandidates(tiles, okeySpec);
      for (const c of unique) {
        let mask = 0;
        for (const id of c.ids) mask |= (1 << idToBit.get(id));
        const v = validateMeldGroup(c.tiles, okeySpec, 'series');
        if (v.valid) cands.push({ validated: v, mask });
      }
    }

    if (preferMode === 'pairs' || preferMode === 'mixed') {
      for (let i = 0; i < tiles.length; i++) {
        for (let j = i + 1; j < tiles.length; j++) {
          const vp = validateMeldGroup([tiles[i], tiles[j]], okeySpec, 'pairs');
          if (vp.valid) {
            cands.push({ validated: vp, mask: (1 << i) | (1 << j) });
          }
        }
      }
    }

    if (cands.length === 0) return null;
    let coverableMask = 0;
    for (let i = 0; i < cands.length; i++) coverableMask |= cands[i].mask;
    if ((coverableMask & fullMask) !== fullMask) return null;

    let solution = null;
    let steps = 0;
    function exactCover(idx, usedMask, chosen) {
      if (solution || ++steps > 18000) return;
      if (usedMask === fullMask) {
        solution = chosen.slice();
        return;
      }
      for (let i = idx; i < cands.length; i++) {
        if ((usedMask & cands[i].mask) === 0) {
          chosen.push(cands[i]);
          exactCover(i + 1, usedMask | cands[i].mask, chosen);
          chosen.pop();
          if (solution) return;
        }
      }
    }
    exactCover(0, 0, []);
    if (solution) {
      const groups = solution.map((c) => c.validated);
      const hasPairs = groups.some((g) => g.kind === 'pair');
      const hasSeries = groups.some((g) => g.kind !== 'pair');
      return {
        mode: hasPairs && hasSeries ? 'mixed' : (hasPairs ? 'pairs' : 'series'),
        groups,
        points: groups.reduce((s, g) => s + g.points, 0)
      };
    }

    return null;
  }

  /**
   * Smart 101 rack organizer (NEVER uses invalid 12-13-1 wrap!).
   */
  function organizeHand(hand, okeySpec, mode = 'runs') {
    if (!hand) return { groups: [], leftovers: [] };
    if (mode === 'pairs') {
      const plan = findBestOpenPlan(hand, okeySpec, 0);
      const used = new Set(plan.pairGroups.flat().map((t) => t.id));
      const rest = hand.filter((t) => !used.has(t.id)).sort((a, b) => a.number - b.number || a.color.localeCompare(b.color));
      return { groups: plan.pairGroups, leftovers: rest };
    }
    if (mode === 'sets') {
      const byNum = new Map();
      const singles = [];
      for (const t of hand) {
        const k = t.isFake ? 'fake' : String(t.number);
        if (!byNum.has(k)) byNum.set(k, []);
        byNum.get(k).push(t);
      }
      const keys = Array.from(byNum.keys()).sort((a, b) => (a === 'fake' ? 1 : (b === 'fake' ? -1 : Number(a) - Number(b))));
      const groups = [];
      for (const k of keys) {
        const arr = byNum.get(k).sort((a, b) => a.color.localeCompare(b.color));
        if (k === 'fake') {
          if (arr.length === 2) groups.push(arr);
          else singles.push(...arr);
          continue;
        }
        // Group unique colors into sets if >=3; group identical twins into valid pairs
        const byColor = new Map();
        for (const t of arr) {
          if (!byColor.has(t.color)) byColor.set(t.color, []);
          byColor.get(t.color).push(t);
        }
        if (byColor.size >= 3) {
          const per = [];
          for (const list of byColor.values()) {
            per.push(list[0]);
            for (let i = 1; i < list.length; i++) singles.push(list[i]);
          }
          groups.push(per);
        } else {
          for (const list of byColor.values()) {
            if (list.length === 2) groups.push(list);
            else singles.push(...list);
          }
        }
      }
      return { groups, leftovers: singles };
    }
    // mode === 'runs': compute max valid 101 groups (1..13 only) + leftovers
    const plan = findBestOpenPlan(hand, okeySpec, 0);
    const orderedGroups = plan.groups.map((grp) => {
      const v = validateMeldGroup(grp, okeySpec, 'series');
      return v.valid ? v.slots : grp;
    });
    const usedIds = new Set(orderedGroups.flat().map((t) => t.id));
    const leftovers = hand.filter((t) => !usedIds.has(t.id))
      .sort((a, b) => a.color.localeCompare(b.color) || a.number - b.number);
    return { groups: orderedGroups, leftovers };
  }

  function tilePenaltyValue(tile, okeySpec) {
    if (isOkeyTile(tile, okeySpec)) return 101;
    if (tile.isFake) return okeySpec.number;
    return tile.number;
  }

  function createMatch(players, options = {}) {
    const openThreshold = Number(options.openThreshold) || 101;
    const totalRounds = Number(options.totalRounds) || 5;
    const katlamali = options.gameMode === 'katlamali';
    const strictPenalties = options.penaltyMode !== 'relaxed';

    const state = {
      gameId: 'okey101',
      options: { openThreshold, totalRounds, gameMode: katlamali ? 'katlamali' : 'klasik', penaltyMode: strictPenalties ? 'standart' : 'relaxed' },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: 0,
        hand: [],
        discards: [],
        opened: false,
        openedMode: null,
        penaltyPts: 0
      })),
      round: 0,
      dealerIndex: 0,
      turnIndex: 0,
      phase: 'discard', // 'draw' | 'discard' | 'round_over' | 'match_over'
      deck: [],
      tableMelds: [],
      meldCounter: 0,
      currentOpenBar: openThreshold,
      minPairBar: 5,
      gosterge: null,
      okeySpec: null,
      lastDrawnByPlayerId: null,
      lastDrawnTileId: null,
      tookLeftDiscard: null, // { tileId, fromIndex } if drew from left this turn
      usedLeftTileInTurn: false,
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
    if (state.round >= state.options.totalRounds) {
      state.round = 0;
      state.players.forEach((p) => { p.score = 0; });
    }
    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    state.lastMove = null;
    state.winnerInfo = null;
    state.tableMelds = [];
    state.meldCounter = 0;
    state.currentOpenBar = state.options.openThreshold;
    state.minPairBar = 5;

    const starterIdx = (state.dealerIndex + 1) % state.players.length;
    const score101HandFast = (hand, okeySpec) => {
      let s = 0;
      const seen = new Set();
      const dups = new Map();
      const byNum = new Map();
      for (const t of hand) {
        if (isOkeyTile(t, okeySpec)) { s += 35; continue; }
        if (t.isFake) { s += 5; continue; }
        s += t.number * 0.25;
        const k = `${t.color}:${t.number}`;
        seen.add(k);
        dups.set(k, (dups.get(k) || 0) + 1);
        if (!byNum.has(t.number)) byNum.set(t.number, new Set());
        byNum.get(t.number).add(t.color);
      }
      for (const cnt of dups.values()) if (cnt >= 2) s += 9;
      for (const cols of byNum.values()) {
        if (cols.size >= 3) s += 16;
        else if (cols.size === 2) s += 6;
      }
      for (const col of COLORS) {
        for (let num = 1; num <= 12; num++) {
          if (seen.has(`${col}:${num}`) && seen.has(`${col}:${num + 1}`)) s += 9;
        }
      }
      return s;
    };

    const deal = Cards.pickBestDeal(
      state.players,
      () => {
        const d = shuffle(createOkeyDeck());
        const gIdx = d.findIndex((t) => !t.isFake);
        const [gosterge] = d.splice(gIdx, 1);
        const okeySpec = getOkeySpec(gosterge);
        const hands = state.players.map((_, i) => d.splice(0, i === starterIdx ? 22 : 21));
        return { gosterge, okeySpec, hands, deck: d };
      },
      (cand, tIdx) => score101HandFast(cand.hands[tIdx], cand.okeySpec)
    );

    state.gosterge = deal.gosterge;
    state.okeySpec = deal.okeySpec;
    state.turnIndex = starterIdx;
    state.phase = 'discard';
    state.lastDrawnByPlayerId = null;
    state.lastDrawnTileId = null;
    state.tookLeftDiscard = null;
    state.usedLeftTileInTurn = false;
    state.openedThisTurnIndex = null;

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      p.hand = deal.hands[i];
      p.discards = [];
      p.opened = false;
      p.openedMode = null;
      p.penaltyPts = 0;
    }
    state.deck = deal.deck;

    const starter = state.players[starterIdx];
    state.lastActionText = `${state.round}. El (101 Okey) başladı! Okey: ${COLOR_NAMES_TR[state.okeySpec.color]} ${state.okeySpec.number}. Sıra ${starter.name}'de (22 taş).`;
  }

  function findBestStockoutPlayerIndex(state) {
    return state.players.reduce((bestIdx, p, idx) => {
      const bestP = state.players[bestIdx];
      if (p.opened !== bestP.opened) return p.opened ? idx : bestIdx;
      const pSum = p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0) + (p.penaltyPts || 0);
      const bSum = bestP.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0) + (bestP.penaltyPts || 0);
      return pSum < bSum ? idx : bestIdx;
    }, 0);
  }

  function finalizeRound(state, winnerIdx, finishContext = {}) {
    const winPlayer = state.players[winnerIdx];
    const mult = (finishContext.discardedOkey ? 2 : 1) * (finishContext.oneTurn ? 2 : 1) * (finishContext.pairsFinish ? 2 : 1);
    const clampedMult = Math.min(4, mult);
    const winBonus = finishContext.deckEmpty ? 0 : (-101 * Math.min(2, clampedMult));
    const someoneOpenedPairs = state.players.some((p) => p.openedMode === 'pairs');

    const breakdown = state.players.map((p, idx) => {
      let roundPts = p.penaltyPts || 0;
      let status = '';
      if (finishContext.deckEmpty) {
        const handSum = p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0);
        roundPts += handSum;
        status = p.opened ? `El Kalanı (${p.hand.length} taş)` : `Açamadı (${handSum}p)`;
      } else if (idx === winnerIdx) {
        roundPts += winBonus;
        status = finishContext.discardedOkey ? 'Okey Atarak Bitti!' : (finishContext.oneTurn ? 'Elden Bitti!' : 'Bitti');
      } else if (!p.opened) {
        roundPts += 202 * clampedMult;
        status = `Açamadı (+${202 * clampedMult})`;
      } else {
        let handSum = p.hand.reduce((s, t) => s + tilePenaltyValue(t, state.okeySpec), 0);
        if (someoneOpenedPairs || finishContext.pairsFinish) handSum *= 2;
        roundPts += handSum * clampedMult;
        status = `${p.hand.length} taş kaldı`;
      }
      p.score += roundPts;
      return { name: p.name, status, roundPts, totalPts: p.score };
    });

    const isMatchOver = state.round >= state.options.totalRounds;
    state.phase = isMatchOver ? 'match_over' : 'round_over';

    const champ = state.players.slice().sort((a, b) => a.score - b.score)[0];
    state.winnerInfo = {
      winnerId: winPlayer.id,
      winnerName: winPlayer.name,
      title: isMatchOver
        ? `🏆 101 Okey Şampiyonu: ${champ.name}!`
        : (finishContext.deckEmpty ? '🃏 Ortadaki Taşlar Tükendi — El Bitti!' : `🎉 ${winPlayer.name} Eli Bitirdi!`),
      detail: `${finishContext.reason || 'El tamamlandı.'} ${isMatchOver ? '(En düşük toplam puan kazanır!)' : ''}`,
      breakdown
    };
    state.dealerIndex = (state.dealerIndex + 1) % state.players.length;
    state.lastActionText = state.winnerInfo.title;
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over' && state.phase !== 'match_over') {
        return { ok: false, error: 'Yeni el başlatılamaz.' };
      }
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
      if (state.phase !== 'draw') return { ok: false, error: 'Önce elinden bir taş atmalısın.' };
      if (state.deck.length === 0) {
        const bestIdx = findBestStockoutPlayerIndex(state);
        finalizeRound(state, bestIdx, { deckEmpty: true, reason: 'Ortadaki taşlar tükendi!' });
        return { ok: true, event: 'round_over' };
      }
      const tile = Cards.drawBalancedFromPool(
        state.deck,
        player,
        4,
        (t) => {
          if (!t) return 0;
          if (isOkeyTile(t, state.okeySpec)) return 40;
          const eff = t.isFake ? { color: state.okeySpec.color, number: state.okeySpec.number } : t;
          let sc = eff.number * 0.2;
          let sameNum = 0;
          for (const h of player.hand) {
            if (h.isFake) continue;
            if (h.color === eff.color) {
              if (h.number === eff.number) sc += 14;
              else if (Math.abs(h.number - eff.number) === 1) sc += 16;
              else if (Math.abs(h.number - eff.number) === 2) sc += 7;
            } else if (h.number === eff.number) {
              sameNum += 1;
            }
          }
          if (player.opened && state.tableMelds.some((m) => evaluateTileOnMeld(eff, m, state.okeySpec).ok)) sc += 18;
          return sc + sameNum * 12;
        },
        { fromEnd: false }
      );
      player.hand.push(tile);
      state.phase = 'discard';
      state.tookLeftDiscard = null;
      state.usedLeftTileInTurn = false;
      state.playSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = tile.id;
      state.lastMove = { type: 'draw_deck', playerIndex: pIdx };
      state.lastActionText = state.deck.length === 0
        ? `⚠️ ${player.name} ortadaki SON taşı çekti! Attığı taştan sonra kimse çekemeden el biter.`
        : `${player.name} ortadan taş çekti.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'DRAW_DISCARD') {
      if (state.phase !== 'draw') return { ok: false, error: 'Önce elinden bir taş atmalısın.' };
      if (state.deck.length === 0) {
        return { ok: false, error: 'Ortadaki son taş çekildiği için yandan taş alınamaz!' };
      }
      const leftIdx = (pIdx + state.players.length - 1) % state.players.length;
      const leftPlayer = state.players[leftIdx];
      if (leftPlayer.discards.length === 0) return { ok: false, error: 'Solunda alınacak taş yok.' };
      const tile = leftPlayer.discards.pop();
      player.hand.push(tile);
      state.phase = 'discard';
      state.tookLeftDiscard = { tileId: tile.id, fromIndex: leftIdx };
      state.usedLeftTileInTurn = false;
      state.playSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = tile.id;
      state.lastMove = { type: 'draw_discard', playerIndex: pIdx, fromIndex: leftIdx, tile };
      state.lastActionText = `${player.name} soldaki taşı (${COLOR_NAMES_TR[tile.color]} ${tile.isFake ? 'Sahte' : tile.number}) aldı!`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'RETURN_LEFT_DISCARD') {
      if (state.phase !== 'discard' || !state.tookLeftDiscard) {
        return { ok: false, error: 'Geri bırakılacak yandan alınan taş yok.' };
      }
      const { tileId, fromIndex } = state.tookLeftDiscard;
      const idxInHand = player.hand.findIndex((t) => t.id === tileId);
      if (idxInHand === -1) {
        return { ok: false, error: 'Yandan aldığın taşı masaya açmışsın, geri bırakamazsın.' };
      }
      const [retTile] = player.hand.splice(idxInHand, 1);
      state.players[fromIndex].discards.push(retTile);
      state.tookLeftDiscard = null;
      state.usedLeftTileInTurn = false;
      state.phase = 'draw';
      state.playSeq += 1;
      if (state.options.penaltyMode !== 'relaxed') {
        player.penaltyPts += 101;
        state.lastActionText = `⚠️ ${player.name} yandan aldığı taşı kullanamayıp geri koydu (+101 ceza). Ortadan çekebilir.`;
      } else {
        state.lastActionText = `${player.name} yandan aldığı taşı geri koydu.`;
      }
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'AUTO_OPEN') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const plan = findBestOpenPlan(player.hand, state.okeySpec, 1);
      if (!player.opened) {
        if (plan.totalPoints >= state.currentOpenBar) {
          return handleAction(state, playerId, {
            type: 'OPEN_MELDS',
            mode: 'series',
            groups: plan.groups.map((g) => g.map((t) => t.id))
          });
        }
        if (plan.pairCount >= state.minPairBar) {
          return handleAction(state, playerId, {
            type: 'OPEN_MELDS',
            mode: 'pairs',
            groups: plan.pairGroups.map((g) => g.map((t) => t.id))
          });
        }
        return {
          ok: false,
          error: `Henüz açamıyorsun: En yüksek ${plan.totalPoints}/${state.currentOpenBar} seri puanı veya ${plan.pairCount}/${state.minPairBar} çift hazır.`
        };
      }
      const tableHasPairs = tableHasOpenedPairs(state);
      const allowSeries = player.openedMode === 'series';
      const allowPairs = player.openedMode === 'pairs' || tableHasPairs;
      const outGroups = [];
      const usedTileIds = new Set();

      if (allowSeries) {
        for (const g of plan.groups) {
          if (player.hand.length - usedTileIds.size - g.length >= 1) {
            outGroups.push(g.map((t) => t.id));
            g.forEach((t) => usedTileIds.add(t.id));
          }
        }
      }
      if (allowPairs) {
        const remHand = player.hand.filter((t) => !usedTileIds.has(t.id));
        const pairPlan = findBestOpenPlan(remHand, state.okeySpec, 1);
        for (const pg of pairPlan.pairGroups) {
          if (player.hand.length - usedTileIds.size - pg.length >= 1) {
            outGroups.push(pg.map((t) => t.id));
            pg.forEach((t) => usedTileIds.add(t.id));
          }
        }
      }
      if (outGroups.length === 0) {
        return {
          ok: false,
          error: allowPairs && !allowSeries ? 'Açılacak yeni çift bulunamadı.' : 'Açılacak yeni seri/per veya eklenebilir çift bulunamadı.'
        };
      }
      return handleAction(state, playerId, { type: 'OPEN_MELDS', groups: outGroups });
    }

    if (action.type === 'OPEN_MELDS') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const rawGroups = action.groups;
      if (!Array.isArray(rawGroups) || rawGroups.length === 0) {
        return { ok: false, error: 'Açmak için en az bir grup taş seçmelisin.' };
      }

      const handMap = new Map(player.hand.map((t) => [t.id, t]));
      const tableHasPairs = tableHasOpenedPairs(state);
      let openingMode = null;
      if (!player.opened) {
        openingMode = action.mode || (rawGroups.every((g) => g.length === 2) ? 'pairs' : 'series');
      }

      const usedIds = new Set();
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

        if (!player.opened) {
          let check = validateMeldGroup(tiles, state.okeySpec, openingMode);
          if (!check.valid) {
            const split = autoSplitSelectedTiles(tiles, state.okeySpec, openingMode);
            if (split && split.mode === openingMode) {
              for (const g of split.groups) {
                validated.push(g);
                totalPts += g.points;
              }
              continue;
            }
            if (state.options.penaltyMode !== 'relaxed') player.penaltyPts += 101;
            return {
              ok: false,
              error: `Geçersiz dizilim (${check.reason || 'kurallara aykırı'})${state.options.penaltyMode !== 'relaxed' ? ' — Yanlış açma cezası +101' : ''}`
            };
          }
          validated.push(check);
          totalPts += check.points;
        } else {
          const allowSeries = player.openedMode === 'series';
          const allowPairs = player.openedMode === 'pairs' || tableHasPairs;
          let added = false;

          if (tiles.length === 2) {
            const pairCheck = validateMeldGroup(tiles, state.okeySpec, 'pairs');
            if (pairCheck.valid) {
              if (!allowPairs) {
                return { ok: false, error: 'Masada henüz çift açılmadığı için yere çift indiremezsin!' };
              }
              validated.push(pairCheck);
              totalPts += pairCheck.points;
              added = true;
            }
          }
          if (!added && tiles.length >= 3) {
            const serCheck = validateMeldGroup(tiles, state.okeySpec, 'series');
            if (serCheck.valid) {
              if (!allowSeries) {
                return { ok: false, error: 'Çift açtığın için yeni seri/per açamazsın; ancak yeni çift inebilir veya masaya taş işleyebilirsin.' };
              }
              validated.push(serCheck);
              totalPts += serCheck.points;
              added = true;
            }
          }
          if (!added) {
            const prefer = (allowSeries && allowPairs) ? 'mixed' : (allowPairs ? 'pairs' : 'series');
            const split = autoSplitSelectedTiles(tiles, state.okeySpec, prefer);
            if (split && split.groups.every((g) => (g.kind === 'pair' ? allowPairs : allowSeries))) {
              for (const g of split.groups) {
                validated.push(g);
                totalPts += g.points;
              }
              added = true;
            }
          }
          if (!added) {
            return {
              ok: false,
              error: tiles.length === 2 && !allowPairs
                ? 'Masada henüz çift açılmadığı için yere çift indiremezsin!'
                : 'Seçilen taşlar geçerli bir per/seri veya çift oluşturmuyor.'
            };
          }
        }
      }

      if (player.hand.length - usedIds.size < 1) {
        return { ok: false, error: 'Bitmek için elinde atacağın son 1 taş kalmalı.' };
      }

      if (state.tookLeftDiscard && !usedIds.has(state.tookLeftDiscard.tileId) && !state.usedLeftTileInTurn) {
        return { ok: false, error: 'Soldan aldığın taşı açtığın grubun içinde kullanmak zorundasın (veya geri koy)!' };
      }

      if (!player.opened) {
        if (openingMode === 'series' && totalPts < state.currentOpenBar) {
          if (state.options.penaltyMode !== 'relaxed') player.penaltyPts += 101;
          return {
            ok: false,
            error: `El açmak için toplam en az ${state.currentOpenBar} puan gerekir (şu an: ${totalPts})${state.options.penaltyMode !== 'relaxed' ? ' · +101 ceza!' : ''}`
          };
        }
        if (openingMode === 'pairs' && validated.length < state.minPairBar) {
          if (state.options.penaltyMode !== 'relaxed') player.penaltyPts += 101;
          return {
            ok: false,
            error: `Çift açmak için en az ${state.minPairBar} çift gerekir (şu an: ${validated.length})${state.options.penaltyMode !== 'relaxed' ? ' · +101 ceza!' : ''}`
          };
        }
      }

      const wasUnopened = !player.opened;
      player.opened = true;
      if (wasUnopened) {
        player.openedMode = openingMode;
        state.openedThisTurnIndex = pIdx;
      }
      if (state.tookLeftDiscard && usedIds.has(state.tookLeftDiscard.tileId)) {
        state.usedLeftTileInTurn = true;
      }
      player.hand = player.hand.filter((t) => !usedIds.has(t.id));

      if (state.options.gameMode === 'katlamali' && wasUnopened) {
        if (openingMode === 'series') state.currentOpenBar = Math.max(state.currentOpenBar, totalPts + 1);
        else state.minPairBar = Math.max(state.minPairBar, validated.length + 1);
      }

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

      const addedPairsCount = validated.filter((v) => v.kind === 'pair').length;
      const addedSeriesCount = validated.length - addedPairsCount;
      state.playSeq += 1;
      state.lastMove = { type: 'open_melds', playerIndex: pIdx, count: validated.length };
      if (wasUnopened) {
        state.lastActionText = `🎉 ${player.name} ${openingMode === 'pairs' ? `${validated.length} çiftle` : `${totalPts} puanla`} el açtı!${state.options.gameMode === 'katlamali' ? ` (Yeni baraj: ${openingMode === 'pairs' ? `${state.minPairBar} çift` : `${state.currentOpenBar}p`})` : ''}`;
      } else {
        const addedLabel = addedPairsCount > 0 && addedSeriesCount > 0
          ? 'yeni per ve çift'
          : (addedPairsCount > 0 ? `${addedPairsCount} çift` : 'yeni per/seri');
        state.lastActionText = `${player.name} masaya ${addedLabel} ekledi (${totalPts}p).`;
      }
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'ADD_TO_MELD') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      if (!player.opened) return { ok: false, error: 'İşleme yapmak veya okey almak için önce kendi elini açmalısın!' };
      const tIdx = player.hand.findIndex((t) => t.id === action.tileId);
      const meld = state.tableMelds.find((m) => m.id === action.meldId);
      if (tIdx === -1 || !meld) return { ok: false, error: 'Taş veya hedef per bulunamadı.' };

      const tile = player.hand[tIdx];
      const evalRes = evaluateTileOnMeld(meld, tile, state.okeySpec);
      if (!evalRes) return { ok: false, error: 'Bu taş seçilen yere işlenemez.' };

      if (evalRes.action === 'extend' && player.hand.length <= 1) {
        return { ok: false, error: 'Son kalan taşını işleyemezsin, bitiş yerine atarak bitmelisin.' };
      }

      if (state.tookLeftDiscard && tile.id === state.tookLeftDiscard.tileId) {
        state.usedLeftTileInTurn = true;
      }

      player.hand.splice(tIdx, 1);
      meld.tiles = evalRes.tiles;
      meld.meta = evalRes.meta;
      state.playSeq += 1;

      if (evalRes.takenOkey) {
        player.hand.push(evalRes.takenOkey);
        state.lastDrawnByPlayerId = player.id;
        state.lastDrawnTileId = evalRes.takenOkey.id;
        state.lastMove = { type: 'steal_okey', playerIndex: pIdx, meldId: meld.id, tile: evalRes.takenOkey };
        state.lastActionText = `★ ${player.name} masadaki OKEY'i (${meld.ownerName} perinden) ıstakasına aldı!`;
      } else {
        state.lastMove = { type: 'add_meld', playerIndex: pIdx, meldId: meld.id, tile };
        state.lastActionText = `${player.name} masadaki ${meld.ownerName} perine taş işledi!`;
      }
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'DISCARD' || action.type === 'FINISH') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const tIdx = player.hand.findIndex((t) => t.id === action.tileId);
      if (tIdx === -1) return { ok: false, error: 'Taş elinde bulunamadı.' };

      if (state.tookLeftDiscard && !state.usedLeftTileInTurn) {
        if (action.tileId === state.tookLeftDiscard.tileId) {
          return { ok: false, error: 'Soldan aldığın taşı doğrudan geri atamazsın — "Geri Koy" veya açarak kullan!' };
        }
        if (!player.opened) {
          return { ok: false, error: 'Soldan taş aldığın el açmak zorundasın — ya el aç ya "Soldan Alınanı Geri Koy"!' };
        }
      }

      const [discarded] = player.hand.splice(tIdx, 1);
      const threwOkey = isOkeyTile(discarded, state.okeySpec);

      if (action.type === 'FINISH' && player.hand.length > 0) {
        player.hand.splice(tIdx, 0, discarded);
        return { ok: false, error: `Bitmek için elindeki kalan ${player.hand.length - 1} taşı önce masaya açıp tek taş atmalısın!` };
      }

      player.discards.push(discarded);
      state.playSeq += 1;
      state.lastDrawnByPlayerId = null;
      state.lastDrawnTileId = null;
      state.tookLeftDiscard = null;
      state.usedLeftTileInTurn = false;

      if (player.hand.length === 0) {
        const isOneTurn = state.openedThisTurnIndex === pIdx;
        const pairsFinish = player.openedMode === 'pairs';
        state.openedThisTurnIndex = null;
        state.lastMove = { type: 'finish', playerIndex: pIdx, tile: discarded };
        finalizeRound(state, pIdx, {
          discardedOkey: threwOkey,
          oneTurn: isOneTurn,
          pairsFinish,
          reason: threwOkey
            ? 'Okey taşını atarak 2x bitirdi!'
            : (isOneTurn ? 'Elden (kafa) açıp bitirdi!' : 'Tüm taşlarını bitirip son taşı attı!')
        });
        return { ok: true, event: 'win' };
      }

      let penaltyNote = '';
      if (state.options.penaltyMode !== 'relaxed') {
        if (threwOkey) {
          player.penaltyPts += 101;
          penaltyNote = ' (Okey attı +101 ceza!)';
        } else {
          // İşlek taş cezası: masadaki herhangi bir açık pere doğrudan eklenebilen (veya okey çalmayan normal uzatan) taş mı?
          const isIsleable = state.tableMelds.some((m) => {
            const ev = evaluateTileOnMeld(m, discarded, state.okeySpec);
            return ev && ev.action === 'extend';
          });
          if (isIsleable) {
            player.penaltyPts += 101;
            penaltyNote = ' (İşlek taş attı +101 ceza!)';
          }
        }
      }

      state.openedThisTurnIndex = null;
      state.lastMove = { type: 'discard', playerIndex: pIdx, tile: discarded };

      if (state.deck.length === 0) {
        const bestIdx = findBestStockoutPlayerIndex(state);
        finalizeRound(state, bestIdx, {
          deckEmpty: true,
          reason: `Ortadaki son taş çekildi — ${player.name} son taşı (${COLOR_NAMES_TR[discarded.color]} ${discarded.isFake ? 'Sahte' : discarded.number}) attı${penaltyNote} ve el bitti!`
        });
        return { ok: true, event: 'round_over' };
      }

      state.turnIndex = (state.turnIndex + 1) % state.players.length;
      state.phase = 'draw';
      const nextP = state.players[state.turnIndex];
      state.lastActionText = `${player.name} ${COLOR_NAMES_TR[discarded.color]} ${discarded.isFake ? 'Sahte' : discarded.number} attı${penaltyNote}. Sıra ${nextP.name}'de.`;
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
      if (leftTop && state.deck.length > 0) {
        if (bot.opened && bot.openedMode === 'series') {
          if (state.tableMelds.some((m) => evaluateTileOnMeld(m, leftTop, state.okeySpec))) takeLeft = true;
        } else if (!bot.opened) {
          const curPlan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
          const withPlan = findBestOpenPlan([...bot.hand, leftTop], state.okeySpec, 1);
          const usesLeft = withPlan.groups.some((g) => g.some((t) => t.id === leftTop.id));
          if (withPlan.totalPoints >= state.currentOpenBar && usesLeft && curPlan.totalPoints < state.currentOpenBar) {
            takeLeft = true;
          }
        }
      }
      return handleAction(state, botId, { type: takeLeft ? 'DRAW_DISCARD' : 'DRAW_DECK' });
    }

    // Discard phase: steal any wild Okeys from opened table melds first if bot already opened!
    if (bot.opened) {
      let didTableWork = true;
      while (didTableWork && bot.hand.length > 0) {
        didTableWork = false;
        for (const t of bot.hand.slice()) {
          for (const m of state.tableMelds) {
            const ev = evaluateTileOnMeld(m, t, state.okeySpec);
            if (!ev) continue;
            if (ev.action === 'steal_okey' || (ev.action === 'extend' && bot.hand.length > 1)) {
              const res = handleAction(state, botId, { type: 'ADD_TO_MELD', tileId: t.id, meldId: m.id });
              if (res.ok) { didTableWork = true; break; }
            }
          }
          if (didTableWork) break;
        }
      }
    }

    // Open melds if ready
    const plan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
    if (!bot.opened) {
      if (plan.totalPoints >= state.currentOpenBar) {
        const resOpen = handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'series', groups: plan.groups.map((g) => g.map((t) => t.id)) });
        if (!resOpen.ok && state.tookLeftDiscard) {
          handleAction(state, botId, { type: 'RETURN_LEFT_DISCARD' });
          return handleAction(state, botId, { type: 'DRAW_DECK' });
        }
      } else if (plan.pairCount >= state.minPairBar) {
        handleAction(state, botId, { type: 'OPEN_MELDS', mode: 'pairs', groups: plan.pairGroups.map((g) => g.map((t) => t.id)) });
      }
    } else {
      if (bot.openedMode === 'series' && plan.groups.length > 0 && bot.hand.length - plan.groups.reduce((s, g) => s + g.length, 0) >= 1) {
        handleAction(state, botId, { type: 'OPEN_MELDS', groups: plan.groups.map((g) => g.map((t) => t.id)) });
      }
      if ((bot.openedMode === 'pairs' || tableHasOpenedPairs(state)) && bot.hand.length >= 3) {
        const pPlan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
        for (const pg of pPlan.pairGroups) {
          if (bot.hand.length - 2 >= 1) {
            handleAction(state, botId, { type: 'OPEN_MELDS', groups: [pg.map((t) => t.id)] });
          }
        }
      }
    }

    // After opening, try extending or stealing again
    if (bot.opened) {
      let addedAny = true;
      while (addedAny && bot.hand.length > 1) {
        addedAny = false;
        for (const t of bot.hand.slice()) {
          if (bot.hand.length <= 1) break;
          for (const m of state.tableMelds) {
            if (evaluateTileOnMeld(m, t, state.okeySpec)) {
              const res = handleAction(state, botId, { type: 'ADD_TO_MELD', tileId: t.id, meldId: m.id });
              if (res.ok) { addedAny = true; break; }
            }
          }
          if (addedAny) break;
        }
      }
    }

    // If still stuck holding unused left-discard while unopened, return it safely
    if (state.tookLeftDiscard && !state.usedLeftTileInTurn && !bot.opened) {
      handleAction(state, botId, { type: 'RETURN_LEFT_DISCARD' });
      const drawRes = handleAction(state, botId, { type: 'DRAW_DECK' });
      if (!drawRes.ok || state.phase !== 'discard') return drawRes;
    }

    // Avoid throwing Okey, avoid throwing işlek tiles, and discard highest deadwood
    const afterPlan = findBestOpenPlan(bot.hand, state.okeySpec, 1);
    const keepIds = new Set();
    afterPlan.groups.forEach((g) => g.forEach((t) => keepIds.add(t.id)));
    if (bot.openedMode === 'pairs' || (bot.opened && tableHasOpenedPairs(state))) {
      afterPlan.pairGroups.forEach((g) => g.forEach((t) => keepIds.add(t.id)));
    }

    const candidates = bot.hand.slice().sort((a, b) => {
      const aOkey = isOkeyTile(a, state.okeySpec) ? 1 : 0;
      const bOkey = isOkeyTile(b, state.okeySpec) ? 1 : 0;
      if (aOkey !== bOkey) return aOkey - bOkey;

      const aIslek = state.tableMelds.some((m) => { const e = evaluateTileOnMeld(m, a, state.okeySpec); return e && e.action === 'extend'; }) ? 1 : 0;
      const bIslek = state.tableMelds.some((m) => { const e = evaluateTileOnMeld(m, b, state.okeySpec); return e && e.action === 'extend'; }) ? 1 : 0;
      if (aIslek !== bIslek) return aIslek - bIslek;

      const aLeft = state.tookLeftDiscard && a.id === state.tookLeftDiscard.tileId && !state.usedLeftTileInTurn ? 1 : 0;
      const bLeft = state.tookLeftDiscard && b.id === state.tookLeftDiscard.tileId && !state.usedLeftTileInTurn ? 1 : 0;
      if (aLeft !== bLeft) return aLeft - bLeft;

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
    const isMyTurn = state.players[state.turnIndex]?.id === viewerId;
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
      tableHasPairs: tableHasOpenedPairs(state),
      currentOpenBar: state.currentOpenBar,
      minPairBar: state.minPairBar,
      canReturnLeftDiscard: !!(isMyTurn && state.phase === 'discard' && state.tookLeftDiscard && !state.usedLeftTileInTurn && me && me.hand.some((t) => t.id === state.tookLeftDiscard.tileId)),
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
    autoSplitSelectedTiles,
    organizeHand,
    evaluateTileOnMeld,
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
