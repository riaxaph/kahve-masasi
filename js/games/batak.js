(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function createMatch(players, options = {}) {
    const mode = options.mode === 'kozmaca' ? 'kozmaca' : 'ihale';
    const totalRounds = Number(options.totalRounds) || 5;

    const state = {
      gameId: 'batak',
      options: { mode, totalRounds },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: 0,
        hand: [],
        bid: null, // number | 'pas'
        tricksWon: 0
      })),
      round: 0,
      dealerIndex: 0,
      turnIndex: 0,
      phase: 'bidding', // 'bidding' | 'choose_trump' | 'playing' | 'trick_pause' | 'round_over' | 'match_over'
      trumpSuit: null,
      trumpBroken: false,
      highestBid: 0,
      highestBidderIndex: null,
      bidResponses: 0,
      currentTrick: [],
      trickWinnerIndex: null,
      lastTrick: null,
      redealCount: 0,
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
    state.redealCount = 0;
    dealRound(state, false);
  }

  function dealRound(state, isRedeal) {
    state.dealSeq += 1;
    state.lastMove = { seq: state.playSeq, type: 'deal' };
    const deck = Cards.pickBestDeal(
      state.players,
      () => Cards.shuffle(Cards.createDeck(1)),
      (d, tIdx) => {
        const hand = d.slice(tIdx * 13, (tIdx + 1) * 13);
        const suitCounts = { spades: 0, hearts: 0, diamonds: 0, clubs: 0 };
        let s = 0;
        for (const c of hand) {
          suitCounts[c.suit] += 1;
          if (c.rank === 'A') s += 18;
          else if (c.rank === 'K') s += 11;
          else if (c.rank === 'Q') s += 5;
          if (state.options.mode === 'kozmaca' && c.suit === 'spades') s += 10;
        }
        const vals = Object.values(suitCounts);
        if (state.options.mode !== 'kozmaca') s += Math.max(...vals) * 8;
        s += vals.filter((n) => n <= 1).length * 10;
        return s;
      }
    );
    for (let i = 0; i < 4; i++) {
      state.players[i].hand = Cards.sortCards(deck.slice(i * 13, (i + 1) * 13));
      state.players[i].bid = null;
      state.players[i].tricksWon = 0;
    }

    state.phase = 'bidding';
    state.trumpSuit = state.options.mode === 'kozmaca' ? 'spades' : null;
    state.trumpBroken = false;
    state.highestBid = 0;
    state.highestBidderIndex = null;
    state.bidResponses = 0;
    state.currentTrick = [];
    state.trickWinnerIndex = null;
    state.lastTrick = null;
    state.winnerInfo = null;
    state.turnIndex = (state.dealerIndex + 1) % 4;
    state.lastActionText = isRedeal
      ? 'Herkes pas geçtiği için kartlar yeniden dağıtıldı!'
      : `${state.round}. El — ${state.options.mode === 'kozmaca' ? 'Koz Maça: Herkes alacağı eli söylüyor.' : 'İhaleli Batak: İhale başlıyor!'}`;
  }

  function determineTrickWinner(trick, trumpSuit) {
    const leadSuit = trick[0].card.suit;
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
      const cur = trick[i];
      const bestIsTrump = best.card.suit === trumpSuit;
      const curIsTrump = cur.card.suit === trumpSuit;
      if (curIsTrump && !bestIsTrump) {
        best = cur;
      } else if (curIsTrump && bestIsTrump) {
        if (cur.card.value > best.card.value) best = cur;
      } else if (!bestIsTrump && cur.card.suit === leadSuit) {
        if (cur.card.value > best.card.value) best = cur;
      }
    }
    return best;
  }

  function getLegalCards(hand, currentTrick, trumpSuit, trumpBroken) {
    if (!hand || hand.length === 0) return [];
    if (currentTrick.length === 0) {
      if (!trumpBroken) {
        const nonTrumps = hand.filter((c) => c.suit !== trumpSuit);
        if (nonTrumps.length > 0) return nonTrumps;
      }
      return hand.slice();
    }

    const leadSuit = currentTrick[0].card.suit;
    const winnerEntry = determineTrickWinner(currentTrick, trumpSuit);
    const sameSuit = hand.filter((c) => c.suit === leadSuit);

    if (sameSuit.length > 0) {
      if (winnerEntry.card.suit === leadSuit) {
        const higher = sameSuit.filter((c) => c.value > winnerEntry.card.value);
        if (higher.length > 0) return higher;
      }
      return sameSuit;
    }

    const trumps = hand.filter((c) => c.suit === trumpSuit);
    if (trumps.length > 0) {
      if (winnerEntry.card.suit === trumpSuit) {
        const higherTrumps = trumps.filter((c) => c.value > winnerEntry.card.value);
        if (higherTrumps.length > 0) return higherTrumps;
        // Cannot beat highest trump on table -> free discard
        return hand.slice();
      }
      return trumps;
    }

    return hand.slice();
  }

  function scoreRound(state) {
    const breakdown = [];
    if (state.options.mode === 'kozmaca') {
      for (const p of state.players) {
        const bid = p.bid || 1;
        let pts = 0;
        let status = '';
        if (p.tricksWon >= bid) {
          pts = bid * 10 + (p.tricksWon - bid);
          status = `Yaptı (${p.tricksWon}/${bid})`;
        } else {
          pts = -bid * 10;
          status = `Battı (${p.tricksWon}/${bid})`;
        }
        p.score += pts;
        breakdown.push({ name: p.name, bid, tricks: p.tricksWon, roundPts: pts, totalPts: p.score, status });
      }
    } else {
      const bidderIdx = state.highestBidderIndex;
      const bid = state.highestBid;
      const bidder = state.players[bidderIdx];
      const bidderMade = bidder.tricksWon >= bid;

      for (let i = 0; i < 4; i++) {
        const p = state.players[i];
        let pts = 0;
        let status = '';
        if (i === bidderIdx) {
          if (bidderMade) {
            pts = p.tricksWon * 10;
            status = `İhaleyi Aldı (${p.tricksWon}/${bid})`;
          } else {
            pts = -bid * 10;
            status = `Battı! (${p.tricksWon}/${bid})`;
          }
        } else {
          if (p.tricksWon === 0 && bidderMade) {
            pts = -bid * 10;
            status = 'El Alamadı (Battı)';
          } else {
            pts = p.tricksWon * 10;
            status = `${p.tricksWon} El`;
          }
        }
        p.score += pts;
        breakdown.push({
          name: p.name,
          bid: i === bidderIdx ? bid : '-',
          tricks: p.tricksWon,
          roundPts: pts,
          totalPts: p.score,
          status
        });
      }
    }

    const matchOver = state.round >= state.options.totalRounds;
    const sorted = state.players.slice().sort((a, b) => b.score - a.score);
    state.phase = matchOver ? 'match_over' : 'round_over';
    state.winnerInfo = {
      matchOver,
      title: matchOver ? `Batak Bitti! Şampiyon: ${sorted[0].name}` : `${state.round}. El Tamamlandı`,
      detail: matchOver
        ? `${sorted[0].score} puanla masanın galibi oldu!`
        : `${state.round} / ${state.options.totalRounds} el oynandı.`,
      breakdown
    };
  }

  function advanceBidding(state) {
    if (state.options.mode === 'kozmaca') {
      if (state.bidResponses >= 4) {
        state.phase = 'playing';
        state.turnIndex = (state.dealerIndex + 1) % 4;
        state.lastActionText = `Koz Maça (♠)! ${state.players[state.turnIndex].name} ilk kartı atıyor.`;
        return;
      }
      state.turnIndex = (state.turnIndex + 1) % 4;
      return;
    }

    // Ihale mode
    const passedCount = state.players.filter((p) => p.bid === 'pas').length;
    if (state.highestBid === 13 || (state.highestBidderIndex !== null && passedCount >= 3)) {
      state.phase = 'choose_trump';
      state.turnIndex = state.highestBidderIndex;
      state.lastActionText = `${state.players[state.highestBidderIndex].name} ihaleyi ${state.highestBid} ile aldı! Koz seçiyor...`;
      return;
    }

    if (passedCount === 4) {
      if (state.redealCount >= 1) {
        state.highestBid = 5;
        state.highestBidderIndex = state.dealerIndex;
        state.players[state.dealerIndex].bid = 5;
        state.phase = 'choose_trump';
        state.turnIndex = state.dealerIndex;
        state.lastActionText = `Herkes 2 kez pas geçti, ihale 5 ile ${state.players[state.dealerIndex].name} oyuncusuna kaldı! Koz seçiliyor...`;
        return;
      }
      state.redealCount += 1;
      dealRound(state, true);
      return;
    }

    // Move to next player who has not passed
    for (let step = 1; step <= 4; step++) {
      const next = (state.turnIndex + step) % 4;
      if (state.players[next].bid !== 'pas') {
        state.turnIndex = next;
        break;
      }
    }
  }

  function handleAction(state, playerId, action) {
    if (action.type === 'RESOLVE_TRICK') {
      if (state.phase !== 'trick_pause') return { ok: false, error: 'Bekleyen el yok.' };
      const wIdx = state.trickWinnerIndex;
      state.players[wIdx].tricksWon += 1;
      state.lastTrick = {
        cards: state.currentTrick.slice(),
        winnerName: state.players[wIdx].name
      };
      state.currentTrick = [];
      state.trickWinnerIndex = null;

      const cardsLeft = state.players.some((p) => p.hand.length > 0);
      if (!cardsLeft) {
        scoreRound(state);
        return { ok: true, event: 'round_over' };
      }
      state.phase = 'playing';
      state.turnIndex = wIdx;
      state.lastActionText = `Eli ${state.players[wIdx].name} aldı. Yeni kart atıyor.`;
      return { ok: true, event: 'trick_resolved' };
    }

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'El henüz bitmedi.' };
      state.dealerIndex = (state.dealerIndex + 1) % 4;
      startRound(state);
      return { ok: true, event: 'new_round' };
    }

    if (state.turnIndex !== pIdx) {
      return { ok: false, error: 'Sıra sende değil.' };
    }

    const player = state.players[pIdx];

    if (action.type === 'BID') {
      if (state.phase !== 'bidding') return { ok: false, error: 'İhale aşaması değil.' };
      if (state.options.mode === 'kozmaca') {
        const val = Number(action.bid);
        if (!Number.isInteger(val) || val < 1 || val > 13) {
          return { ok: false, error: '1 ile 13 arasında el tahmini seçmelisin.' };
        }
        player.bid = val;
        state.bidResponses += 1;
        state.lastActionText = `${player.name}: ${val} el alırım dedi.`;
        advanceBidding(state);
        return { ok: true, event: 'bid' };
      } else {
        if (action.bid === 'pas') {
          player.bid = 'pas';
          state.bidResponses += 1;
          state.lastActionText = `${player.name} Pas dedi.`;
          advanceBidding(state);
          return { ok: true, event: 'bid' };
        }
        const val = Number(action.bid);
        const minValid = Math.max(5, state.highestBid + 1);
        if (!Number.isInteger(val) || val < minValid || val > 13) {
          return { ok: false, error: `En az ${minValid}, en fazla 13 söyleyebilirsin.` };
        }
        player.bid = val;
        state.highestBid = val;
        state.highestBidderIndex = pIdx;
        state.bidResponses += 1;
        state.lastActionText = `${player.name} ihalede ${val} dedi!`;
        advanceBidding(state);
        return { ok: true, event: 'bid' };
      }
    }

    if (action.type === 'CHOOSE_TRUMP') {
      if (state.phase !== 'choose_trump') return { ok: false, error: 'Koz seçme aşaması değil.' };
      if (!Cards.SUITS.includes(action.suit)) return { ok: false, error: 'Geçersiz koz rengi.' };
      state.trumpSuit = action.suit;
      state.phase = 'playing';
      state.turnIndex = pIdx;
      state.lastActionText = `${player.name} kozu ${Cards.SUIT_NAMES_TR[action.suit]} (${Cards.SUIT_SYMBOLS[action.suit]}) seçti!`;
      return { ok: true, event: 'trump' };
    }

    if (action.type === 'PLAY_CARD') {
      if (state.phase !== 'playing') return { ok: false, error: 'Şu an kart atma aşaması değil.' };
      const legal = getLegalCards(player.hand, state.currentTrick, state.trumpSuit, state.trumpBroken);
      const card = legal.find((c) => c.id === action.cardId);
      if (!card) {
        return { ok: false, error: 'Bu kart kurallara aykırı (renk uyma / yükseltme / koz kuralı).' };
      }

      player.hand = player.hand.filter((c) => c.id !== card.id);
      if (card.suit === state.trumpSuit) state.trumpBroken = true;

      state.playSeq += 1;
      state.lastMove = { seq: state.playSeq, type: 'play', playerIndex: pIdx, playerName: player.name, card };
      state.currentTrick.push({ playerIndex: pIdx, playerName: player.name, card });

      if (state.currentTrick.length === 4) {
        const winner = determineTrickWinner(state.currentTrick, state.trumpSuit);
        state.trickWinnerIndex = winner.playerIndex;
        state.phase = 'trick_pause';
        state.lastActionText = `${winner.playerName}, ${Cards.formatCardText(winner.card)} ile eli kazandı!`;
        return { ok: true, event: 'trick_complete' };
      } else {
        state.turnIndex = (state.turnIndex + 1) % 4;
        state.lastActionText = `${player.name} ${Cards.formatCardText(card)} oynadı.`;
        return { ok: true, event: 'card' };
      }
    }

    return { ok: false, error: 'Bilinmeyen hamle.' };
  }

  function estimateHandStrength(hand, suit) {
    let tricks = 0;
    let trumpCount = 0;
    for (const c of hand) {
      if (c.suit === suit) {
        trumpCount += 1;
        if (c.rank === 'A') tricks += 1;
        else if (c.rank === 'K') tricks += 0.9;
        else if (c.rank === 'Q') tricks += 0.7;
        else if (c.rank === 'J') tricks += 0.5;
        else tricks += 0.3;
      } else {
        if (c.rank === 'A') tricks += 0.95;
        else if (c.rank === 'K') tricks += 0.6;
        else if (c.rank === 'Q') tricks += 0.25;
      }
    }
    if (trumpCount >= 4) tricks += (trumpCount - 3) * 0.75;
    return tricks;
  }

  function runBotTurn(state, botId) {
    if (state.phase === 'trick_pause') return null;
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || state.turnIndex !== pIdx) return null;
    const bot = state.players[pIdx];

    if (state.phase === 'bidding') {
      if (state.options.mode === 'kozmaca') {
        const est = Math.max(1, Math.min(8, Math.round(estimateHandStrength(bot.hand, 'spades'))));
        return handleAction(state, botId, { type: 'BID', bid: est });
      }
      // Best suit strength
      let bestEst = 0;
      for (const s of Cards.SUITS) {
        bestEst = Math.max(bestEst, estimateHandStrength(bot.hand, s));
      }
      const targetBid = Math.round(bestEst);
      const minNeeded = Math.max(5, state.highestBid + 1);
      if (targetBid >= minNeeded && minNeeded <= 9) {
        return handleAction(state, botId, { type: 'BID', bid: minNeeded });
      }
      return handleAction(state, botId, { type: 'BID', bid: 'pas' });
    }

    if (state.phase === 'choose_trump') {
      let bestSuit = 'spades';
      let bestScore = -1;
      for (const s of Cards.SUITS) {
        const sc = estimateHandStrength(bot.hand, s);
        if (sc > bestScore) {
          bestScore = sc;
          bestSuit = s;
        }
      }
      return handleAction(state, botId, { type: 'CHOOSE_TRUMP', suit: bestSuit });
    }

    if (state.phase === 'playing') {
      const legal = getLegalCards(bot.hand, state.currentTrick, state.trumpSuit, state.trumpBroken);
      let chosen = legal[0];
      if (state.currentTrick.length === 0) {
        // Lead strongest non-trump Ace/King or lowest safe card
        const ace = legal.find((c) => c.rank === 'A');
        chosen = ace || legal.slice().sort((a, b) => a.value - b.value)[0];
      } else {
        const curWinner = determineTrickWinner(state.currentTrick, state.trumpSuit);
        const winningOptions = legal.filter((c) => {
          const fakeTrick = [...state.currentTrick, { playerIndex: pIdx, card: c }];
          return determineTrickWinner(fakeTrick, state.trumpSuit).playerIndex === pIdx;
        });
        if (winningOptions.length > 0) {
          // Win with cheapest winning card
          chosen = winningOptions.slice().sort((a, b) => a.value - b.value)[0];
        } else {
          // Dump lowest non-trump
          chosen = legal.slice().sort((a, b) => a.value - b.value)[0];
        }
      }
      return handleAction(state, botId, { type: 'PLAY_CARD', cardId: chosen.id });
    }

    return null;
  }

  function getView(state, viewerId) {
    const viewer = state.players.find((p) => p.id === viewerId);
    const legalIds =
      viewer &&
      state.phase === 'playing' &&
      state.players[state.turnIndex]?.id === viewerId
        ? getLegalCards(viewer.hand, state.currentTrick, state.trumpSuit, state.trumpBroken).map((c) => c.id)
        : [];

    return {
      gameId: 'batak',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnIndex: state.turnIndex,
      turnPlayerId: state.players[state.turnIndex]?.id,
      trumpSuit: state.trumpSuit,
      trumpBroken: state.trumpBroken,
      highestBid: state.highestBid,
      highestBidderIndex: state.highestBidderIndex,
      currentTrick: state.currentTrick,
      lastTrick: state.lastTrick,
      legalCardIds: legalIds,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastMove: state.lastMove,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        score: p.score,
        bid: p.bid,
        tricksWon: p.tricksWon,
        cardCount: p.hand.length,
        hand: p.id === viewerId ? p.hand : undefined
      }))
    };
  }

  const BatakEngine = {
    id: 'batak',
    name: 'Batak',
    minPlayers: 4,
    maxPlayers: 4,
    getLegalCards,
    determineTrickWinner,
    createMatch,
    handleAction,
    runBotTurn,
    getView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BatakEngine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.batak = BatakEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
