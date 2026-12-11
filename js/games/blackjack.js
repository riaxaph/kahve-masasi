(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  function evaluateBlackjackHand(cards) {
    let total = 0;
    let aces = 0;
    for (const c of cards) {
      if (c.rank === 'A') {
        aces++;
        total += 11;
      } else if (c.rank === 'K' || c.rank === 'Q' || c.rank === 'J' || c.rank === '10') {
        total += 10;
      } else {
        total += Number(c.rank) || 0;
      }
    }
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    const isSoft = aces > 0;
    const isBust = total > 21;
    const isNatural = cards.length === 2 && total === 21;
    return { total, isSoft, isBust, isNatural };
  }

  function cardBjValue(card) {
    if (card.rank === 'A') return 11;
    if (card.rank === 'K' || card.rank === 'Q' || card.rank === 'J' || card.rank === '10') return 10;
    return Number(card.rank) || 0;
  }

  function createShoe(deckCount = 4) {
    return Cards.shuffle(Cards.createDeck(deckCount));
  }

  function drawShoeCard(state, player = null, currentCards = []) {
    if (state.shoe.length < 15) {
      state.shoe = createShoe(4);
    }
    return Cards.drawBalancedFromPool(
      state.shoe,
      player,
      3,
      (c) => {
        const next = currentCards.concat([c]);
        const ev = evaluateBlackjackHand(next);
        if (ev.isBust) return -120;
        if (ev.total === 21) return 60;
        if (ev.total >= 19) return 42;
        if (ev.total >= 17) return 24;
        if (currentCards.length <= 1 && (cardBjValue(c) >= 10 || c.rank === 'A')) return 20;
        return ev.total;
      },
      { fromEnd: false }
    );
  }

  function createMatch(players, options = {}) {
    const startChips = Number(options.startChips) || 1000;
    const state = {
      gameId: 'blackjack',
      options: { startChips },
      players: players.map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        chips: startChips,
        score: startChips,
        hands: [], // [{ cards, bet, doubled, stood, busted, blackjack, splitFromAce, outcome, net }]
        activeHandIdx: 0,
        pendingBet: 0,
        hasBet: false
      })),
      round: 0,
      phase: 'betting', // 'betting' | 'playing' | 'dealer' | 'round_over' | 'match_over'
      turnIndex: 0,
      shoe: createShoe(4),
      dealerHand: [],
      dealerRevealed: false,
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
    if (state.shoe.length < 48) {
      state.shoe = createShoe(4);
    }
    state.dealerHand = [];
    state.dealerRevealed = false;
    state.phase = 'betting';
    state.turnIndex = 0;
    state.winnerInfo = null;
    state.lastMove = null;
    state.playSeq += 1;

    for (const p of state.players) {
      if (p.chips < 25) {
        p.chips += 500;
      }
      p.score = p.chips;
      p.hands = [];
      p.activeHandIdx = 0;
      p.pendingBet = Math.min(50, p.chips);
      p.hasBet = false;
    }

    state.lastActionText = `${state.round}. El bahisleri açıldı! Çip miktarını seçip onayla.`;
  }

  function dealCardsAfterBets(state) {
    state.dealSeq += 1;
    state.playSeq += 1;
    state.dealerHand = [drawShoeCard(state), drawShoeCard(state)];
    state.dealerRevealed = false;

    for (const p of state.players) {
      const bet = Math.max(10, Math.min(p.chips, p.pendingBet || 50));
      p.chips -= bet;
      p.score = p.chips;
      const cards = [drawShoeCard(state, p, [])];
      cards.push(drawShoeCard(state, p, cards));
      const ev = evaluateBlackjackHand(cards);
      p.hands = [{
        cards,
        bet,
        doubled: false,
        stood: ev.isNatural,
        busted: false,
        blackjack: ev.isNatural,
        isSplit: false,
        outcome: null,
        net: 0
      }];
      p.activeHandIdx = 0;
    }

    const dealerEval = evaluateBlackjackHand(state.dealerHand);
    if (dealerEval.isNatural) {
      // Dealer natural Blackjack: immediate reveal and settle
      state.dealerRevealed = true;
      settleRound(state, 'Krupiye Blackjack (21) açtı!');
      return;
    }

    state.phase = 'playing';
    advanceToNextActionableHand(state, 0, true);
  }

  function advanceToNextActionableHand(state, startSeatIdx, fromDeal = false) {
    const n = state.players.length;
    // First check remaining hands on current player if not fromDeal
    if (!fromDeal) {
      const curP = state.players[startSeatIdx];
      for (let h = curP.activeHandIdx + 1; h < curP.hands.length; h++) {
        const hand = curP.hands[h];
        if (!hand.stood && !hand.busted && !hand.blackjack && evaluateBlackjackHand(hand.cards).total < 21) {
          curP.activeHandIdx = h;
          state.turnIndex = startSeatIdx;
          state.lastActionText = `Sıra ${curP.name}'de (${h + 1}. Bölünmüş El).`;
          return;
        }
      }
    }

    const offset = fromDeal ? 0 : 1;
    for (let step = offset; step < n; step++) {
      const idx = fromDeal ? (startSeatIdx + step) : (startSeatIdx + step);
      if (idx >= n) break;
      const p = state.players[idx];
      for (let h = 0; h < p.hands.length; h++) {
        const hand = p.hands[h];
        const ev = evaluateBlackjackHand(hand.cards);
        if (!hand.stood && !hand.busted && !hand.blackjack && ev.total < 21) {
          state.turnIndex = idx;
          p.activeHandIdx = h;
          state.lastActionText = fromDeal
            ? `Kartlar dağıtıldı! Sıra ${p.name}'de.`
            : `Sıra ${p.name}'de (${ev.total} puan).`;
          return;
        }
      }
    }

    // All player hands finished: move to dealer phase
    const anyLiveHand = state.players.some((p) => p.hands.some((h) => !h.busted && !h.blackjack));
    state.dealerRevealed = true;
    state.playSeq += 1;
    if (!anyLiveHand) {
      settleRound(state, 'Tüm eller tamamlandı!');
    } else {
      state.phase = 'dealer';
      state.lastActionText = `Krupiye kapalı kartını açtı (${evaluateBlackjackHand(state.dealerHand).total})...`;
    }
  }

  function stepDealer(state) {
    if (state.phase !== 'dealer') return { ok: false, error: 'Krupiye sırası değil.' };
    state.dealerRevealed = true;
    const ev = evaluateBlackjackHand(state.dealerHand);
    if (ev.total < 17) {
      const c = drawShoeCard(state);
      state.dealerHand.push(c);
      state.playSeq += 1;
      const after = evaluateBlackjackHand(state.dealerHand);
      state.lastActionText = `Krupiye kart çekti (${Cards.formatCardText(c)}) → Toplam ${after.total}${after.isBust ? ' (YANDI!)' : ''}`;
      if (after.total >= 17) {
        settleRound(state, after.isBust ? 'Krupiye 21\'i geçti (Yandı)!' : `Krupiye ${after.total}\'de kaldı.`);
        return { ok: true, event: 'round_over' };
      }
      return { ok: true, event: 'card' };
    }
    settleRound(state, `Krupiye ${ev.total}\'de kaldı.`);
    return { ok: true, event: 'round_over' };
  }

  function settleRound(state, headline) {
    state.dealerRevealed = true;
    const dEval = evaluateBlackjackHand(state.dealerHand);
    const breakdown = [];

    for (const p of state.players) {
      let totalReturned = 0;
      let totalStaked = 0;
      const tags = [];

      for (const h of p.hands) {
        totalStaked += h.bet;
        const pEval = evaluateBlackjackHand(h.cards);
        let payout = 0;

        if (h.busted || pEval.isBust) {
          h.outcome = 'loss';
          payout = 0;
          tags.push('Yandı');
        } else if (h.blackjack && !dEval.isNatural) {
          h.outcome = 'blackjack';
          payout = h.bet + Math.floor(h.bet * 1.5);
          tags.push('BLACKJACK 3:2!');
        } else if (dEval.isNatural && !h.blackjack) {
          h.outcome = 'loss';
          payout = 0;
          tags.push('Kasa BJ');
        } else if (dEval.isBust || pEval.total > dEval.total) {
          h.outcome = 'win';
          payout = h.bet * 2;
          tags.push(`Kazandı (${pEval.total})`);
        } else if (pEval.total === dEval.total) {
          h.outcome = 'push';
          payout = h.bet;
          tags.push(`Berabere (${pEval.total})`);
        } else {
          h.outcome = 'loss';
          payout = 0;
          tags.push(`Kaybetti (${pEval.total})`);
        }
        h.net = payout - h.bet;
        totalReturned += payout;
      }

      p.chips += totalReturned;
      p.score = p.chips;
      const net = totalReturned - totalStaked;
      breakdown.push({
        name: p.name,
        status: tags.join(' / '),
        roundPts: net,
        totalPts: p.chips
      });
    }

    state.phase = 'round_over';
    state.winnerInfo = {
      title: `🃏 Krupiye: ${dEval.isBust ? `Yandı (${dEval.total})` : dEval.total}${dEval.isNatural ? ' (BLACKJACK)' : ''}`,
      detail: headline || 'El sonuçlandı.',
      breakdown
    };
    state.lastActionText = state.winnerInfo.title;
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'Yeni el şu an başlatılamaz.' };
      startRound(state);
      return { ok: true, event: 'deal' };
    }

    if (action.type === 'DEALER_STEP') {
      return stepDealer(state);
    }

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };
    const player = state.players[pIdx];

    if (action.type === 'PLACE_BET') {
      if (state.phase !== 'betting') return { ok: false, error: 'Bahis aşaması kapandı.' };
      if (player.hasBet) return { ok: false, error: 'Bahsini zaten onayladın.' };
      const rawAmt = action.amount === 'allin' ? player.chips : Number(action.amount);
      const amt = Math.max(10, Math.min(player.chips, Math.floor(rawAmt || player.pendingBet || 50)));
      player.pendingBet = amt;
      player.hasBet = true;
      state.playSeq += 1;
      state.lastActionText = `${player.name} ${amt}₺ bahis koydu.`;

      if (state.players.every((p) => p.hasBet)) {
        dealCardsAfterBets(state);
        return { ok: true, event: 'deal' };
      }
      const nextBetIdx = state.players.findIndex((p) => !p.hasBet);
      if (nextBetIdx !== -1) state.turnIndex = nextBetIdx;
      return { ok: true, event: 'card' };
    }

    if (state.phase !== 'playing' || pIdx !== state.turnIndex) {
      return { ok: false, error: 'Şu an sıra sende değil!' };
    }

    const hand = player.hands[player.activeHandIdx];
    if (!hand) return { ok: false, error: 'Aktif el bulunamadı.' };

    if (action.type === 'HIT') {
      const card = drawShoeCard(state, player, hand.cards);
      hand.cards.push(card);
      const ev = evaluateBlackjackHand(hand.cards);
      state.playSeq += 1;
      state.lastMove = { type: 'hit', playerIndex: pIdx, card };
      if (ev.isBust) {
        hand.busted = true;
        state.lastActionText = `${player.name} ${Cards.formatCardText(card)} çekti → ${ev.total} (YANDI!)`;
        advanceToNextActionableHand(state, pIdx, false);
      } else if (ev.total === 21) {
        hand.stood = true;
        state.lastActionText = `${player.name} ${Cards.formatCardText(card)} çekti → tam 21!`;
        advanceToNextActionableHand(state, pIdx, false);
      } else {
        state.lastActionText = `${player.name} kart çekti (Toplam: ${ev.total}).`;
      }
      return { ok: true, event: 'card' };
    }

    if (action.type === 'STAND') {
      hand.stood = true;
      state.playSeq += 1;
      const ev = evaluateBlackjackHand(hand.cards);
      state.lastActionText = `${player.name} ${ev.total} ile kaldı.`;
      advanceToNextActionableHand(state, pIdx, false);
      return { ok: true, event: 'card' };
    }

    if (action.type === 'DOUBLE') {
      if (hand.cards.length !== 2) return { ok: false, error: 'Sadece ilk 2 kartta 2x Katla yapılabilir.' };
      if (player.chips < hand.bet) return { ok: false, error: 'Katlamak için yeterli çipin yok.' };
      player.chips -= hand.bet;
      player.score = player.chips;
      hand.bet *= 2;
      hand.doubled = true;
      const card = drawShoeCard(state, player, hand.cards);
      hand.cards.push(card);
      const ev = evaluateBlackjackHand(hand.cards);
      hand.busted = ev.isBust;
      hand.stood = !ev.isBust;
      state.playSeq += 1;
      state.lastActionText = `${player.name} 2x KATLADI ve ${Cards.formatCardText(card)} çekti → ${ev.total}${ev.isBust ? ' (YANDI!)' : ''}`;
      advanceToNextActionableHand(state, pIdx, false);
      return { ok: true, event: 'card' };
    }

    if (action.type === 'SPLIT') {
      if (player.hands.length >= 2 || hand.cards.length !== 2) {
        return { ok: false, error: 'Sadece ilk elde ve bir kez bölme yapabilirsin.' };
      }
      if (cardBjValue(hand.cards[0]) !== cardBjValue(hand.cards[1])) {
        return { ok: false, error: 'Bölmek için kartların değeri eşit olmalı.' };
      }
      if (player.chips < hand.bet) return { ok: false, error: 'Bölmek için yeterli çipin yok.' };

      player.chips -= hand.bet;
      player.score = player.chips;
      const c1 = hand.cards[0];
      const c2 = hand.cards[1];
      const n1 = drawShoeCard(state, player, [c1]);
      const n2 = drawShoeCard(state, player, [c2]);
      player.hands = [
        { cards: [c1, n1], bet: hand.bet, doubled: false, stood: false, busted: false, blackjack: false, isSplit: true, outcome: null, net: 0 },
        { cards: [c2, n2], bet: hand.bet, doubled: false, stood: false, busted: false, blackjack: false, isSplit: true, outcome: null, net: 0 }
      ];
      player.activeHandIdx = 0;
      state.playSeq += 1;
      state.lastActionText = `${player.name} elini ikiye böldü!`;
      return { ok: true, event: 'card' };
    }

    return { ok: false, error: 'Bilinmeyen Blackjack komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase === 'dealer') return stepDealer(state);
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1) return { ok: false };
    const bot = state.players[pIdx];

    if (state.phase === 'betting') {
      const targetBot = bot.hasBet ? state.players.find((p) => p.isBot && !p.hasBet) : bot;
      if (!targetBot) return { ok: false };
      const betChoices = [25, 50, 100].filter((x) => x <= targetBot.chips);
      const amt = betChoices.length > 0 ? betChoices[Math.floor(Math.random() * betChoices.length)] : Math.min(25, targetBot.chips);
      return handleAction(state, targetBot.id, { type: 'PLACE_BET', amount: amt });
    }

    if (state.phase !== 'playing' || pIdx !== state.turnIndex) return { ok: false };
    const hand = bot.hands[bot.activeHandIdx];
    if (!hand) return { ok: false };
    const ev = evaluateBlackjackHand(hand.cards);
    const dealerUpVal = cardBjValue(state.dealerHand[0]);

    // Basic Blackjack strategy
    if (bot.hands.length === 1 && hand.cards.length === 2 && cardBjValue(hand.cards[0]) === cardBjValue(hand.cards[1]) && bot.chips >= hand.bet) {
      const pairVal = cardBjValue(hand.cards[0]);
      if (pairVal === 11 || pairVal === 8 || (pairVal === 9 && ![7, 10, 11].includes(dealerUpVal))) {
        return handleAction(state, botId, { type: 'SPLIT' });
      }
    }

    if (hand.cards.length === 2 && bot.chips >= hand.bet) {
      if (ev.total === 11 || (ev.total === 10 && dealerUpVal <= 9) || (ev.total === 9 && dealerUpVal >= 3 && dealerUpVal <= 6)) {
        return handleAction(state, botId, { type: 'DOUBLE' });
      }
    }

    if (!ev.isSoft) {
      if (ev.total >= 17) return handleAction(state, botId, { type: 'STAND' });
      if (ev.total >= 13 && dealerUpVal <= 6) return handleAction(state, botId, { type: 'STAND' });
      if (ev.total === 12 && dealerUpVal >= 4 && dealerUpVal <= 6) return handleAction(state, botId, { type: 'STAND' });
      return handleAction(state, botId, { type: 'HIT' });
    } else {
      if (ev.total >= 19) return handleAction(state, botId, { type: 'STAND' });
      if (ev.total === 18 && dealerUpVal <= 8) return handleAction(state, botId, { type: 'STAND' });
      return handleAction(state, botId, { type: 'HIT' });
    }
  }

  function getView(state) {
    const dealerCardsView = state.dealerHand.map((c, idx) =>
      (idx === 1 && !state.dealerRevealed) ? null : c
    );
    const dealerTotalText = state.dealerRevealed
      ? String(evaluateBlackjackHand(state.dealerHand).total)
      : (state.dealerHand[0] ? `${cardBjValue(state.dealerHand[0])} + ?` : '0');

    return {
      gameId: 'blackjack',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnPlayerId: state.players[state.turnIndex]?.id,
      dealerCards: dealerCardsView,
      dealerRevealed: state.dealerRevealed,
      dealerTotalText,
      shoeCount: state.shoe.length,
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
        chips: p.chips,
        score: p.chips,
        hasBet: p.hasBet,
        pendingBet: p.pendingBet,
        activeHandIdx: p.activeHandIdx,
        hands: p.hands.map((h) => ({
          ...h,
          eval: evaluateBlackjackHand(h.cards)
        }))
      }))
    };
  }

  const Engine = {
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    evaluateBlackjackHand
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.blackjack = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
