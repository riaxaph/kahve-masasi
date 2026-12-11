(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];
  const COLOR_LABELS_TR = {
    red: 'Kırmızı',
    blue: 'Mavi',
    green: 'Yeşil',
    yellow: 'Sarı',
    wild: 'Joker'
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function createUnoDeck() {
    const deck = [];
    let uid = 0;
    for (const color of UNO_COLORS) {
      deck.push({ id: `u_${uid++}`, color, value: '0', type: 'number', points: 0 });
      const copies = ['1','2','3','4','5','6','7','8','9','skip','reverse','draw2'];
      for (const v of copies) {
        const isNum = /^\d+$/.test(v);
        const pts = isNum ? Number(v) : 20;
        const type = isNum ? 'number' : 'action';
        deck.push({ id: `u_${uid++}`, color, value: v, type, points: pts });
        deck.push({ id: `u_${uid++}`, color, value: v, type, points: pts });
      }
    }
    for (let i = 0; i < 4; i++) {
      deck.push({ id: `u_${uid++}`, color: 'wild', value: 'wild', type: 'wild', points: 50 });
      deck.push({ id: `u_${uid++}`, color: 'wild', value: 'wild4', type: 'wild', points: 50 });
    }
    return deck;
  }

  function canPlayCard(card, topCard, activeColor) {
    if (!card || !topCard) return false;
    if (card.type === 'wild') return true;
    if (card.color === activeColor) return true;
    if (card.value === topCard.value) return true;
    return false;
  }

  function cardLabel(card) {
    if (!card) return '';
    if (card.value === 'skip') return 'Pas ⊘';
    if (card.value === 'reverse') return 'Yön ⇄';
    if (card.value === 'draw2') return '+2';
    if (card.value === 'wild') return 'Renk Seç 🎨';
    if (card.value === 'wild4') return '+4 🎨';
    return card.value;
  }

  function replenishDeck(state) {
    if (state.deck.length > 0) return;
    if (state.discardPile.length <= 1) return;
    const top = state.discardPile.pop();
    state.deck = shuffle(state.discardPile);
    state.discardPile = [top];
  }

  function drawCards(state, count, player = null, topCard = null) {
    const out = [];
    for (let i = 0; i < count; i++) {
      replenishDeck(state);
      if (state.deck.length === 0) break;
      if (player && count === 1 && topCard) {
        out.push(Cards.drawBalancedFromPool(
          state.deck,
          player,
          3,
          (c) => {
            if (!canPlayCard(c, topCard, state.activeColor)) return 0;
            if (c.value === 'wild4' || c.value === 'wild') return 26;
            if (c.type === 'action') return 20;
            return 15;
          },
          { fromEnd: false }
        ));
      } else {
        out.push(state.deck.shift());
      }
    }
    return out;
  }

  function stepIndex(state, fromIdx, steps = 1) {
    const n = state.players.length;
    return ((fromIdx + state.direction * steps) % n + n) % n;
  }

  function createMatch(players, options = {}) {
    const targetScore = Number(options.targetScore) || 300;
    const state = {
      gameId: 'uno',
      options: { targetScore },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        score: 0,
        hand: [],
        saidUno: false
      })),
      round: 0,
      turnIndex: 0,
      direction: 1, // 1 clockwise, -1 counter-clockwise
      phase: 'playing', // 'playing' | 'round_over' | 'match_over'
      deck: [],
      discardPile: [],
      activeColor: 'red',
      drawnPlayableCardId: null,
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
    const someoneWon = state.players.some((p) => p.score >= state.options.targetScore);
    if (someoneWon) {
      state.round = 0;
      state.players.forEach((p) => { p.score = 0; });
    }
    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    state.direction = 1;
    state.phase = 'playing';
    state.turnIndex = (state.round - 1) % state.players.length;
    state.drawnPlayableCardId = null;
    state.lastMove = null;
    state.winnerInfo = null;

    const deal = Cards.pickBestDeal(
      state.players,
      () => {
        const d = shuffle(createUnoDeck());
        const hands = state.players.map(() => d.splice(0, 7));
        return { deck: d, hands };
      },
      (cand, tIdx) => {
        const h = cand.hands[tIdx];
        const counts = {};
        let s = 0;
        for (const c of h) {
          if (c.value === 'wild4') s += 20;
          else if (c.value === 'wild') s += 14;
          else if (c.type === 'action') s += 10;
          if (c.color !== 'wild') counts[c.color] = (counts[c.color] || 0) + 1;
        }
        return s + Math.max(0, ...Object.values(counts)) * 2;
      }
    );
    state.players.forEach((p, i) => {
      p.hand = deal.hands[i];
      p.saidUno = false;
    });
    const fullDeck = deal.deck;

    const firstNumIdx = fullDeck.findIndex((c) => c.type === 'number');
    const [starterCard] = firstNumIdx !== -1 ? fullDeck.splice(firstNumIdx, 1) : [fullDeck.shift()];
    state.discardPile = [starterCard];
    state.activeColor = starterCard.color === 'wild' ? UNO_COLORS[0] : starterCard.color;
    state.deck = fullDeck;

    const cur = state.players[state.turnIndex];
    state.lastActionText = `${state.round}. UNO Eli başladı! Açık kart: ${COLOR_LABELS_TR[state.activeColor]} ${cardLabel(starterCard)}. Sıra ${cur.name}'de.`;
  }

  function finishUnoRound(state, winnerIdx) {
    const winner = state.players[winnerIdx];
    let gained = 0;
    const breakdown = [];
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      if (i !== winnerIdx) {
        gained += p.hand.reduce((s, c) => s + c.points, 0);
      }
    }
    winner.score += gained;
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      breakdown.push({
        name: p.name,
        status: i === winnerIdx ? 'UNO Şampiyonu!' : `${p.hand.length} kart kaldı`,
        roundPts: i === winnerIdx ? gained : 0,
        totalPts: p.score
      });
    }

    const isMatchOver = winner.score >= state.options.targetScore;
    state.phase = isMatchOver ? 'match_over' : 'round_over';
    state.winnerInfo = {
      winnerId: winner.id,
      title: isMatchOver ? `🏆 UNO Maç Şampiyonu: ${winner.name}!` : `🎉 ${winner.name} Eli Kazandı (+${gained}p)!`,
      detail: isMatchOver
        ? `${state.options.targetScore} puan hedefine ilk ulaşan oyuncu!`
        : 'Rakiplerin elinde kalan kart puanları kazanana yazıldı.',
      breakdown
    };
    state.lastActionText = state.winnerInfo.title;
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over' && state.phase !== 'match_over') {
        return { ok: false, error: 'Yeni el henüz başlatılamaz.' };
      }
      startRound(state);
      return { ok: true, event: 'deal' };
    }

    if (state.phase !== 'playing') return { ok: false, error: 'El zaten bitti.' };

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };
    const player = state.players[pIdx];

    if (action.type === 'CALL_UNO') {
      if (player.hand.length <= 2) {
        player.saidUno = true;
        state.lastActionText = `🔥 ${player.name}: "UNO!" dedi!`;
        return { ok: true, event: 'notify' };
      }
      return { ok: false, error: 'UNO demek için elinde en fazla 2 kart olmalı.' };
    }

    if (action.type === 'CATCH_UNO') {
      const target = state.players.find((p) => p.id === action.targetId);
      if (!target || target.id === player.id) return { ok: false, error: 'Hedef geçersiz.' };
      if (target.hand.length !== 1 || target.saidUno) {
        return { ok: false, error: `${target.name} UNO kuralını ihlal etmedi.` };
      }
      const penalty = drawCards(state, 2);
      target.hand.push(...penalty);
      target.saidUno = false;
      state.playSeq += 1;
      state.lastActionText = `🚨 ${player.name}, ${target.name}'i UNO demediği için yakaladı! (+2 ceza kartı)`;
      return { ok: true, event: 'card' };
    }

    if (pIdx !== state.turnIndex) return { ok: false, error: 'Sıra sende değil!' };
    const topCard = state.discardPile[state.discardPile.length - 1];

    if (action.type === 'DRAW_CARD') {
      if (state.drawnPlayableCardId) {
        return { ok: false, error: 'Az önce çektiğin kartı oynayabilir veya "Sırayı Geç" diyebilirsin.' };
      }
      const drawn = drawCards(state, 1, player, topCard);
      if (drawn.length === 0) {
        state.turnIndex = stepIndex(state, pIdx, 1);
        state.lastActionText = `Deste boş! Sıra ${state.players[state.turnIndex].name}'de.`;
        return { ok: true, event: 'card' };
      }
      const card = drawn[0];
      player.hand.push(card);
      player.saidUno = false;
      state.playSeq += 1;
      state.lastMove = { type: 'draw', playerIndex: pIdx, card };

      if (canPlayCard(card, topCard, state.activeColor)) {
        state.drawnPlayableCardId = card.id;
        state.lastActionText = `${player.name} 1 kart çekti — elinde oynayabilir veya pas geçebilir.`;
      } else {
        state.drawnPlayableCardId = null;
        state.turnIndex = stepIndex(state, pIdx, 1);
        state.lastActionText = `${player.name} yerden 1 kart çekti. Sıra ${state.players[state.turnIndex].name}'de.`;
      }
      return { ok: true, event: 'card' };
    }

    if (action.type === 'PASS_AFTER_DRAW') {
      if (!state.drawnPlayableCardId) return { ok: false, error: 'Önce kart çekmelisin.' };
      state.drawnPlayableCardId = null;
      state.turnIndex = stepIndex(state, pIdx, 1);
      state.playSeq += 1;
      state.lastActionText = `${player.name} çektiği kartı elinde tutup sırayı geçti.`;
      return { ok: true, event: 'card' };
    }

    if (action.type === 'PLAY_CARD') {
      const cIdx = player.hand.findIndex((c) => c.id === action.cardId);
      if (cIdx === -1) return { ok: false, error: 'Kart elinde yok.' };
      const card = player.hand[cIdx];

      if (state.drawnPlayableCardId && card.id !== state.drawnPlayableCardId) {
        return { ok: false, error: 'Çektiğin kartı ya oynamalı ya da sırayı geçmelisin.' };
      }
      if (!canPlayCard(card, topCard, state.activeColor)) {
        return { ok: false, error: 'Bu kart yerdeki renge veya değere uymuyor.' };
      }

      if (card.type === 'wild') {
        const chosenColor = UNO_COLORS.includes(action.chosenColor) ? action.chosenColor : UNO_COLORS[0];
        state.activeColor = chosenColor;
      } else {
        state.activeColor = card.color;
      }

      player.hand.splice(cIdx, 1);
      state.discardPile.push(card);
      state.drawnPlayableCardId = null;
      state.playSeq += 1;
      state.lastMove = { type: 'play', playerIndex: pIdx, card };

      if (player.hand.length === 0) {
        finishUnoRound(state, pIdx);
        return { ok: true, event: 'win' };
      }

      if (player.hand.length > 1) player.saidUno = false;

      let steps = 1;
      let extraMsg = '';
      if (card.value === 'reverse') {
        if (state.players.length === 2) {
          steps = 2;
          extraMsg = ' (Yön değişti → sıra tekrar oyuncuda!)';
        } else {
          state.direction *= -1;
          extraMsg = ' (Oyun yönü tersine döndü!)';
        }
      } else if (card.value === 'skip') {
        const skipped = state.players[stepIndex(state, pIdx, 1)];
        steps = 2;
        extraMsg = ` (${skipped.name} pas geçildi!)`;
      } else if (card.value === 'draw2') {
        const victim = state.players[stepIndex(state, pIdx, 1)];
        const add = drawCards(state, 2);
        victim.hand.push(...add);
        victim.saidUno = false;
        steps = 2;
        extraMsg = ` (${victim.name} +2 kart çekti!)`;
      } else if (card.value === 'wild4') {
        const victim = state.players[stepIndex(state, pIdx, 1)];
        const add = drawCards(state, 4);
        victim.hand.push(...add);
        victim.saidUno = false;
        steps = 2;
        extraMsg = ` (${victim.name} +4 kart çekti, yeni renk ${COLOR_LABELS_TR[state.activeColor]}!)`;
      } else if (card.value === 'wild') {
        extraMsg = ` (Yeni renk: ${COLOR_LABELS_TR[state.activeColor]})`;
      }

      state.turnIndex = stepIndex(state, pIdx, steps);
      const nextP = state.players[state.turnIndex];
      state.lastActionText = `${player.name}: ${COLOR_LABELS_TR[card.color]} ${cardLabel(card)} attı${extraMsg}. Sıra ${nextP.name}'de.`;
      return { ok: true, event: 'card' };
    }

    return { ok: false, error: 'Bilinmeyen UNO komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase !== 'playing') return { ok: false };

    // Bot opportunistically catches anyone who has 1 card without calling UNO
    const unguarded = state.players.find((p) => p.id !== botId && p.hand.length === 1 && !p.saidUno);
    if (unguarded && Math.random() < 0.72) {
      handleAction(state, botId, { type: 'CATCH_UNO', targetId: unguarded.id });
    }

    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];
    const topCard = state.discardPile[state.discardPile.length - 1];

    const playable = bot.hand.filter((c) => {
      if (state.drawnPlayableCardId) return c.id === state.drawnPlayableCardId;
      return canPlayCard(c, topCard, state.activeColor);
    });

    if (playable.length === 0) {
      return handleAction(state, botId, { type: 'DRAW_CARD' });
    }

    // Prefer non-wild colored action/high-point cards before spending Wild / Wild+4
    playable.sort((a, b) => {
      const aWild = a.type === 'wild' ? 1 : 0;
      const bWild = b.type === 'wild' ? 1 : 0;
      if (aWild !== bWild) return aWild - bWild;
      return b.points - a.points;
    });
    const pick = playable[0];

    // Pick best dominant color in remaining hand for wild
    const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
    for (const c of bot.hand) {
      if (c.id !== pick.id && counts[c.color] !== undefined) counts[c.color]++;
    }
    const chosenColor = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'red';

    if (bot.hand.length === 2 && Math.random() < 0.85) {
      bot.saidUno = true;
    }

    return handleAction(state, botId, { type: 'PLAY_CARD', cardId: pick.id, chosenColor });
  }

  function getView(state, viewerId) {
    const topCard = state.discardPile[state.discardPile.length - 1] || null;
    const isMyTurn = state.players[state.turnIndex]?.id === viewerId;
    const me = state.players.find((p) => p.id === viewerId);

    const playableIds = isMyTurn && me && state.phase === 'playing'
      ? me.hand
          .filter((c) => (!state.drawnPlayableCardId || c.id === state.drawnPlayableCardId) && canPlayCard(c, topCard, state.activeColor))
          .map((c) => c.id)
      : [];

    return {
      gameId: 'uno',
      options: state.options,
      round: state.round,
      phase: state.phase,
      direction: state.direction,
      turnPlayerId: state.players[state.turnIndex]?.id,
      topCard,
      activeColor: state.activeColor,
      deckCount: state.deck.length,
      discardCount: state.discardPile.length,
      playableIds,
      drawnPlayableCardId: isMyTurn ? state.drawnPlayableCardId : null,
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
        cardCount: p.hand.length,
        saidUno: p.saidUno,
        hand: p.id === viewerId ? p.hand : null
      }))
    };
  }

  const Engine = {
    UNO_COLORS,
    COLOR_LABELS_TR,
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    canPlayCard
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.uno = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
