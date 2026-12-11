(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  const COLORS = ['red', 'black', 'blue', 'yellow'];
  const COLOR_LABELS_TR = {
    red: 'Kırmızı',
    black: 'Siyah',
    blue: 'Mavi',
    yellow: 'Sarı',
    fake: 'Sahte Okey'
  };

  function createOkeyDeck() {
    const tiles = [];
    for (let copy = 0; copy < 2; copy++) {
      for (const color of COLORS) {
        for (let num = 1; num <= 13; num++) {
          tiles.push({
            id: `${copy}-${color}-${num}`,
            color,
            number: num,
            isFake: false
          });
        }
      }
    }
    tiles.push({ id: 'fake-0', color: 'fake', number: 0, isFake: true });
    tiles.push({ id: 'fake-1', color: 'fake', number: 0, isFake: true });
    return tiles;
  }

  function getOkeySpec(gosterge) {
    return {
      color: gosterge.color,
      number: gosterge.number === 13 ? 1 : gosterge.number + 1
    };
  }

  function isOkeyTile(tile, okeySpec) {
    return !tile.isFake && tile.color === okeySpec.color && tile.number === okeySpec.number;
  }

  function effectiveValues(tile, okeySpec) {
    if (isOkeyTile(tile, okeySpec)) {
      return { wild: true, color: okeySpec.color, number: okeySpec.number };
    }
    if (tile.isFake) {
      return { wild: false, color: okeySpec.color, number: okeySpec.number };
    }
    return { wild: false, color: tile.color, number: tile.number };
  }

  // Exact backtracking validator for 14 tiles (Normal melds or 7 pairs)
  function validateWinningHand(tiles, okeySpec) {
    if (!tiles || tiles.length !== 14) {
      return { valid: false, reason: 'Bitmek için elinde 14 taş kalmalı (15. taşı ortaya at).' };
    }

    let wildCount = 0;
    const wildTiles = [];
    const normals = [];
    const buckets = COLORS.map(() => Array.from({ length: 14 }, () => []));
    for (const t of tiles) {
      const eff = effectiveValues(t, okeySpec);
      if (eff.wild) {
        wildCount++;
        wildTiles.push(t);
      } else {
        normals.push({ color: eff.color, number: eff.number, tile: t });
        buckets[COLORS.indexOf(eff.color)][eff.number].push(t);
      }
    }

    // 1) Check Çifte (7 pairs)
    const countMap = new Map();
    for (const n of normals) {
      const k = `${n.color}:${n.number}`;
      if (!countMap.has(k)) countMap.set(k, []);
      countMap.get(k).push(n.tile);
    }
    let unpaired = 0;
    for (const arr of countMap.values()) {
      if (arr.length % 2 === 1) unpaired++;
    }
    if (unpaired <= wildCount && (wildCount - unpaired) % 2 === 0) {
      const cifteGroups = [];
      const wPool = wildTiles.slice();
      for (const arr of countMap.values()) {
        for (let i = 0; i + 1 < arr.length; i += 2) {
          cifteGroups.push([arr[i], arr[i + 1]]);
        }
        if (arr.length % 2 === 1 && wPool.length > 0) {
          cifteGroups.push([arr[arr.length - 1], wPool.pop()]);
        }
      }
      while (wPool.length >= 2) {
        cifteGroups.push([wPool.pop(), wPool.pop()]);
      }
      return { valid: true, type: 'cifte', label: 'Çifte Bitti (7 Çift)!', groups: cifteGroups };
    }

    // 2) Normal partition: build indexed counts by color (0..3) & number (1..13)
    const grid = COLORS.map(() => new Array(14).fill(0));
    for (const n of normals) {
      grid[COLORS.indexOf(n.color)][n.number]++;
    }

    function totalRemaining() {
      let sum = 0;
      for (let c = 0; c < 4; c++) {
        for (let num = 1; num <= 13; num++) sum += grid[c][num];
      }
      return sum;
    }

    function firstTile() {
      for (let c = 0; c < 4; c++) {
        for (let num = 1; num <= 13; num++) {
          if (grid[c][num] > 0) return { c, num };
        }
      }
      return null;
    }

    const solutionPlan = [];

    function solve(wildsLeft) {
      const first = firstTile();
      if (!first) {
        return wildsLeft === 0;
      }

      const rem = totalRemaining();
      if (rem + wildsLeft < 3) return false;

      const { c, num } = first;

      // Option A: Same-number distinct-color group of size 3 or 4 containing (c, num)
      const availColors = [];
      for (let col = 0; col < 4; col++) {
        if (col !== c && grid[col][num] > 0) availColors.push(col);
      }

      for (let targetSize = 3; targetSize <= 4; targetSize++) {
        const neededOthers = targetSize - 1;
        // Enumerate subsets of availColors of size <= neededOthers
        const subsets = [];
        const maxTake = Math.min(availColors.length, neededOthers);
        function genSubsets(idx, chosen) {
          const wNeeded = neededOthers - chosen.length;
          if (wNeeded <= wildsLeft) subsets.push({ chosen: chosen.slice(), wNeeded });
          if (chosen.length === maxTake || idx >= availColors.length) return;
          chosen.push(availColors[idx]);
          genSubsets(idx + 1, chosen);
          chosen.pop();
          genSubsets(idx + 1, chosen);
        }
        genSubsets(0, []);

        for (const sub of subsets) {
          grid[c][num]--;
          for (const col of sub.chosen) grid[col][num]--;
          const ok = solve(wildsLeft - sub.wNeeded);
          grid[c][num]++;
          for (const col of sub.chosen) grid[col][num]++;
          if (ok) {
            const items = [{ c, num }, ...sub.chosen.map((col) => ({ c: col, num }))];
            for (let w = 0; w < sub.wNeeded; w++) items.push('wild');
            solutionPlan.push(items);
            return true;
          }
        }
      }

      // Option B: Same-color consecutive run of length >= 3 containing (c, num)
      // Valid sequences are slices of [1..13, 1] (length 14, max run length 13)
      const seq = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1];
      const positions = [];
      for (let i = 0; i < seq.length; i++) {
        if (seq[i] === num) positions.push(i);
      }

      const triedSlices = new Set();
      for (const anchor of positions) {
        for (let start = 0; start <= anchor; start++) {
          for (let end = Math.max(anchor, start + 2); end < seq.length; end++) {
            const len = end - start + 1;
            if (len > 13) continue; // Cannot include both 1s
            const key = `${start}-${end}`;
            if (triedSlices.has(key)) continue;
            triedSlices.add(key);

            let wNeeded = 0;
            const takeNums = [];
            const seqSlots = [];
            for (let k = start; k <= end; k++) {
              const val = seq[k];
              if (grid[c][val] > 0) {
                takeNums.push(val);
                seqSlots.push({ c, num: val });
              } else {
                wNeeded++;
                seqSlots.push('wild');
              }
            }
            if (wNeeded <= wildsLeft) {
              for (const val of takeNums) grid[c][val]--;
              const ok = solve(wildsLeft - wNeeded);
              for (const val of takeNums) grid[c][val]++;
              if (ok) {
                solutionPlan.push(seqSlots);
                return true;
              }
            }
          }
        }
      }

      return false;
    }

    if (solve(wildCount)) {
      const wPool = wildTiles.slice();
      const groups = solutionPlan.reverse().map((meld) =>
        meld.map((slot) => (slot === 'wild' ? wPool.pop() : buckets[slot.c][slot.num].pop()))
      );
      return { valid: true, type: 'normal', label: 'Normal Bitti!', groups };
    }
    return { valid: false, reason: 'Taşların geçerli 3+ seri veya per gruplarına ayrılmıyor.' };
  }

  // Greedy rack organizer for UI & bot helper
  function organizeHandByRuns(tiles, okeySpec) {
    const remaining = tiles.slice();
    const okeys = [];
    for (let i = remaining.length - 1; i >= 0; i--) {
      if (isOkeyTile(remaining[i], okeySpec)) {
        okeys.push(remaining.splice(i, 1)[0]);
      }
    }

    const groups = [];
    // Extract runs per color first
    for (const color of COLORS) {
      const ofColor = remaining
        .filter((t) => effectiveValues(t, okeySpec).color === color)
        .sort((a, b) => effectiveValues(a, okeySpec).number - effectiveValues(b, okeySpec).number);

      // Deduplicate by number for run extraction
      let changed = true;
      while (changed) {
        changed = false;
        const byNum = new Map();
        for (const t of ofColor) {
          const n = effectiveValues(t, okeySpec).number;
          if (!byNum.has(n)) byNum.set(n, t);
        }
        let bestRun = [];
        for (let start = 1; start <= 12; start++) {
          const run = [];
          for (let n = start; n <= 13; n++) {
            if (byNum.has(n)) run.push(byNum.get(n));
            else break;
          }
          if (run.length > 0 && run[run.length - 1].number === 13 && byNum.has(1) && start > 1) {
            run.push(byNum.get(1));
          }
          if (run.length >= 3 && run.length > bestRun.length) {
            bestRun = run;
          }
        }
        if (bestRun.length >= 3) {
          groups.push(bestRun);
          for (const used of bestRun) {
            const idx1 = ofColor.indexOf(used);
            if (idx1 >= 0) ofColor.splice(idx1, 1);
            const idx2 = remaining.indexOf(used);
            if (idx2 >= 0) remaining.splice(idx2, 1);
          }
          changed = true;
        }
      }
    }

    // Extract same-number groups
    for (let num = 1; num <= 13; num++) {
      const byColor = new Map();
      for (const t of remaining) {
        const eff = effectiveValues(t, okeySpec);
        if (eff.number === num && !byColor.has(eff.color)) {
          byColor.set(eff.color, t);
        }
      }
      if (byColor.size >= 3) {
        const grp = Array.from(byColor.values());
        groups.push(grp);
        for (const used of grp) {
          const idx = remaining.indexOf(used);
          if (idx >= 0) remaining.splice(idx, 1);
        }
      }
    }

    // Sort remaining nicely
    remaining.sort((a, b) => {
      const ea = effectiveValues(a, okeySpec);
      const eb = effectiveValues(b, okeySpec);
      if (ea.color !== eb.color) return COLORS.indexOf(ea.color) - COLORS.indexOf(eb.color);
      return ea.number - eb.number;
    });

    return { groups, leftovers: remaining, okeys };
  }

  function scoreHandWaste(tiles, okeySpec) {
    const org = organizeHandByRuns(tiles, okeySpec);
    return org.leftovers.length - org.okeys.length * 2;
  }

  function createMatch(players, options = {}) {
    const startPoints = Number(options.startPoints) || 20;
    const state = {
      gameId: 'okey',
      options: { startPoints },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: startPoints,
        hand: [],
        discardPile: [],
        showedIndicator: false
      })),
      round: 0,
      dealerIndex: 0,
      turnIndex: 0,
      phase: 'discard', // 'draw' | 'discard' | 'round_over' | 'match_over'
      deck: [],
      gosterge: null,
      okeySpec: null,
      dealSeq: 0,
      actionSeq: 0,
      lastMove: null,
      lastDrawnByPlayerId: null,
      lastDrawnTileId: null,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function scoreOkeyHandFast(hand, okeySpec) {
    let s = 0;
    const seen = new Set();
    const numColors = new Map();
    for (const t of hand) {
      if (isOkeyTile(t, okeySpec)) { s += 34; continue; }
      if (t.isFake) { s += 4; continue; }
      const key = `${t.color}:${t.number}`;
      if (seen.has(key)) s += 6;
      seen.add(key);
      if (!numColors.has(t.number)) numColors.set(t.number, new Set());
      numColors.get(t.number).add(t.color);
    }
    for (const cols of numColors.values()) {
      if (cols.size >= 3) s += 16;
      else if (cols.size === 2) s += 6;
    }
    for (const col of COLORS) {
      for (let num = 1; num <= 12; num++) {
        if (seen.has(`${col}:${num}`) && seen.has(`${col}:${num + 1}`)) s += 8;
      }
      if (seen.has(`${col}:12`) && seen.has(`${col}:13`) && seen.has(`${col}:1`)) s += 8;
    }
    return s;
  }

  function scoreOkeyDrawTile(hand, tile, okeySpec) {
    if (!tile) return 0;
    if (isOkeyTile(tile, okeySpec)) return 40;
    if (tile.isFake) tile = { color: okeySpec.color, number: okeySpec.number, isFake: false };
    let s = 0;
    let sameNum = 0;
    for (const h of hand) {
      if (h.isFake) continue;
      if (h.color === tile.color) {
        const diff = Math.abs(h.number - tile.number);
        if (diff === 1 || (h.number === 13 && tile.number === 1) || (h.number === 1 && tile.number === 13)) s += 18;
        else if (diff === 2) s += 7;
      } else if (h.number === tile.number) {
        sameNum += 1;
      }
    }
    return s + sameNum * 12;
  }

  function startRound(state) {
    state.round += 1;
    state.dealSeq += 1;
    state.actionSeq += 1;
    state.lastMove = { seq: state.actionSeq, type: 'deal', playerIndex: 0 };
    state.lastDrawnByPlayerId = null;
    state.lastDrawnTileId = null;

    const starter = (state.dealerIndex + 1) % state.players.length;
    const deal = Cards.pickBestDeal(
      state.players,
      () => {
        const deck = Cards.shuffle(createOkeyDeck());
        const gIdx = deck.findIndex((t) => !t.isFake);
        const [gosterge] = deck.splice(gIdx, 1);
        const okeySpec = getOkeySpec(gosterge);
        const hands = state.players.map((_, i) => deck.splice(0, i === starter ? 15 : 14));
        return { gosterge, okeySpec, hands, deck };
      },
      (cand, tIdx) => scoreOkeyHandFast(cand.hands[tIdx], cand.okeySpec)
    );

    const { gosterge, okeySpec, hands, deck } = deal;
    state.gosterge = gosterge;
    state.okeySpec = okeySpec;
    state.winnerInfo = null;

    for (let i = 0; i < state.players.length; i++) {
      state.players[i].hand = hands[i];
      state.players[i].discardPile = [];
      state.players[i].showedIndicator = false;
    }

    state.deck = deck;
    state.turnIndex = starter;
    state.phase = 'discard'; // Starter has 15 tiles, discards 1 first
    state.lastActionText = `${state.round}. El başladı! Gösterge ${COLOR_LABELS_TR[gosterge.color]} ${gosterge.number}, Okey ${COLOR_LABELS_TR[okeySpec.color]} ${okeySpec.number}.`;
  }

  function replenishDeckIfNeeded(state) {
    if (state.deck.length > 0) return true;
    const recycled = [];
    for (const p of state.players) {
      if (p.discardPile.length > 1) {
        const top = p.discardPile[p.discardPile.length - 1];
        recycled.push(...p.discardPile.slice(0, -1));
        p.discardPile = [top];
      }
    }
    if (recycled.length === 0) return false;
    state.deck = Cards.shuffle(recycled);
    return true;
  }

  function leftPlayerIndex(state, playerIndex) {
    const n = state.players.length;
    return (playerIndex - 1 + n) % n;
  }

  function handleAction(state, playerId, action) {
    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu masada değil.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'El henüz bitmedi.' };
      state.dealerIndex = (state.dealerIndex + 1) % state.players.length;
      startRound(state);
      return { ok: true, event: 'new_round' };
    }

    if (state.phase === 'round_over' || state.phase === 'match_over') {
      return { ok: false, error: 'El sona erdi.' };
    }

    if (state.turnIndex !== pIdx) {
      return { ok: false, error: 'Sıra sende değil.' };
    }

    const player = state.players[pIdx];

    if (action.type === 'SHOW_INDICATOR') {
      if (state.phase !== 'discard' || player.showedIndicator) {
        return { ok: false, error: 'Şu an gösterge gösteremezsin.' };
      }
      const hasDup = player.hand.some(
        (t) => !t.isFake && t.color === state.gosterge.color && t.number === state.gosterge.number
      );
      if (!hasDup) {
        return { ok: false, error: 'Elinde gösterge taşının eşi yok.' };
      }
      player.showedIndicator = true;
      for (const other of state.players) {
        if (other.id !== player.id) other.score = Math.max(0, other.score - 1);
      }
      state.lastActionText = `${player.name} Gösterge yaptı! Rakiplerden 1 puan düştü.`;
      return { ok: true, event: 'indicator' };
    }

    if (action.type === 'DRAW_DECK') {
      if (state.phase !== 'draw') return { ok: false, error: 'Önce taş atmalısın.' };
      if (!replenishDeckIfNeeded(state)) {
        state.phase = 'round_over';
        state.winnerInfo = {
          draw: true,
          title: 'Taşlar Bitti — Berabere!',
          detail: 'Ortada çekilecek taş kalmadığı için el berabere bitti.'
        };
        return { ok: true, event: 'round_over' };
      }
      const drawn = Cards.drawBalancedFromPool(
        state.deck,
        player,
        3,
        (t) => scoreOkeyDrawTile(player.hand, t, state.okeySpec),
        { fromEnd: true }
      );
      player.hand.push(drawn);
      state.phase = 'discard';
      state.actionSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = drawn.id;
      state.lastMove = { seq: state.actionSeq, type: 'draw_deck', playerIndex: pIdx, playerName: player.name };
      state.lastActionText = `${player.name} ortadan taş çekti.`;
      return { ok: true, event: 'draw' };
    }

    if (action.type === 'DRAW_DISCARD') {
      if (state.phase !== 'draw') return { ok: false, error: 'Şu an taş çekemezsin.' };
      const prevIdx = leftPlayerIndex(state, pIdx);
      const prevPlayer = state.players[prevIdx];
      if (prevPlayer.discardPile.length === 0) {
        return { ok: false, error: 'Solundaki oyuncunun attığı taş yok.' };
      }
      const taken = prevPlayer.discardPile.pop();
      player.hand.push(taken);
      state.phase = 'discard';
      state.actionSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnTileId = taken.id;
      state.lastMove = {
        seq: state.actionSeq,
        type: 'draw_discard',
        playerIndex: pIdx,
        fromIndex: prevIdx,
        playerName: player.name,
        tile: taken
      };
      state.lastActionText = `${player.name}, ${prevPlayer.name} adlı oyuncunun attığı taşı aldı.`;
      return { ok: true, event: 'draw' };
    }

    if (action.type === 'DISCARD') {
      if (state.phase !== 'discard') return { ok: false, error: 'Önce taş çekmelisin.' };
      const idx = player.hand.findIndex((t) => t.id === action.tileId);
      if (idx === -1) return { ok: false, error: 'Seçilen taş elinde bulunamadı.' };
      const [thrown] = player.hand.splice(idx, 1);
      player.discardPile.push(thrown);
      state.turnIndex = (state.turnIndex + 1) % state.players.length;
      state.phase = 'draw';
      state.actionSeq += 1;
      state.lastDrawnByPlayerId = null;
      state.lastDrawnTileId = null;
      state.lastMove = {
        seq: state.actionSeq,
        type: 'discard',
        playerIndex: pIdx,
        playerName: player.name,
        tile: thrown
      };
      state.lastActionText = `${player.name}, ${COLOR_LABELS_TR[thrown.color]} ${thrown.isFake ? '' : thrown.number} attı.`;
      return { ok: true, event: 'discard' };
    }

    if (action.type === 'FINISH') {
      if (state.phase !== 'discard') return { ok: false, error: 'Bitmek için 15 taşla taş atma aşamasında olmalısın.' };
      const idx = player.hand.findIndex((t) => t.id === action.tileId);
      if (idx === -1) return { ok: false, error: 'Bitmek için atılacak taş bulunamadı.' };

      const remaining14 = player.hand.filter((_, i) => i !== idx);
      const check = validateWinningHand(remaining14, state.okeySpec);
      if (!check.valid) {
        return { ok: false, error: check.reason };
      }

      const [finalTile] = player.hand.splice(idx, 1);
      const discardedOkey = isOkeyTile(finalTile, state.okeySpec);
      let penalty = 2;
      if (check.type === 'cifte') penalty *= 2;
      if (discardedOkey) penalty *= 2;
      if (penalty > 4) penalty = 4;

      let finishLabel = 'Normal Bitti';
      if (check.type === 'cifte' && discardedOkey) finishLabel = 'Çifte + Okey Atarak Bitti!';
      else if (discardedOkey) finishLabel = 'Okey Atarak Bitti!';
      else if (check.type === 'cifte') finishLabel = 'Çifte Bitti (7 Çift)!';

      for (const other of state.players) {
        if (other.id !== player.id) {
          other.score = Math.max(0, other.score - penalty);
        }
      }

      const someoneZero = state.players.some((p) => p.score <= 0);
      state.phase = someoneZero ? 'match_over' : 'round_over';
      state.actionSeq += 1;
      state.lastDrawnByPlayerId = null;
      state.lastDrawnTileId = null;
      state.lastMove = { seq: state.actionSeq, type: 'finish', playerIndex: pIdx, playerName: player.name, tile: finalTile };
      const sortedByScore = state.players.slice().sort((a, b) => b.score - a.score);
      state.winnerInfo = {
        winnerId: player.id,
        winnerName: player.name,
        finishType: finishLabel,
        finishKind: check.type,
        discardedOkey,
        finalTile,
        penalty,
        matchOver: someoneZero,
        championName: sortedByScore[0].name,
        title: someoneZero
          ? `Maç Bitti! Şampiyon: ${sortedByScore[0].name}`
          : `${player.name} — ${finishLabel}`,
        detail: `${discardedOkey ? '★ Okey atarak bitti! ' : ''}Rakiplerden ${penalty} puan düşüldü.`,
        winningHand: remaining14,
        winningGroups: check.groups || [remaining14]
      };
      state.lastActionText = `${player.name} eli bitirdi (${finishLabel})!`;
      return { ok: true, event: 'win' };
    }

    return { ok: false, error: 'Bilinmeyen hamle.' };
  }

  function runBotTurn(state, botId) {
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || state.turnIndex !== pIdx) return null;
    if (state.phase === 'round_over' || state.phase === 'match_over') return null;

    const bot = state.players[pIdx];

    if (state.phase === 'draw') {
      const prevIdx = leftPlayerIndex(state, pIdx);
      const topDiscard = state.players[prevIdx].discardPile.slice(-1)[0];
      if (topDiscard) {
        const currentWaste = scoreHandWaste(bot.hand, state.okeySpec);
        const withDiscardWaste = scoreHandWaste([...bot.hand, topDiscard], state.okeySpec);
        // Take discard if it is an Okey or reduces leftover count
        if (isOkeyTile(topDiscard, state.okeySpec) || withDiscardWaste < currentWaste) {
          return handleAction(state, botId, { type: 'DRAW_DISCARD' });
        }
      }
      return handleAction(state, botId, { type: 'DRAW_DECK' });
    }

    if (state.phase === 'discard') {
      // Check if bot can finish with any non-okey (or okey) discard
      for (let i = 0; i < bot.hand.length; i++) {
        const cand = bot.hand[i];
        const rem = bot.hand.filter((_, j) => j !== i);
        if (validateWinningHand(rem, state.okeySpec).valid) {
          return handleAction(state, botId, { type: 'FINISH', tileId: cand.id });
        }
      }

      // Discard tile that minimizes remaining waste (never discard real Okey unless forced)
      let bestTile = bot.hand[0];
      let bestScore = Infinity;
      for (let i = 0; i < bot.hand.length; i++) {
        const cand = bot.hand[i];
        if (isOkeyTile(cand, state.okeySpec) && bot.hand.length > 1) continue;
        const rem = bot.hand.filter((_, j) => j !== i);
        const waste = scoreHandWaste(rem, state.okeySpec);
        if (waste < bestScore) {
          bestScore = waste;
          bestTile = cand;
        }
      }
      return handleAction(state, botId, { type: 'DISCARD', tileId: bestTile.id });
    }

    return null;
  }

  function getView(state, viewerId) {
    return {
      gameId: 'okey',
      round: state.round,
      phase: state.phase,
      turnIndex: state.turnIndex,
      turnPlayerId: state.players[state.turnIndex]?.id,
      deckCount: state.deck.length,
      gosterge: state.gosterge,
      okeySpec: state.okeySpec,
      dealSeq: state.dealSeq,
      actionSeq: state.actionSeq,
      lastMove: state.lastMove,
      myDrawnTileId: state.lastDrawnByPlayerId === viewerId ? state.lastDrawnTileId : null,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => {
        const isMe = p.id === viewerId;
        const topDiscard = p.discardPile.length ? p.discardPile[p.discardPile.length - 1] : null;
        return {
          id: p.id,
          name: p.name,
          isBot: p.isBot,
          seat: p.seat,
          score: p.score,
          tileCount: p.hand.length,
          hand: isMe ? p.hand : undefined,
          topDiscard,
          discardCount: p.discardPile.length,
          showedIndicator: p.showedIndicator
        };
      })
    };
  }

  const OkeyEngine = {
    id: 'okey',
    name: 'Okey (Klasik)',
    minPlayers: 4,
    maxPlayers: 4,
    COLORS,
    COLOR_LABELS_TR,
    createOkeyDeck,
    getOkeySpec,
    isOkeyTile,
    validateWinningHand,
    organizeHandByRuns,
    createMatch,
    handleAction,
    runBotTurn,
    getView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = OkeyEngine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.okey = OkeyEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
