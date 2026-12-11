(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function createMatch(players, options = {}) {
    const targetScore = Number(options.targetScore) || 101;
    const teamMode = players.length === 4 && options.teamMode === 'team';

    const state = {
      gameId: 'pisti',
      options: { targetScore, teamMode },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        team: teamMode ? (i % 2) : i,
        score: 0,
        lastRoundPts: 0,
        hand: [],
        captured: [],
        pistiCount: 0,
        valePistiCount: 0,
        pistiCards: []
      })),
      round: 0,
      dealerIndex: 0,
      turnIndex: 0,
      phase: 'playing', // 'playing' | 'round_over' | 'match_over'
      deck: [],
      tablePile: [],
      floorHiddenCount: 0,
      dealSeq: 0,
      playSeq: 0,
      lastMove: null,
      lastCapturerIndex: null,
      lastEvent: null,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function dealFourEach(state) {
    state.dealSeq += 1;
    if (state.players.some(Cards.isEdgeTarget) && state.deck.length >= state.players.length * 4) {
      const topCard = state.tablePile.length > 0 ? state.tablePile[state.tablePile.length - 1] : null;
      state.deck = Cards.pickBestDeal(
        state.players,
        () => Cards.shuffle(state.deck),
        (d, tIdx) => {
          const hand = d.slice(tIdx * 4, (tIdx + 1) * 4);
          let s = 0;
          for (const c of hand) {
            if (topCard && c.rank === topCard.rank) s += 26;
            if (c.rank === 'J') s += 20;
            else if (c.rank === 'A') s += 8;
            if (c.suit === 'diamonds' && c.rank === '10') s += 16;
            if (c.suit === 'clubs' && c.rank === '2') s += 12;
          }
          return s;
        }
      );
    }
    for (const p of state.players) {
      p.hand = state.deck.splice(0, 4);
    }
  }

  function startRound(state) {
    state.round += 1;
    state.deck = Cards.shuffle(Cards.createDeck(1));
    state.tablePile = state.deck.splice(0, 4);
    state.floorHiddenCount = 3;
    state.playSeq += 1;
    state.lastCapturerIndex = null;
    state.lastEvent = null;
    state.winnerInfo = null;
    state.phase = 'playing';
    for (const p of state.players) {
      p.hand = [];
      p.captured = [];
      p.pistiCount = 0;
      p.valePistiCount = 0;
      p.pistiCards = [];
      p.lastRoundPts = 0;
    }
    dealFourEach(state);
    state.turnIndex = (state.dealerIndex + 1) % state.players.length;
    const top = state.tablePile[state.tablePile.length - 1];
    state.lastActionText = `${state.round}. El başladı! Yerdeki açık kart: ${Cards.formatCardText(top)}.`;
  }

  function scoreCapturedCards(cards, pistiCount, valePistiCount) {
    let pts = pistiCount * 10 + valePistiCount * 20;
    for (const c of cards) {
      if (c.rank === 'A') pts += 1;
      else if (c.rank === 'J') pts += 1;
      else if (c.suit === 'diamonds' && c.rank === '10') pts += 3;
      else if (c.suit === 'clubs' && c.rank === '2') pts += 2;
    }
    return pts;
  }

  function finalizeRound(state) {
    // Remaining table cards go to the last player who captured
    if (state.tablePile.length > 0 && state.lastCapturerIndex !== null) {
      state.players[state.lastCapturerIndex].captured.push(...state.tablePile);
      state.tablePile = [];
    }

    const roundBreakdown = [];

    if (state.options.teamMode) {
      const teams = [0, 1].map((tIdx) => {
        const members = state.players.filter((p) => p.team === tIdx);
        const cards = members.flatMap((m) => m.captured);
        const pistis = members.reduce((s, m) => s + m.pistiCount, 0);
        const valePistis = members.reduce((s, m) => s + m.valePistiCount, 0);
        return {
          team: tIdx,
          label: members.map((m) => m.name).join(' & '),
          members,
          cards,
          cardCount: cards.length,
          pts: scoreCapturedCards(cards, pistis, valePistis),
          pistis,
          valePistis
        };
      });
      if (teams[0].cardCount > teams[1].cardCount) teams[0].pts += 3;
      else if (teams[1].cardCount > teams[0].cardCount) teams[1].pts += 3;

      for (const t of teams) {
        for (const m of t.members) {
          m.score += t.pts;
          m.lastRoundPts = t.pts;
        }
        roundBreakdown.push({
          name: t.label,
          cardCount: t.cardCount,
          roundPts: t.pts,
          totalPts: t.members[0].score,
          pistis: t.pistis + t.valePistis
        });
      }
    } else {
      const counts = state.players.map((p) => p.captured.length);
      const maxCount = Math.max(...counts);
      const leaders = counts.filter((c) => c === maxCount).length;

      for (const p of state.players) {
        let pts = scoreCapturedCards(p.captured, p.pistiCount, p.valePistiCount);
        if (p.captured.length === maxCount && leaders === 1 && maxCount > 0) {
          pts += 3;
        }
        p.score += pts;
        p.lastRoundPts = pts;
        roundBreakdown.push({
          name: p.name,
          cardCount: p.captured.length,
          roundPts: pts,
          totalPts: p.score,
          pistis: p.pistiCount + p.valePistiCount
        });
      }
    }

    const topScore = Math.max(...state.players.map((p) => p.score));
    const topPlayers = state.players.filter((p) => p.score === topScore);
    const uniqueTeams = new Set(topPlayers.map((p) => p.team));
    const matchOver = topScore >= state.options.targetScore && uniqueTeams.size === 1;

    state.phase = matchOver ? 'match_over' : 'round_over';
    const winnerLabel = state.options.teamMode
      ? topPlayers.map((p) => p.name).join(' & ')
      : topPlayers[0].name;

    state.winnerInfo = {
      matchOver,
      title: matchOver ? `Maç Bitti! Kazanan: ${winnerLabel}` : `${state.round}. El Sona Erdi`,
      detail: matchOver
        ? `${topScore} puana ulaşarak masayı kazandı!`
        : `Hedef: ${state.options.targetScore} puan. Sıradaki el için hazır ol!`,
      breakdown: roundBreakdown
    };
  }

  function handleAction(state, playerId, action) {
    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over' && state.phase !== 'match_over') {
        return { ok: false, error: 'El henüz bitmedi.' };
      }
      state.dealerIndex = (state.dealerIndex + 1) % state.players.length;
      startRound(state);
      return { ok: true, event: 'new_round' };
    }

    if (state.phase !== 'playing') return { ok: false, error: 'Oyun şu an beklemede.' };
    if (state.turnIndex !== pIdx) return { ok: false, error: 'Sıra sende değil.' };

    const player = state.players[pIdx];
    const cIdx = player.hand.findIndex((c) => c.id === action.cardId);
    if (cIdx === -1) return { ok: false, error: 'Seçilen kart elinde yok.' };

    const [played] = player.hand.splice(cIdx, 1);
    const topCard = state.tablePile.length > 0 ? state.tablePile[state.tablePile.length - 1] : null;
    let event = 'card';
    state.playSeq += 1;

    const matchesRank = topCard && played.rank === topCard.rank;
    const isJackCapture = topCard && played.rank === 'J';

    if (matchesRank || isJackCapture) {
      const wasSingle = state.tablePile.length === 1;
      const capturedCount = state.tablePile.length + 1;
      player.captured.push(...state.tablePile, played);
      state.tablePile = [];
      state.floorHiddenCount = 0;
      state.lastCapturerIndex = pIdx;

      if (wasSingle && played.rank === 'J' && topCard.rank === 'J') {
        player.valePistiCount += 1;
        player.pistiCards.push({ card: played, isVale: true });
        event = 'pisti';
        state.lastActionText = `🔥 ${player.name} VALE PİŞTİ YAPTI! (+20 puan)`;
      } else if (wasSingle && matchesRank) {
        player.pistiCount += 1;
        player.pistiCards.push({ card: played, isVale: false });
        event = 'pisti';
        state.lastActionText = `⚡ ${player.name} PİŞTİ YAPTI! (${Cards.formatCardText(played)}, +10 puan)`;
      } else {
        state.lastActionText = `${player.name}, ${Cards.formatCardText(played)} ile yerdeki ${capturedCount} kartı topladı.`;
      }
      state.lastEvent = { type: event, playerName: player.name, card: played, capturedCount };
      state.lastMove = { seq: state.playSeq, type: event === 'pisti' ? 'pisti' : 'capture', playerIndex: pIdx, playerName: player.name, card: played, capturedCount };
    } else {
      state.tablePile.push(played);
      state.lastActionText = `${player.name} yere ${Cards.formatCardText(played)} attı.`;
      state.lastEvent = { type: 'play', playerName: player.name, card: played };
      state.lastMove = { seq: state.playSeq, type: 'play', playerIndex: pIdx, playerName: player.name, card: played };
    }

    // Advance turn or deal next 4 or finish round
    const allHandsEmpty = state.players.every((p) => p.hand.length === 0);
    if (allHandsEmpty) {
      if (state.deck.length >= state.players.length * 4) {
        dealFourEach(state);
        state.turnIndex = (state.dealerIndex + 1) % state.players.length;
      } else {
        finalizeRound(state);
        return { ok: true, event: 'round_over' };
      }
    } else {
      state.turnIndex = (state.turnIndex + 1) % state.players.length;
    }

    return { ok: true, event };
  }

  function runBotTurn(state, botId) {
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || state.turnIndex !== pIdx || state.phase !== 'playing') return null;

    const bot = state.players[pIdx];
    const topCard = state.tablePile.length > 0 ? state.tablePile[state.tablePile.length - 1] : null;
    let chosen = null;

    if (topCard) {
      // Prefer exact rank match (especially for Pişti!)
      chosen = bot.hand.find((c) => c.rank === topCard.rank);
      // Use Jack only if pile has >= 2 cards or valuable cards (or forced)
      if (!chosen) {
        const hasValuable = state.tablePile.some(
          (c) => c.rank === 'A' || c.rank === 'J' || (c.suit === 'diamonds' && c.rank === '10') || (c.suit === 'clubs' && c.rank === '2')
        );
        if (state.tablePile.length >= 3 || hasValuable) {
          chosen = bot.hand.find((c) => c.rank === 'J');
        }
      }
    }

    if (!chosen) {
      // Avoid throwing A, J, ♦10, ♣2, or Jacks onto empty/safe table if avoidable
      const safe = bot.hand.filter(
        (c) => c.rank !== 'J' && c.rank !== 'A' && !(c.suit === 'diamonds' && c.rank === '10') && !(c.suit === 'clubs' && c.rank === '2')
      );
      chosen = safe[0] || bot.hand[0];
    }

    return handleAction(state, botId, { type: 'PLAY_CARD', cardId: chosen.id });
  }

  function getView(state, viewerId) {
    const topCard = state.tablePile.length > 0 ? state.tablePile[state.tablePile.length - 1] : null;
    const startIdx = Math.max(0, state.tablePile.length - 4);
    const visiblePile = [];
    for (let i = startIdx; i < state.tablePile.length; i++) {
      if (i < state.floorHiddenCount) {
        visiblePile.push({ faceDown: true });
      } else {
        visiblePile.push({ faceDown: false, card: state.tablePile[i] });
      }
    }
    return {
      gameId: 'pisti',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnIndex: state.turnIndex,
      turnPlayerId: state.players[state.turnIndex]?.id,
      deckCount: state.deck.length,
      pileCount: state.tablePile.length,
      visiblePile,
      topCard,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastMove: state.lastMove,
      lastEvent: state.lastEvent,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => {
        const teamMembers = state.options.teamMode ? state.players.filter((m) => m.team === p.team) : [p];
        const roundPts = state.phase === 'playing'
          ? teamMembers.reduce((sum, m) => sum + scoreCapturedCards(m.captured, m.pistiCount, m.valePistiCount), 0)
          : p.lastRoundPts;
        const liveTotal = state.phase === 'playing'
          ? (p.score + roundPts)
          : p.score;
        return {
          id: p.id,
          name: p.name,
          isBot: p.isBot,
          seat: p.seat,
          team: p.team,
          score: p.score,
          roundPts,
          liveTotal,
          cardCount: p.hand.length,
          capturedCount: p.captured.length,
          pistiCount: p.pistiCount + p.valePistiCount,
          pistiCards: p.pistiCards,
          hand: p.id === viewerId ? p.hand : undefined
        };
      })
    };
  }

  const PistiEngine = {
    id: 'pisti',
    name: 'Pişti',
    minPlayers: 2,
    maxPlayers: 4,
    createMatch,
    handleAction,
    runBotTurn,
    getView
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PistiEngine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.pisti = PistiEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
