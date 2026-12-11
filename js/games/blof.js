(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function createMatch(players, options = {}) {
    const state = {
      gameId: 'blof',
      options,
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: 0, // Wins count
        hand: [],
        passed: false
      })),
      round: 0,
      starterIndex: 0,
      turnIndex: 0,
      phase: 'playing', // 'playing' | 'final_check' | 'round_over'
      pile: [],
      declaredRank: null,
      lastClaim: null, // { playerIndex, playerName, count, rank, cards }
      lastReveal: null,
      pendingWinnerIndex: null,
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
    state.lastMove = { seq: state.playSeq, type: 'deal' };
    const deckCount = state.players.length >= 5 ? 2 : 1;
    const deck = Cards.pickBestDeal(
      state.players,
      () => Cards.shuffle(Cards.createDeck(deckCount)),
      (d, tIdx) => {
        const counts = new Map();
        const n = state.players.length;
        for (let i = tIdx; i < d.length; i += n) {
          counts.set(d[i].rank, (counts.get(d[i].rank) || 0) + 1);
        }
        let s = 0;
        for (const cnt of counts.values()) {
          if (cnt >= 4) s += 38;
          else if (cnt === 3) s += 18;
          else if (cnt === 2) s += 6;
        }
        return s;
      }
    );

    for (const p of state.players) {
      p.hand = [];
      p.passed = false;
    }

    deck.forEach((c, idx) => {
      state.players[idx % state.players.length].hand.push(c);
    });
    for (const p of state.players) {
      p.hand = Cards.sortCardsByRank(p.hand);
    }

    state.phase = 'playing';
    state.pile = [];
    state.declaredRank = null;
    state.lastClaim = null;
    state.lastReveal = null;
    state.pendingWinnerIndex = null;
    state.winnerInfo = null;
    state.turnIndex = state.starterIndex % state.players.length;
    state.lastActionText = `${state.round}. El başladı! ${state.players[state.turnIndex].name} istediği değeri söyleyerek kart atabilir.`;
  }

  function advanceTurn(state) {
    if (state.lastClaim) {
      const claimIdx = state.lastClaim.playerIndex;
      const someoneElseActive = state.players.some(
        (p, idx) => idx !== claimIdx && p.hand.length > 0 && !p.passed
      );
      if (!someoneElseActive) {
        const leader = state.players[claimIdx].hand.length > 0
          ? claimIdx
          : state.players.findIndex((p) => p.hand.length > 0);
        state.pile = [];
        state.declaredRank = null;
        state.lastClaim = null;
        for (const p of state.players) p.passed = false;
        state.turnIndex = leader >= 0 ? leader : 0;
        state.lastActionText = `Herkes pas dedi, masa yandı! ${state.players[state.turnIndex].name} yeni değer seçiyor.`;
        return;
      }
    }

    const n = state.players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (state.turnIndex + step) % n;
      if (state.players[idx].hand.length > 0 && !state.players[idx].passed) {
        state.turnIndex = idx;
        return;
      }
    }
  }

  function declareRoundWinner(state, pIdx) {
    const winner = state.players[pIdx];
    winner.score += 1;
    state.phase = 'round_over';
    state.pendingWinnerIndex = null;
    state.winnerInfo = {
      winnerId: winner.id,
      winnerName: winner.name,
      title: `🎭 ${winner.name} Elindeki Tüm Kartları Bitirdi!`,
      detail: `${winner.name} bu eli kazandı (Toplam Galibiyet: ${winner.score}).`
    };
    state.lastActionText = `${winner.name} Blöf elini kazandı!`;
  }

  function handleAction(state, playerId, action) {
    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu masada değil.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'El henüz bitmedi.' };
      state.starterIndex = (state.starterIndex + 1) % state.players.length;
      startRound(state);
      return { ok: true, event: 'new_round' };
    }

    if (state.phase === 'round_over') {
      return { ok: false, error: 'El sona erdi.' };
    }

    const player = state.players[pIdx];

    // Anyone (except the claimant) can call BLUFF at any time there is an active lastClaim!
    if (action.type === 'CALL_BLUFF') {
      if (!state.lastClaim) return { ok: false, error: 'Ortada açılacak bir iddia yok.' };
      if (state.lastClaim.playerIndex === pIdx) {
        return { ok: false, error: 'Kendi attığın kartlara blöf diyemezsin.' };
      }

      const claim = state.lastClaim;
      const accused = state.players[claim.playerIndex];
      const wasLie = claim.cards.some((c) => c.rank !== claim.rank);
      const pileCount = state.pile.length;

      if (wasLie) {
        accused.hand = Cards.sortCardsByRank([...accused.hand, ...state.pile]);
        state.lastReveal = {
          wasLie: true,
          challengerName: player.name,
          accusedName: accused.name,
          declaredRank: claim.rank,
          cards: claim.cards,
          pileCount
        };
        state.pile = [];
        state.declaredRank = null;
        state.lastClaim = null;
        state.pendingWinnerIndex = null;
        state.phase = 'playing';
        for (const p of state.players) p.passed = false;
        state.turnIndex = pIdx;
        state.lastActionText = `🚨 YALAN YAKALANDI! ${accused.name} ${pileCount} kartı topladı! Sıra ${player.name} oyuncusunda.`;
      } else {
        player.hand = Cards.sortCardsByRank([...player.hand, ...state.pile]);
        state.lastReveal = {
          wasLie: false,
          challengerName: player.name,
          accusedName: accused.name,
          declaredRank: claim.rank,
          cards: claim.cards,
          pileCount
        };
        state.pile = [];
        state.declaredRank = null;
        state.lastClaim = null;
        for (const p of state.players) p.passed = false;

        if (state.phase === 'final_check' && accused.hand.length === 0) {
          declareRoundWinner(state, claim.playerIndex);
          return { ok: true, event: 'bluff_truth_win' };
        }
        state.phase = 'playing';
        state.turnIndex = claim.playerIndex;
        state.lastActionText = `✅ DOĞRUYMUŞ! ${player.name} ${pileCount} kartı aldı! Sıra ${accused.name} oyuncusunda.`;
      }

      return { ok: true, event: 'bluff_reveal' };
    }

    if (action.type === 'ACCEPT_FINISH') {
      if (state.phase !== 'final_check') return { ok: false, error: 'Onay bekleyen bitiş yok.' };
      if (pIdx === state.pendingWinnerIndex) return { ok: false, error: 'Kendi bitişini onaylayamazsın.' };
      declareRoundWinner(state, state.pendingWinnerIndex);
      return { ok: true, event: 'win' };
    }

    if (state.phase === 'final_check') {
      return { ok: false, error: 'Son atılan kart için Blöf / Onay kararı bekleniyor.' };
    }

    if (state.turnIndex !== pIdx) {
      return { ok: false, error: 'Sıra sende değil.' };
    }

    if (action.type === 'PASS') {
      if (!state.declaredRank) return { ok: false, error: 'Boş masaya pas geçemezsin, bir değer başlat.' };
      player.passed = true;
      state.lastActionText = `${player.name} Pas geçti.`;
      advanceTurn(state);
      return { ok: true, event: 'pass' };
    }

    if (action.type === 'PLAY') {
      const cardIds = Array.isArray(action.cardIds) ? action.cardIds : [];
      if (cardIds.length < 1 || cardIds.length > 4) {
        return { ok: false, error: '1 ile 4 arasında kart seçmelisin.' };
      }

      const chosen = [];
      for (const id of cardIds) {
        const card = player.hand.find((c) => c.id === id);
        if (!card || chosen.some((x) => x.id === id)) {
          return { ok: false, error: 'Seçilen kartlar geçersiz.' };
        }
        chosen.push(card);
      }

      const rank = state.declaredRank || action.rank;
      if (!Cards.RANKS.includes(rank)) {
        return { ok: false, error: 'Geçerli bir kart değeri (2-A) seçmelisin.' };
      }

      player.hand = player.hand.filter((c) => !cardIds.includes(c.id));
      state.pile.push(...chosen);
      state.declaredRank = rank;
      state.lastReveal = null;
      state.playSeq += 1;
      state.lastMove = { seq: state.playSeq, type: 'play', playerIndex: pIdx, playerName: player.name, count: chosen.length, rank };
      for (const p of state.players) p.passed = false;
      state.lastClaim = {
        playerIndex: pIdx,
        playerName: player.name,
        count: chosen.length,
        rank,
        cards: chosen
      };
      state.lastActionText = `${player.name}: "${chosen.length} tane ${Cards.RANK_LABELS_TR[rank]}" diyerek kapalı kart attı.`;

      if (player.hand.length === 0) {
        state.phase = 'final_check';
        state.pendingWinnerIndex = pIdx;
        return { ok: true, event: 'final_check' };
      }

      advanceTurn(state);
      return { ok: true, event: 'play' };
    }

    return { ok: false, error: 'Bilinmeyen hamle.' };
  }

  function runBotTurn(state, botId) {
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || state.phase === 'round_over') return null;

    if (state.phase === 'final_check') {
      if (state.pendingWinnerIndex === pIdx) return null;
      // Bot decides whether to challenge final play
      const claim = state.lastClaim;
      const myCountOfRank = state.players[pIdx].hand.filter((c) => c.rank === claim.rank).length;
      const maxCopies = state.players.length >= 5 ? 8 : 4;
      const impossible = claim.count + myCountOfRank > maxCopies;
      if (impossible || Math.random() < 0.45) {
        return handleAction(state, botId, { type: 'CALL_BLUFF' });
      }
      return handleAction(state, botId, { type: 'ACCEPT_FINISH' });
    }

    if (state.turnIndex !== pIdx) return null;
    const bot = state.players[pIdx];

    if (state.lastClaim) {
      const claim = state.lastClaim;
      const myCount = bot.hand.filter((c) => c.rank === claim.rank).length;
      const maxCopies = state.players.length >= 5 ? 8 : 4;
      const impossible = claim.count + myCount > maxCopies;
      const suspicious = claim.count >= 3 && Math.random() < 0.32;
      if (impossible || suspicious || (state.pile.length >= 6 && Math.random() < 0.18)) {
        return handleAction(state, botId, { type: 'CALL_BLUFF' });
      }
    }

    if (!state.declaredRank) {
      // Group by rank and play largest truthful group
      const byRank = new Map();
      for (const c of bot.hand) {
        if (!byRank.has(c.rank)) byRank.set(c.rank, []);
        byRank.get(c.rank).push(c);
      }
      let bestGroup = [];
      let bestRank = bot.hand[0].rank;
      for (const [r, arr] of byRank.entries()) {
        if (arr.length > bestGroup.length) {
          bestGroup = arr.slice(0, 4);
          bestRank = r;
        }
      }
      return handleAction(state, botId, {
        type: 'PLAY',
        cardIds: bestGroup.map((c) => c.id),
        rank: bestRank
      });
    }

    // Have declared rank cards? Play them truthfully
    const matching = bot.hand.filter((c) => c.rank === state.declaredRank);
    if (matching.length > 0) {
      const countToPlay = matching.slice(0, 4);
      return handleAction(state, botId, {
        type: 'PLAY',
        cardIds: countToPlay.map((c) => c.id)
      });
    }

    // Bluff sometimes (~35%) or pass
    if (Math.random() < 0.35 || bot.hand.length <= 3) {
      const bluffCount = Math.min(bot.hand.length, Math.random() < 0.7 ? 1 : 2);
      return handleAction(state, botId, {
        type: 'PLAY',
        cardIds: bot.hand.slice(0, bluffCount).map((c) => c.id)
      });
    }

    return handleAction(state, botId, { type: 'PASS' });
  }

  function getView(state, viewerId) {
    return {
      gameId: 'blof',
      round: state.round,
      phase: state.phase,
      turnIndex: state.turnIndex,
      turnPlayerId: state.players[state.turnIndex]?.id,
      pileCount: state.pile.length,
      declaredRank: state.declaredRank,
      lastClaim: state.lastClaim
        ? {
            playerIndex: state.lastClaim.playerIndex,
            playerName: state.lastClaim.playerName,
            count: state.lastClaim.count,
            rank: state.lastClaim.rank
          }
        : null,
      lastReveal: state.lastReveal,
      pendingWinnerIndex: state.pendingWinnerIndex,
      pendingWinnerId: state.pendingWinnerIndex !== null ? state.players[state.pendingWinnerIndex]?.id : null,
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
        passed: p.passed,
        cardCount: p.hand.length,
        hand: p.id === viewerId ? p.hand : undefined
      }))
    };
  }

  const BlofEngine = {
    id: 'blof',
    name: 'Blöf (Yalancı)',
    minPlayers: 2,
    maxPlayers: 6,
    createMatch,
    handleAction,
    runBotTurn,
    getView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlofEngine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.blof = BlofEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
