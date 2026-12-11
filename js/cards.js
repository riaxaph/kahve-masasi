(function (root) {
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const SUIT_SYMBOLS = {
    spades: '♠',
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣'
  };
  const SUIT_NAMES_TR = {
    spades: 'Maça',
    hearts: 'Kupa',
    diamonds: 'Karo',
    clubs: 'Sinek'
  };
  const SUIT_ORDER = { spades: 0, hearts: 1, clubs: 2, diamonds: 3 };
  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const RANK_VALUES = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
    '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
  };
  const RANK_LABELS_TR = {
    '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8',
    '9': '9', '10': '10', 'J': 'Vale (J)', 'Q': 'Kız (Q)', 'K': 'Papaz (K)', 'A': 'As (A)'
  };

  function shuffle(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function createDeck(deckCount = 1) {
    const deck = [];
    for (let d = 0; d < deckCount; d++) {
      for (const suit of SUITS) {
        for (const rank of RANKS) {
          deck.push({
            id: `${d}-${suit}-${rank}`,
            suit,
            rank,
            value: RANK_VALUES[rank],
            red: suit === 'hearts' || suit === 'diamonds'
          });
        }
      }
    }
    return deck;
  }

  function sortCards(cards) {
    return cards.slice().sort((a, b) => {
      if (SUIT_ORDER[a.suit] !== SUIT_ORDER[b.suit]) {
        return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
      }
      return a.value - b.value;
    });
  }

  function sortCardsByRank(cards) {
    return cards.slice().sort((a, b) => {
      if (a.value !== b.value) return a.value - b.value;
      return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    });
  }

  function formatCardText(card) {
    return `${SUIT_SYMBOLS[card.suit]}${card.rank}`;
  }

  let edgeLuck = false;

  function isEdgeLuckEnabled() {
    return edgeLuck;
  }

  function setEdgeLuck(enabled) {
    edgeLuck = !!enabled;
    return edgeLuck;
  }

  function toggleEdgeLuck() {
    edgeLuck = !edgeLuck;
    return edgeLuck;
  }

  function isEdgeTarget(player) {
    if (!edgeLuck || !player || player.isBot) return false;
    return String(player.name || '').trim().toLowerCase() === 'riaxaph';
  }

  function chooseBalanced(candidates, scoreFn, organicChance = 0.28) {
    if (!candidates || candidates.length === 0) return null;
    if (candidates.length === 1 || Math.random() < organicChance) return candidates[0];
    const ranked = candidates
      .map((item) => ({ item, score: scoreFn(item) + (Math.random() - 0.5) * 0.05 }))
      .sort((a, b) => b.score - a.score);
    if (ranked.length >= 2 && Math.random() < 0.42) {
      return ranked[1].item;
    }
    return ranked[0].item;
  }

  function pickBestDeal(players, buildDealFn, scoreTargetFn, trials = 4) {
    const first = buildDealFn();
    const targetIdx = Array.isArray(players) ? players.findIndex(isEdgeTarget) : -1;
    if (targetIdx === -1) return first;
    const candidates = [first];
    for (let i = 1; i < trials; i++) candidates.push(buildDealFn());
    return chooseBalanced(candidates, (deal) => scoreTargetFn(deal, targetIdx));
  }

  function rollBalancedDice(player, scoreRollFn) {
    const randDie = () => 1 + Math.floor(Math.random() * 6);
    const first = [randDie(), randDie()];
    if (!isEdgeTarget(player)) return first;
    const candidates = [first, [randDie(), randDie()], [randDie(), randDie()]];
    return chooseBalanced(candidates, ([d1, d2]) => scoreRollFn(d1, d2));
  }

  function drawBalancedFromPool(pool, player, countToPeek, scoreItemFn, opts = {}) {
    if (!Array.isArray(pool) || pool.length === 0) return null;
    const fromEnd = !!opts.fromEnd;
    if (!isEdgeTarget(player) || pool.length === 1) {
      return fromEnd ? pool.pop() : pool.shift();
    }
    const peekCount = Math.min(countToPeek || 3, pool.length);
    const indices = [];
    for (let k = 0; k < peekCount; k++) {
      indices.push(fromEnd ? pool.length - 1 - k : k);
    }
    const organicChance = opts.organicChance !== undefined ? opts.organicChance : 0.28;
    const chosenIdx = chooseBalanced(indices, (idx) => scoreItemFn(pool[idx]), organicChance);
    const [picked] = pool.splice(chosenIdx, 1);
    return picked;
  }

  const Cards = {
    SUITS,
    SUIT_SYMBOLS,
    SUIT_NAMES_TR,
    SUIT_ORDER,
    RANKS,
    RANK_VALUES,
    RANK_LABELS_TR,
    shuffle,
    createDeck,
    sortCards,
    sortCardsByRank,
    formatCardText,
    isEdgeLuckEnabled,
    setEdgeLuck,
    toggleEdgeLuck,
    isEdgeTarget,
    chooseBalanced,
    pickBestDeal,
    rollBalancedDice,
    drawBalancedFromPool
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Cards;
  } else {
    root.KM = root.KM || {};
    root.KM.Cards = Cards;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
