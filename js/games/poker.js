(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  const HAND_NAMES_TR = [
    'Yüksek Kart',
    'Bir Per',
    'Döper (İki Per)',
    'Üçlü',
    'Kent (Sıralı)',
    'Floş (Renk)',
    'Ful (Full House)',
    'Kare (Dörtlü)',
    'Sıralı Floş'
  ];

  const RANK_SHORT_TR = {
    14: 'As', 13: 'K', 12: 'Q', 11: 'J', 10: '10',
    9: '9', 8: '8', 7: '7', 6: '6', 5: '5', 4: '4', 3: '3', 2: '2'
  };

  function compareTuples(a, b) {
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const av = a[i] || 0;
      const bv = b[i] || 0;
      if (av !== bv) return av - bv;
    }
    return 0;
  }

  function evaluateFiveCards(cards) {
    const vals = cards.map((c) => c.value).sort((a, b) => b - a);
    const isFlush = cards.every((c) => c.suit === cards[0].suit);

    const uniqueVals = [...new Set(vals)];
    let straightHigh = 0;
    if (uniqueVals.length === 5) {
      if (uniqueVals[0] - uniqueVals[4] === 4) {
        straightHigh = uniqueVals[0];
      } else if (uniqueVals[0] === 14 && uniqueVals[1] === 5 && uniqueVals[4] === 2) {
        straightHigh = 5; // Wheel A-2-3-4-5
      }
    }

    const counts = new Map();
    for (const v of vals) counts.set(v, (counts.get(v) || 0) + 1);
    const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);

    if (isFlush && straightHigh > 0) {
      const name = straightHigh === 14 ? 'Floş Royal!' : HAND_NAMES_TR[8];
      return { tuple: [8, straightHigh], name, category: 8 };
    }
    if (groups[0][1] === 4) {
      return { tuple: [7, groups[0][0], groups[1][0]], name: `${HAND_NAMES_TR[7]} (${RANK_SHORT_TR[groups[0][0]]})`, category: 7 };
    }
    if (groups[0][1] === 3 && groups[1][1] === 2) {
      return { tuple: [6, groups[0][0], groups[1][0]], name: `${HAND_NAMES_TR[6]} (${RANK_SHORT_TR[groups[0][0]]}-${RANK_SHORT_TR[groups[1][0]]})`, category: 6 };
    }
    if (isFlush) {
      return { tuple: [5, ...vals], name: HAND_NAMES_TR[5], category: 5 };
    }
    if (straightHigh > 0) {
      return { tuple: [4, straightHigh], name: `${HAND_NAMES_TR[4]} (${RANK_SHORT_TR[straightHigh]})`, category: 4 };
    }
    if (groups[0][1] === 3) {
      const kickers = groups.slice(1).map((g) => g[0]);
      return { tuple: [3, groups[0][0], ...kickers], name: `${HAND_NAMES_TR[3]} (${RANK_SHORT_TR[groups[0][0]]})`, category: 3 };
    }
    if (groups[0][1] === 2 && groups[1][1] === 2) {
      return {
        tuple: [2, groups[0][0], groups[1][0], groups[2][0]],
        name: `${HAND_NAMES_TR[2]} (${RANK_SHORT_TR[groups[0][0]]}-${RANK_SHORT_TR[groups[1][0]]})`,
        category: 2
      };
    }
    if (groups[0][1] === 2) {
      const kickers = groups.slice(1).map((g) => g[0]);
      return { tuple: [1, groups[0][0], ...kickers], name: `${HAND_NAMES_TR[1]} (${RANK_SHORT_TR[groups[0][0]]})`, category: 1 };
    }
    return { tuple: [0, ...vals], name: `${HAND_NAMES_TR[0]} (${RANK_SHORT_TR[vals[0]]})`, category: 0 };
  }

  function evaluateBestHand(cards) {
    if (!cards || cards.length < 5) {
      if (!cards || cards.length === 0) return { tuple: [0], name: '-', category: 0 };
      if (cards.length >= 2 && cards[0].value === cards[1].value) {
        return { tuple: [1, cards[0].value], name: `Cep Per (${RANK_SHORT_TR[cards[0].value]})`, category: 1 };
      }
      const hi = Math.max(...cards.map((c) => c.value));
      return { tuple: [0, hi], name: `Yüksek (${RANK_SHORT_TR[hi]})`, category: 0 };
    }
    let best = null;
    const n = cards.length;
    for (let a = 0; a < n - 4; a++) {
      for (let b = a + 1; b < n - 3; b++) {
        for (let c = b + 1; c < n - 2; c++) {
          for (let d = c + 1; d < n - 1; d++) {
            for (let e = d + 1; e < n; e++) {
              const ev = evaluateFiveCards([cards[a], cards[b], cards[c], cards[d], cards[e]]);
              if (!best || compareTuples(ev.tuple, best.tuple) > 0) best = ev;
            }
          }
        }
      }
    }
    return best;
  }

  function nextSeatedIdx(state, fromIdx, pred) {
    const n = state.players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (pred(state.players[idx], idx)) return idx;
    }
    return -1;
  }

  function createMatch(players, options = {}) {
    const startChips = Number(options.startChips) || 1000;
    const bigBlind = Math.max(20, Number(options.bigBlind) || 20);
    const smallBlind = Math.floor(bigBlind / 2);

    const state = {
      gameId: 'poker',
      options: { startChips, smallBlind, bigBlind },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        chips: startChips,
        score: startChips,
        hand: [],
        bet: 0,
        totalBet: 0,
        folded: false,
        allIn: false,
        acted: false,
        eliminated: false,
        lastLabel: ''
      })),
      round: 0,
      dealerIndex: -1,
      sbIndex: -1,
      bbIndex: -1,
      turnIndex: 0,
      phase: 'preflop', // 'preflop' | 'flop' | 'turn' | 'river' | 'round_over' | 'match_over'
      deck: [],
      communityCards: [],
      pot: 0,
      currentBet: 0,
      minRaise: bigBlind,
      showdownRevealed: false,
      dealSeq: 0,
      playSeq: 0,
      lastMove: null,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function postBlind(player, amount, state) {
    const paid = Math.min(player.chips, amount);
    player.chips -= paid;
    player.score = player.chips;
    player.bet += paid;
    player.totalBet += paid;
    state.pot += paid;
    if (player.chips === 0) player.allIn = true;
    return paid;
  }

  function startRound(state) {
    const aliveCount = state.players.filter((p) => p.chips > 0).length;
    if (aliveCount < 2) {
      // Reset stacks cleanly if restarting from match_over
      for (const p of state.players) {
        p.chips = state.options.startChips;
        p.eliminated = false;
      }
    }

    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    const deal = Cards.pickBestDeal(
      state.players,
      () => {
        const d = Cards.shuffle(Cards.createDeck(1));
        const hands = state.players.map((p) => (p.chips <= 0 ? [] : d.splice(0, 2)));
        return { deck: d, hands };
      },
      (cand, tIdx) => {
        const h = cand.hands[tIdx];
        if (!h || h.length < 2) return 0;
        const hi = Math.max(h[0].value, h[1].value);
        const lo = Math.min(h[0].value, h[1].value);
        let s = hi + lo * 0.5;
        if (hi === lo) s += 42 + hi * 2;
        if (h[0].suit === h[1].suit) s += 14;
        if (hi - lo <= 2) s += 10;
        return s;
      }
    );
    state.deck = deal.deck;
    state.communityCards = [];
    state.pot = 0;
    state.currentBet = 0;
    state.minRaise = state.options.bigBlind;
    state.showdownRevealed = false;
    state.lastMove = null;
    state.winnerInfo = null;
    state.phase = 'preflop';

    state.players.forEach((p, idx) => {
      p.eliminated = p.chips <= 0;
      p.score = p.chips;
      p.hand = deal.hands[idx];
      p.bet = 0;
      p.totalBet = 0;
      p.folded = p.eliminated;
      p.allIn = false;
      p.acted = false;
      p.lastLabel = p.eliminated ? 'Elendi' : '';
    });

    const active = state.players.filter((p) => !p.eliminated);
    state.dealerIndex = nextSeatedIdx(state, state.dealerIndex, (p) => !p.eliminated);

    if (active.length === 2) {
      state.sbIndex = state.dealerIndex;
      state.bbIndex = nextSeatedIdx(state, state.dealerIndex, (p) => !p.eliminated);
    } else {
      state.sbIndex = nextSeatedIdx(state, state.dealerIndex, (p) => !p.eliminated);
      state.bbIndex = nextSeatedIdx(state, state.sbIndex, (p) => !p.eliminated);
    }

    const sbPaid = postBlind(state.players[state.sbIndex], state.options.smallBlind, state);
    const bbPaid = postBlind(state.players[state.bbIndex], state.options.bigBlind, state);
    state.players[state.sbIndex].lastLabel = `SB ${sbPaid}`;
    state.players[state.bbIndex].lastLabel = `BB ${bbPaid}`;
    state.currentBet = Math.max(sbPaid, bbPaid);

    state.turnIndex = nextSeatedIdx(state, state.bbIndex, (p) => !p.folded && !p.allIn);
    if (state.turnIndex === -1) {
      runoutToShowdown(state);
      return;
    }
    state.lastActionText = `${state.round}. El başladı! Kör bahisler (${state.options.smallBlind}/${state.options.bigBlind}) konuldu. Sıra ${state.players[state.turnIndex].name}'de.`;
  }

  function drawCommunityCard(state) {
    const target = state.players.find((p) => !p.folded && Cards.isEdgeTarget(p));
    return Cards.drawBalancedFromPool(
      state.deck,
      target,
      2,
      (c) => {
        const cards = target.hand.concat(state.communityCards, [c]);
        if (cards.length < 5) {
          return target.hand.some((h) => h.value === c.value) ? 30 : (target.hand.some((h) => h.suit === c.suit) ? 10 : c.value * 0.5);
        }
        const ev = evaluateBestHand(cards);
        return ev.category * 100 + (ev.tuple[1] || 0);
      },
      { fromEnd: false, organicChance: 0.35 }
    );
  }

  function runoutToShowdown(state) {
    while (state.communityCards.length < 5) {
      state.communityCards.push(drawCommunityCard(state));
    }
    resolveShowdown(state);
  }

  function resolveUncontestedWin(state) {
    const survivor = state.players.find((p) => !p.folded);
    survivor.chips += state.pot;
    survivor.score = survivor.chips;
    state.showdownRevealed = false;
    state.phase = 'round_over';

    const aliveAfter = state.players.filter((p) => p.chips > 0);
    if (aliveAfter.length <= 1) state.phase = 'match_over';

    state.winnerInfo = {
      title: `🏆 ${survivor.name} +${state.pot} Çip Kazandı!`,
      detail: 'Rakiplerin tamamı Pas geçti.',
      breakdown: state.players.map((p) => ({
        name: p.name,
        status: p.id === survivor.id ? 'Potu Aldı' : (p.eliminated ? 'Elendi' : 'Pas'),
        roundPts: p.id === survivor.id ? state.pot - p.totalBet : -p.totalBet,
        totalPts: p.chips
      }))
    };
    state.lastActionText = state.winnerInfo.title;
  }

  function resolveShowdown(state) {
    state.showdownRevealed = true;
    const evals = new Map();
    for (const p of state.players) {
      if (!p.folded) {
        evals.set(p.id, evaluateBestHand([...p.hand, ...state.communityCards]));
      }
    }

    // Build side pots from unique totalBet tiers
    const levels = [...new Set(state.players.filter((p) => p.totalBet > 0).map((p) => p.totalBet))].sort((a, b) => a - b);
    let prev = 0;
    const netWon = new Map(state.players.map((p) => [p.id, 0]));
    const winReasons = [];

    for (const lvl of levels) {
      const slice = lvl - prev;
      prev = lvl;
      let subPot = 0;
      for (const p of state.players) {
        if (p.totalBet >= lvl) subPot += slice;
      }
      const contenders = state.players.filter((p) => !p.folded && p.totalBet >= lvl);
      if (contenders.length === 0 || subPot === 0) continue;

      let winners = [contenders[0]];
      let bestTuple = evals.get(contenders[0].id).tuple;
      for (let i = 1; i < contenders.length; i++) {
        const cmp = compareTuples(evals.get(contenders[i].id).tuple, bestTuple);
        if (cmp > 0) {
          winners = [contenders[i]];
          bestTuple = evals.get(contenders[i].id).tuple;
        } else if (cmp === 0) {
          winners.push(contenders[i]);
        }
      }

      const share = Math.floor(subPot / winners.length);
      let rem = subPot - share * winners.length;
      for (const w of winners) {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem--;
        w.chips += share + extra;
        netWon.set(w.id, (netWon.get(w.id) || 0) + share + extra);
      }
      if (winReasons.length === 0) {
        const wNames = winners.map((w) => w.name).join(' & ');
        winReasons.push(`${wNames}: ${evals.get(winners[0].id).name} (+${subPot})`);
      }
    }

    for (const p of state.players) {
      p.score = p.chips;
      if (p.chips <= 0) p.eliminated = true;
    }

    const alive = state.players.filter((p) => p.chips > 0);
    state.phase = alive.length <= 1 ? 'match_over' : 'round_over';

    state.winnerInfo = {
      title: state.phase === 'match_over'
        ? `👑 Masa Şampiyonu: ${alive[0]?.name || ''}!`
        : `🃏 Showdown: ${winReasons[0] || 'El Bitti'}`,
      detail: state.phase === 'match_over' ? 'Masadaki tüm çipleri topladı!' : 'Masadaki kartlar açıldı.',
      breakdown: state.players.map((p) => {
        const won = netWon.get(p.id) || 0;
        const ev = evals.get(p.id);
        return {
          name: p.name,
          status: p.folded ? 'Pas' : (ev ? ev.name : '-'),
          roundPts: won - p.totalBet,
          totalPts: p.chips
        };
      })
    };
    state.lastActionText = state.winnerInfo.title;
  }

  function advanceBettingOrStreet(state) {
    const notFolded = state.players.filter((p) => !p.folded);
    if (notFolded.length <= 1) {
      resolveUncontestedWin(state);
      return { event: 'win' };
    }

    const canActPlayers = state.players.filter((p) => !p.folded && !p.allIn);
    const allMatchedAndActed = canActPlayers.every((p) => p.acted && p.bet === state.currentBet);

    if (!allMatchedAndActed) {
      const nextIdx = nextSeatedIdx(state, state.turnIndex, (p) => !p.folded && !p.allIn && (!p.acted || p.bet < state.currentBet));
      if (nextIdx !== -1) {
        state.turnIndex = nextIdx;
        return { event: 'card' };
      }
    }

    // Street finished: reset street bets
    for (const p of state.players) {
      p.bet = 0;
      p.acted = false;
      if (!p.folded && !p.allIn) p.lastLabel = '';
    }
    state.currentBet = 0;
    state.minRaise = state.options.bigBlind;

    // If <= 1 player can still bet, runout straight to River Showdown
    if (canActPlayers.length <= 1) {
      runoutToShowdown(state);
      return { event: 'win' };
    }

    if (state.phase === 'preflop') {
      state.phase = 'flop';
      state.communityCards.push(drawCommunityCard(state));
      state.communityCards.push(drawCommunityCard(state));
      state.communityCards.push(drawCommunityCard(state));
    } else if (state.phase === 'flop') {
      state.phase = 'turn';
      state.communityCards.push(drawCommunityCard(state));
    } else if (state.phase === 'turn') {
      state.phase = 'river';
      state.communityCards.push(drawCommunityCard(state));
    } else if (state.phase === 'river') {
      resolveShowdown(state);
      return { event: 'win' };
    }

    state.turnIndex = nextSeatedIdx(state, state.dealerIndex, (p) => !p.folded && !p.allIn);
    const streetNames = { flop: 'Flop', turn: 'Turn', river: 'River' };
    state.lastActionText = `${streetNames[state.phase]} açıldı! Sıra ${state.players[state.turnIndex].name}'de.`;
    return { event: 'card' };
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

    if (action.type === 'FOLD') {
      player.folded = true;
      player.acted = true;
      player.lastLabel = 'Pas';
      state.playSeq += 1;
      state.lastActionText = `${player.name} Pas geçti.`;
      const res = advanceBettingOrStreet(state);
      return { ok: true, event: res.event };
    }

    if (action.type === 'CHECK') {
      if (player.bet < state.currentBet) {
        return { ok: false, error: `Görmek için ${state.currentBet - player.bet} eklemelisin.` };
      }
      player.acted = true;
      player.lastLabel = 'Çek';
      state.playSeq += 1;
      state.lastActionText = `${player.name} Çek (Check) dedi.`;
      const res = advanceBettingOrStreet(state);
      return { ok: true, event: res.event };
    }

    if (action.type === 'CALL') {
      const owed = Math.max(0, state.currentBet - player.bet);
      if (owed === 0) {
        return handleAction(state, playerId, { type: 'CHECK' });
      }
      const paid = Math.min(player.chips, owed);
      player.chips -= paid;
      player.score = player.chips;
      player.bet += paid;
      player.totalBet += paid;
      state.pot += paid;
      player.acted = true;
      if (player.chips === 0) player.allIn = true;
      player.lastLabel = player.allIn ? `Rest (${player.bet})` : `Gör (${player.bet})`;
      state.playSeq += 1;
      state.lastActionText = `${player.name} ${player.allIn ? 'Rest çekip ' : ''}${paid} gördü.`;
      const res = advanceBettingOrStreet(state);
      return { ok: true, event: res.event };
    }

    if (action.type === 'RAISE') {
      const maxTotalStreetBet = player.bet + player.chips;
      const minTarget = Math.min(maxTotalStreetBet, state.currentBet + state.minRaise);
      const requestedTarget = action.toBet === 'allin'
        ? maxTotalStreetBet
        : Number(action.toBet);
      if (!Number.isFinite(requestedTarget) || requestedTarget <= state.currentBet) {
        return { ok: false, error: `Artırmak için bahis en az ${minTarget} olmalı.` };
      }
      const finalTarget = Math.min(maxTotalStreetBet, Math.floor(requestedTarget));
      if (finalTarget < minTarget && finalTarget < maxTotalStreetBet) {
        return { ok: false, error: `Minimum artış ${minTarget} (veya Rest).` };
      }

      const deltaPay = finalTarget - player.bet;
      const raiseSize = finalTarget - state.currentBet;
      player.chips -= deltaPay;
      player.score = player.chips;
      player.bet = finalTarget;
      player.totalBet += deltaPay;
      state.pot += deltaPay;
      player.acted = true;
      if (player.chips === 0) player.allIn = true;

      if (raiseSize >= state.minRaise) {
        state.minRaise = raiseSize;
      }
      if (finalTarget > state.currentBet) {
        state.currentBet = finalTarget;
        for (const other of state.players) {
          if (other.id !== player.id && !other.folded && !other.allIn) {
            other.acted = false;
          }
        }
      }

      player.lastLabel = player.allIn ? `REST (${finalTarget})` : `Artır (${finalTarget})`;
      state.playSeq += 1;
      state.lastActionText = `${player.name} bahsi ${finalTarget}'e çıkardı${player.allIn ? ' (REST!)' : ''}!`;
      const res = advanceBettingOrStreet(state);
      return { ok: true, event: res.event };
    }

    return { ok: false, error: 'Bilinmeyen Poker komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase === 'round_over' || state.phase === 'match_over') return { ok: false };
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];
    const owed = Math.max(0, state.currentBet - bot.bet);

    let strength = 0.25;
    if (state.phase === 'preflop') {
      const [c1, c2] = bot.hand;
      const hi = Math.max(c1.value, c2.value);
      const lo = Math.min(c1.value, c2.value);
      const suited = c1.suit === c2.suit;
      if (c1.value === c2.value) strength = 0.62 + hi / 35;
      else strength = (hi + lo * 0.5) / 30 + (suited ? 0.08 : 0) + (hi - lo <= 3 ? 0.05 : 0);
    } else {
      const ev = evaluateBestHand([...bot.hand, ...state.communityCards]);
      strength = 0.28 + ev.category * 0.14;
    }

    const r = Math.random();
    if (owed === 0) {
      if ((strength >= 0.72 || (strength >= 0.5 && r < 0.28)) && bot.chips >= state.minRaise) {
        const target = Math.min(bot.bet + bot.chips, state.currentBet + Math.max(state.minRaise, Math.floor(state.pot * 0.6 / 10) * 10));
        return handleAction(state, botId, { type: 'RAISE', toBet: target });
      }
      return handleAction(state, botId, { type: 'CHECK' });
    }

    const potRatio = owed / Math.max(1, state.pot + owed);
    if (strength >= 0.78 && bot.chips > owed + state.minRaise && r < 0.45) {
      const target = Math.min(bot.bet + bot.chips, state.currentBet + state.minRaise);
      return handleAction(state, botId, { type: 'RAISE', toBet: target });
    }
    if (strength >= potRatio + 0.15 || owed <= state.options.bigBlind * 1.5 && strength >= 0.36 || r < 0.12) {
      return handleAction(state, botId, { type: 'CALL' });
    }
    return handleAction(state, botId, { type: 'FOLD' });
  }

  function getView(state, viewerId) {
    const me = state.players.find((p) => p.id === viewerId);
    const myBestHand = me && !me.folded && me.hand.length === 2
      ? evaluateBestHand([...me.hand, ...state.communityCards]).name
      : '';

    return {
      gameId: 'poker',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnPlayerId: state.players[state.turnIndex]?.id,
      dealerSeat: state.dealerIndex,
      communityCards: state.communityCards,
      pot: state.pot,
      currentBet: state.currentBet,
      minRaise: state.minRaise,
      myBestHand,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        chips: p.chips,
        score: p.chips,
        bet: p.bet,
        totalBet: p.totalBet,
        folded: p.folded,
        allIn: p.allIn,
        eliminated: p.eliminated,
        lastLabel: p.lastLabel,
        cardCount: p.hand.length,
        hand: (p.id === viewerId || (state.showdownRevealed && !p.folded)) ? p.hand : null
      }))
    };
  }

  const Engine = {
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    evaluateBestHand
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.poker = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
