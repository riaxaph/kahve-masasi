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
    formatCardText
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Cards;
  } else {
    root.KM = root.KM || {};
    root.KM.Cards = Cards;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
