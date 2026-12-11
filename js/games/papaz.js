(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function createPapazDeck() {
    // 52 cards minus 3 Kings -> only ♠K (Kara Papaz) stays unmatched!
    return Cards.createDeck(1).filter((c) => !(c.rank === 'K' && c.suit !== 'spades'));
  }

  function removePairs(hand) {
    const byRank = new Map();
    const kept = [];
    const discarded = [];
    for (const card of hand) {
      const existing = byRank.get(card.rank);
      if (existing) {
        discarded.push(existing, card);
        byRank.delete(card.rank);
      } else {
        byRank.set(card.rank, card);
      }
    }
    for (const c of byRank.values()) kept.push(c);
    return { kept: Cards.shuffle(kept), discarded };
  }

  function createMatch(players, options = {}) {
    const state = {
      gameId: 'papaz',
      options,
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        losses: 0, // How many times left holding Papaz
        hand: [],
        safe: false
      })),
      round: 0,
      starterIndex: 0,
      turnIndex: 0,
      targetIndex: 1,
      phase: 'playing', // 'playing' | 'round_over'
      discardCount: 0,
      dealSeq: 0,
      playSeq: 0,
      lastMove: null,
      lastDrawnByPlayerId: null,
      lastDrawnCardId: null,
      lastEvent: null,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function nextActiveIndex(state, fromIdx) {
    const n = state.players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (state.players[idx].hand.length > 0) return idx;
    }
    return null;
  }

  function updateTurnAndTarget(state, preferredStartIdx) {
    const active = state.players.filter((p) => p.hand.length > 0);
    if (active.length <= 1) {
      const loser = active[0];
      if (loser) loser.losses += 1;
      state.phase = 'round_over';
      state.turnIndex = loser ? loser.seat : 0;
      state.targetIndex = null;
      state.winnerInfo = {
        loserId: loser?.id,
        loserName: loser?.name || 'Bilinmiyor',
        title: `👑💀 Papaz ${loser?.name || ''} Elinde Kaldı!`,
        detail: `Kara Papaz (♠K) elde kaldığı için ${loser?.name || ''} bu eli kaybetti!`
      };
      state.lastActionText = `Oyun bitti! Papaz ${loser?.name} oyuncusunda kaldı!`;
      return true;
    }

    let cur = preferredStartIdx;
    if (state.players[cur].hand.length === 0) {
      cur = nextActiveIndex(state, cur);
    }
    state.turnIndex = cur;
    state.targetIndex = nextActiveIndex(state, cur);
    return false;
  }

  function startRound(state) {
    state.round += 1;
    state.dealSeq += 1;
    state.lastMove = { seq: state.playSeq, type: 'deal' };
    state.lastDrawnByPlayerId = null;
    state.lastDrawnCardId = null;
    const deck = Cards.pickBestDeal(
      state.players,
      () => Cards.shuffle(createPapazDeck()),
      (d, tIdx) => {
        const raw = [];
        const n = state.players.length;
        for (let i = tIdx; i < d.length; i += n) raw.push(d[i]);
        const kept = removePairs(raw).kept;
        const hasPapaz = kept.some((c) => c.rank === 'K' && c.suit === 'spades');
        return (hasPapaz ? -80 : 20) - kept.length * 8;
      }
    );
    for (const p of state.players) {
      p.hand = [];
      p.safe = false;
    }

    deck.forEach((c, i) => {
      state.players[i % state.players.length].hand.push(c);
    });

    let totalDropped = 0;
    for (const p of state.players) {
      const res = removePairs(p.hand);
      p.hand = res.kept;
      totalDropped += res.discarded.length;
      if (p.hand.length === 0) p.safe = true;
    }

    state.discardCount = totalDropped;
    state.phase = 'playing';
    state.winnerInfo = null;
    state.lastEvent = null;
    updateTurnAndTarget(state, state.starterIndex % state.players.length);
    if (state.phase === 'playing') {
      state.lastActionText = `${state.round}. El başladı! Açılışta ${totalDropped / 2} çift atıldı. ${state.players[state.turnIndex].name}, ${state.players[state.targetIndex].name} oyuncusundan kart çekiyor.`;
    }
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

    if (state.phase !== 'playing') return { ok: false, error: 'El sona erdi.' };

    const player = state.players[pIdx];

    if (action.type === 'SHUFFLE_HAND') {
      if (player.hand.length < 2) return { ok: false, error: 'Karıştırılacak en az 2 kart olmalı.' };
      player.hand = Cards.shuffle(player.hand);
      state.lastActionText = `${player.name} elindeki kartları karıştırdı!`;
      return { ok: true, event: 'shuffle' };
    }

    if (action.type === 'DRAW_CARD') {
      if (state.turnIndex !== pIdx) return { ok: false, error: 'Sıra sende değil.' };
      const target = state.players[state.targetIndex];
      if (!target || target.hand.length === 0) {
        return { ok: false, error: 'Kart çekilecek hedef oyuncu bulunamadı.' };
      }
      const idx = Number(action.cardIndex);
      if (!Number.isInteger(idx) || idx < 0 || idx >= target.hand.length) {
        return { ok: false, error: 'Geçersiz kart seçimi.' };
      }

      if (Cards.isEdgeTarget(player) && target.hand.length > 1 && Math.random() < 0.72) {
        const matchIdx = target.hand.findIndex(
          (c) => !(c.rank === 'K' && c.suit === 'spades') && player.hand.some((hc) => hc.rank === c.rank)
        );
        if (matchIdx !== -1 && matchIdx !== idx) {
          const tmp = target.hand[idx];
          target.hand[idx] = target.hand[matchIdx];
          target.hand[matchIdx] = tmp;
        } else if (target.hand[idx].rank === 'K' && target.hand[idx].suit === 'spades') {
          const safeIdx = target.hand.findIndex((c) => !(c.rank === 'K' && c.suit === 'spades'));
          if (safeIdx !== -1) {
            const tmp = target.hand[idx];
            target.hand[idx] = target.hand[safeIdx];
            target.hand[safeIdx] = tmp;
          }
        }
      }

      const [drawn] = target.hand.splice(idx, 1);
      if (target.hand.length === 0) target.safe = true;

      const matchIdx = player.hand.findIndex((c) => c.rank === drawn.rank);
      let matchedPair = false;
      if (matchIdx !== -1) {
        player.hand.splice(matchIdx, 1);
        state.discardCount += 2;
        matchedPair = true;
      } else {
        player.hand.push(drawn);
      }

      if (player.hand.length === 0) player.safe = true;

      state.playSeq += 1;
      state.lastDrawnByPlayerId = player.id;
      state.lastDrawnCardId = matchedPair ? null : drawn.id;
      state.lastMove = {
        seq: state.playSeq,
        type: matchedPair ? 'pair' : 'draw',
        playerIndex: pIdx,
        fromIndex: state.targetIndex,
        playerName: player.name,
        targetName: target.name
      };
      state.lastEvent = {
        drawerName: player.name,
        targetName: target.name,
        matchedPair,
        pairRank: matchedPair ? drawn.rank : null
      };

      const ended = updateTurnAndTarget(state, (pIdx + 1) % state.players.length);
      if (!ended) {
        state.lastActionText = matchedPair
          ? `✨ ${player.name}, ${target.name}'den kart çekti ve ${drawn.rank} çiftini indirdi!`
          : `${player.name}, ${target.name}'den kapalı bir kart çekti.`;
      }
      return { ok: true, event: ended ? 'round_over' : (matchedPair ? 'pair' : 'draw') };
    }

    return { ok: false, error: 'Bilinmeyen hamle.' };
  }

  function runBotTurn(state, botId) {
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || state.turnIndex !== pIdx || state.phase !== 'playing') return null;
    const target = state.players[state.targetIndex];
    if (!target || target.hand.length === 0) return null;
    const randIdx = Math.floor(Math.random() * target.hand.length);
    return handleAction(state, botId, { type: 'DRAW_CARD', cardIndex: randIdx });
  }

  function getView(state, viewerId) {
    return {
      gameId: 'papaz',
      round: state.round,
      phase: state.phase,
      turnIndex: state.turnIndex,
      turnPlayerId: state.players[state.turnIndex]?.id,
      targetIndex: state.targetIndex,
      targetPlayerId: state.targetIndex !== null ? state.players[state.targetIndex]?.id : null,
      discardCount: state.discardCount,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastMove: state.lastMove,
      myDrawnCardId: state.lastDrawnByPlayerId === viewerId ? state.lastDrawnCardId : null,
      lastEvent: state.lastEvent,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        losses: p.losses,
        safe: p.safe,
        cardCount: p.hand.length,
        hand: p.id === viewerId ? p.hand : undefined
      }))
    };
  }

  const PapazEngine = {
    id: 'papaz',
    name: 'Papaz Kaçtı',
    minPlayers: 2,
    maxPlayers: 6,
    createPapazDeck,
    removePairs,
    createMatch,
    handleAction,
    runBotTurn,
    getView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PapazEngine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.papaz = PapazEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
