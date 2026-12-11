(function (root) {
  const Cards = typeof module !== 'undefined' && module.exports
    ? require('../cards.js')
    : root.KM.Cards;

  const BOARD_SPACES = [
    { id: 0,  name: 'BAŞLANGIÇ',          short: 'BAŞLA',     type: 'go' },
    { id: 1,  name: 'Kasımpaşa',          short: 'Kasımpaşa', type: 'prop', group: 'brown',     color: '#7c4a2d', price: 60,  houseCost: 50,  rent: [2, 10, 30, 90, 160, 250] },
    { id: 2,  name: 'Kamu Fonu',          short: 'Kamu Fonu', type: 'chest' },
    { id: 3,  name: 'Dolapdere',          short: 'Dolapdere', type: 'prop', group: 'brown',     color: '#7c4a2d', price: 60,  houseCost: 50,  rent: [4, 20, 60, 180, 320, 450] },
    { id: 4,  name: 'Gelir Vergisi',      short: 'Vergi -200',type: 'tax',  amount: 200 },
    { id: 5,  name: 'Haydarpaşa Garı',    short: 'Haydarpaşa',type: 'rail', group: 'rail',      color: '#475569', price: 200 },
    { id: 6,  name: 'Sultanahmet',        short: 'Sultanahmet',type: 'prop', group: 'lightblue', color: '#38bdf8', price: 100, houseCost: 50,  rent: [6, 30, 90, 270, 400, 550] },
    { id: 7,  name: 'Şans',               short: 'Şans ?',    type: 'chance' },
    { id: 8,  name: 'Karaköy',            short: 'Karaköy',   type: 'prop', group: 'lightblue', color: '#38bdf8', price: 100, houseCost: 50,  rent: [6, 30, 90, 270, 400, 550] },
    { id: 9,  name: 'Sirkeci',            short: 'Sirkeci',   type: 'prop', group: 'lightblue', color: '#38bdf8', price: 120, houseCost: 50,  rent: [8, 40, 100, 300, 450, 600] },
    { id: 10, name: 'KODES / Ziyaret',    short: 'KODES',     type: 'jail' },
    { id: 11, name: 'Beyoğlu',            short: 'Beyoğlu',   type: 'prop', group: 'pink',      color: '#ec4899', price: 140, houseCost: 100, rent: [10, 50, 150, 450, 625, 750] },
    { id: 12, name: 'Elektrik İdaresi',   short: 'Elektrik',  type: 'util', group: 'util',      color: '#facc15', price: 150 },
    { id: 13, name: 'Beşiktaş',           short: 'Beşiktaş',  type: 'prop', group: 'pink',      color: '#ec4899', price: 140, houseCost: 100, rent: [10, 50, 150, 450, 625, 750] },
    { id: 14, name: 'Taksim',             short: 'Taksim',    type: 'prop', group: 'pink',      color: '#ec4899', price: 160, houseCost: 100, rent: [12, 60, 180, 500, 700, 900] },
    { id: 15, name: 'Sirkeci İstasyonu',  short: 'Sirkeci G.',type: 'rail', group: 'rail',      color: '#475569', price: 200 },
    { id: 16, name: 'Kadıköy',            short: 'Kadıköy',   type: 'prop', group: 'orange',    color: '#f97316', price: 180, houseCost: 100, rent: [14, 70, 200, 550, 750, 950] },
    { id: 17, name: 'Kamu Fonu',          short: 'Kamu Fonu', type: 'chest' },
    { id: 18, name: 'Bağdat Caddesi',     short: 'Bağdat Cd.',type: 'prop', group: 'orange',    color: '#f97316', price: 180, houseCost: 100, rent: [14, 70, 200, 550, 750, 950] },
    { id: 19, name: 'Moda',               short: 'Moda',      type: 'prop', group: 'orange',    color: '#f97316', price: 200, houseCost: 100, rent: [16, 80, 220, 600, 800, 1000] },
    { id: 20, name: 'ÜCRETSİZ PARK',      short: 'PARK',      type: 'parking' },
    { id: 21, name: 'Nişantaşı',          short: 'Nişantaşı', type: 'prop', group: 'red',       color: '#ef4444', price: 220, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050] },
    { id: 22, name: 'Şans',               short: 'Şans ?',    type: 'chance' },
    { id: 23, name: 'Teşvikiye',          short: 'Teşvikiye', type: 'prop', group: 'red',       color: '#ef4444', price: 220, houseCost: 150, rent: [18, 90, 250, 700, 875, 1050] },
    { id: 24, name: 'Etiler',             short: 'Etiler',    type: 'prop', group: 'red',       color: '#ef4444', price: 240, houseCost: 150, rent: [20, 100, 300, 750, 925, 1100] },
    { id: 25, name: 'Bostancı İstasyonu', short: 'Bostancı G.',type: 'rail', group: 'rail',      color: '#475569', price: 200 },
    { id: 26, name: 'Levent',             short: 'Levent',    type: 'prop', group: 'yellow',    color: '#eab308', price: 260, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150] },
    { id: 27, name: 'Mecidiyeköy',        short: 'Mecidiyeköy',type: 'prop', group: 'yellow',    color: '#eab308', price: 260, houseCost: 150, rent: [22, 110, 330, 800, 975, 1150] },
    { id: 28, name: 'Su İdaresi',         short: 'Su İdaresi', type: 'util', group: 'util',      color: '#38bdf8', price: 150 },
    { id: 29, name: 'Maslak',             short: 'Maslak',    type: 'prop', group: 'yellow',    color: '#eab308', price: 280, houseCost: 150, rent: [24, 120, 360, 850, 1025, 1200] },
    { id: 30, name: 'KODESE GİT!',        short: 'KODES GİT', type: 'gotojail' },
    { id: 31, name: 'Bebek',              short: 'Bebek',     type: 'prop', group: 'green',     color: '#22c55e', price: 300, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275] },
    { id: 32, name: 'Emirgan',            short: 'Emirgan',   type: 'prop', group: 'green',     color: '#22c55e', price: 300, houseCost: 200, rent: [26, 130, 390, 900, 1100, 1275] },
    { id: 33, name: 'Kamu Fonu',          short: 'Kamu Fonu', type: 'chest' },
    { id: 34, name: 'Tarabya',            short: 'Tarabya',   type: 'prop', group: 'green',     color: '#22c55e', price: 320, houseCost: 200, rent: [28, 150, 450, 1000, 1200, 1400] },
    { id: 35, name: 'Hızlı Tren Garı',    short: 'YHT Gar',   type: 'rail', group: 'rail',      color: '#475569', price: 200 },
    { id: 36, name: 'Şans',               short: 'Şans ?',    type: 'chance' },
    { id: 37, name: 'Yeniköy',            short: 'Yeniköy',   type: 'prop', group: 'darkblue',  color: '#2563eb', price: 350, houseCost: 200, rent: [35, 175, 500, 1100, 1300, 1500] },
    { id: 38, name: 'Lüks Vergisi',       short: 'Lüks -100', type: 'tax',  amount: 100 },
    { id: 39, name: 'Bebek Yalıları',     short: 'Yalılar',   type: 'prop', group: 'darkblue',  color: '#2563eb', price: 400, houseCost: 200, rent: [50, 200, 600, 1400, 1700, 2000] }
  ];

  const CHANCE_CARDS = [
    { text: 'Başlangıç noktasına ilerle (+200₺).', kind: 'move', target: 0 },
    { text: 'Etiler\'e ilerle (Başlangıçtan geçersen +200₺).', kind: 'move', target: 24 },
    { text: 'Taksim\'e ilerle (Başlangıçtan geçersen +200₺).', kind: 'move', target: 14 },
    { text: 'Bebek Yalıları\'na yürü!', kind: 'move', target: 39 },
    { text: 'Haydarpaşa Garı\'na git (+200₺ geçersen).', kind: 'move', target: 5 },
    { text: 'Banka sana 150₺ temettü ödedi!', kind: 'cash', amount: 150 },
    { text: '50₺ devlet ikramiyesi kazandın!', kind: 'cash', amount: 50 },
    { text: 'Hız cezası: 50₺ öde.', kind: 'cash', amount: -50 },
    { text: '3 hane geri git.', kind: 'relMove', steps: -3 },
    { text: 'Kodes\'ten ücretsiz çıkış kartı!', kind: 'jailCard' },
    { text: 'Genel tamirat: Her ev için 25₺, otel için 100₺ öde.', kind: 'repairs', perHouse: 25, perHotel: 100 },
    { text: 'Doğrudan Kodes\'e git! Başlangıç parası alamazsın.', kind: 'jail' }
  ];

  const CHEST_CARDS = [
    { text: 'Başlangıç noktasına ilerle (+200₺).', kind: 'move', target: 0 },
    { text: 'Banka hatası senin lehine! +200₺ al.', kind: 'cash', amount: 200 },
    { text: 'Hayat sigortası ödemesi: +100₺ al.', kind: 'cash', amount: 100 },
    { text: 'Vergi iadesi: +45₺ al.', kind: 'cash', amount: 45 },
    { text: 'Hastane faturası: 100₺ öde.', kind: 'cash', amount: -100 },
    { text: 'Okul masrafları: 50₺ öde.', kind: 'cash', amount: -50 },
    { text: 'Doğum günün kutlu olsun! Her oyuncudan 20₺ al.', kind: 'collectAll', amount: 20 },
    { text: 'Kodes\'ten ücretsiz çıkış kartı!', kind: 'jailCard' },
    { text: 'Yatırım getirisi: +100₺ al.', kind: 'cash', amount: 100 },
    { text: 'Sokak onarımı: Her ev için 40₺, otel için 115₺ öde.', kind: 'repairs', perHouse: 40, perHotel: 115 },
    { text: 'Güzellik yarışmasında ikinci oldun: +25₺!', kind: 'cash', amount: 25 },
    { text: 'Doğrudan Kodes\'e git!', kind: 'jail' }
  ];

  const TOKEN_ICONS = ['🎩', '🚗', '⛵', '🐕'];
  const TOKEN_COLORS = ['#ef4444', '#38bdf8', '#eab308', '#34d399'];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function groupSpaces(group) {
    return BOARD_SPACES.filter((s) => s.group === group);
  }

  function ownsFullColorGroup(state, playerId, group) {
    if (!group || group === 'rail' || group === 'util') return false;
    return groupSpaces(group).every((s) => state.propState[s.id]?.ownerId === playerId);
  }

  function calculateRent(state, spaceId, diceSum = 7) {
    const space = BOARD_SPACES[spaceId];
    const ps = state.propState[spaceId];
    if (!ps || !ps.ownerId || ps.mortgaged) return 0;

    if (space.type === 'rail') {
      const count = groupSpaces('rail').filter((s) => state.propState[s.id]?.ownerId === ps.ownerId && !state.propState[s.id]?.mortgaged).length;
      return count > 0 ? 25 * Math.pow(2, count - 1) : 25;
    }
    if (space.type === 'util') {
      const count = groupSpaces('util').filter((s) => state.propState[s.id]?.ownerId === ps.ownerId && !state.propState[s.id]?.mortgaged).length;
      return diceSum * (count >= 2 ? 10 : 4);
    }
    if (space.type === 'prop') {
      if (ps.houses > 0) return space.rent[ps.houses];
      return ownsFullColorGroup(state, ps.ownerId, space.group) ? space.rent[0] * 2 : space.rent[0];
    }
    return 0;
  }

  function computePlayerNetWorth(state, player) {
    let total = player.money;
    for (const s of BOARD_SPACES) {
      const ps = state.propState[s.id];
      if (ps && ps.ownerId === player.id) {
        total += ps.mortgaged ? Math.floor(s.price / 2) : s.price;
        if (s.houseCost && ps.houses > 0) {
          total += ps.houses * s.houseCost;
        }
      }
    }
    return total;
  }

  function nextAliveIndex(state, fromIdx) {
    const n = state.players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (!state.players[idx].bankrupt) return idx;
    }
    return 0;
  }

  function createMatch(players, options = {}) {
    const startMoney = Number(options.startMoney) || 1500;
    const state = {
      gameId: 'monopoly',
      options: { startMoney },
      players: players.slice(0, 4).map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        token: TOKEN_ICONS[i % TOKEN_ICONS.length],
        tokenColor: TOKEN_COLORS[i % TOKEN_COLORS.length],
        money: startMoney,
        score: startMoney,
        pos: 0,
        inJail: false,
        jailTurns: 0,
        jailCards: 0,
        doublesCount: 0,
        rolledDoublesThisTurn: false,
        owedToId: null,
        bankrupt: false
      })),
      round: 0,
      turnIndex: 0,
      phase: 'playing', // 'playing' | 'match_over'
      turnPhase: 'roll', // 'roll' | 'buy_or_pass' | 'end_turn'
      propState: {},
      chanceDeck: [],
      chestDeck: [],
      lastDice: [],
      lastCardText: '',
      diceSeq: 0,
      moveSeq: 0,
      cashSeq: 0,
      tokenMove: null,
      lastCashFlow: null,
      pendingTrade: null,
      tradeCounter: 0,
      dealSeq: 0,
      playSeq: 0,
      lastActionText: '',
      winnerInfo: null
    };
    startRound(state);
    return state;
  }

  function startRound(state) {
    state.round += 1;
    state.dealSeq += 1;
    state.playSeq += 1;
    state.phase = 'playing';
    state.turnIndex = 0;
    state.turnPhase = 'roll';
    state.propState = {};
    for (const s of BOARD_SPACES) {
      if (s.price) state.propState[s.id] = { ownerId: null, houses: 0, mortgaged: false };
    }
    state.chanceDeck = shuffle(CHANCE_CARDS);
    state.chestDeck = shuffle(CHEST_CARDS);
    state.lastDice = [];
    state.lastCardText = '';
    state.diceSeq = 0;
    state.moveSeq = 0;
    state.cashSeq = 0;
    state.tokenMove = null;
    state.lastCashFlow = null;
    state.pendingTrade = null;
    state.tradeCounter = 0;
    state.winnerInfo = null;

    for (const p of state.players) {
      p.money = state.options.startMoney;
      p.score = p.money;
      p.pos = 0;
      p.inJail = false;
      p.jailTurns = 0;
      p.jailCards = 0;
      p.doublesCount = 0;
      p.rolledDoublesThisTurn = false;
      p.owedToId = null;
      p.bankrupt = false;
    }

    state.lastActionText = `Monopoly Başladı! Sıra ${state.players[0].name}'de — zar at ve ilerle.`;
  }

  function sendToJail(player) {
    player.pos = 10;
    player.inJail = true;
    player.jailTurns = 0;
    player.doublesCount = 0;
    player.rolledDoublesThisTurn = false;
  }

  function advanceTurnCleanly(state) {
    state.turnIndex = nextAliveIndex(state, state.turnIndex);
    const cur = state.players[state.turnIndex];
    cur.doublesCount = 0;
    cur.rolledDoublesThisTurn = false;
    cur.owedToId = null;
    state.turnPhase = 'roll';
    state.lastActionText += ` Sıra ${cur.name}'de.`;
  }

  function checkMatchWinner(state) {
    const alive = state.players.filter((p) => !p.bankrupt);
    if (alive.length <= 1) {
      const champ = alive[0] || state.players[0];
      state.phase = 'match_over';
      state.winnerInfo = {
        winnerId: champ.id,
        title: `🏆 Monopoly Kralı: ${champ.name}!`,
        detail: 'Diğer tüm rakipler iflas etti ve tüm şehrin tek hakimi oldu!',
        breakdown: state.players.map((p) => ({
          name: `${p.token} ${p.name}`,
          status: p.bankrupt ? 'İflas' : 'Kazanan',
          roundPts: p.bankrupt ? 0 : computePlayerNetWorth(state, p),
          totalPts: p.bankrupt ? 0 : computePlayerNetWorth(state, p)
        }))
      };
      state.lastActionText = state.winnerInfo.title;
      return true;
    }
    return false;
  }

  function resolveLanding(state, player, diceSum, depth = 0) {
    if (depth > 3) { state.turnPhase = 'end_turn'; return; }
    const space = BOARD_SPACES[player.pos];
    player.owedToId = null;

    if (space.type === 'go' || space.type === 'jail' || space.type === 'parking') {
      state.lastActionText = `${player.name} ${space.name} karesine geldi.`;
      state.turnPhase = 'end_turn';
      return;
    }

    if (space.type === 'gotojail') {
      sendToJail(player);
      state.lastActionText = `🚔 ${player.name} Kodes'e gönderildi!`;
      state.turnPhase = 'end_turn';
      return;
    }

    if (space.type === 'tax') {
      player.money -= space.amount;
      state.lastActionText = `💸 ${player.name} ${space.name} (-${space.amount}₺) ödedi.`;
      state.turnPhase = 'end_turn';
      return;
    }

    if (space.type === 'chance' || space.type === 'chest') {
      const deck = space.type === 'chance' ? state.chanceDeck : state.chestDeck;
      const card = Cards.drawBalancedFromPool(deck, player, 3, (c) => {
        if (c.kind === 'jail') return -50;
        if (c.kind === 'repairs') return -20;
        if (c.kind === 'cash' && c.amount < 0) return -15;
        return 15;
      }, { fromEnd: false });
      deck.push(card);
      state.lastCardText = `${space.type === 'chance' ? '❓ Şans' : '💰 Kamu Fonu'}: ${card.text}`;

      if (card.kind === 'cash') {
        player.money += card.amount;
        state.lastActionText = `${player.name} kart çekti: ${card.text}`;
        state.turnPhase = 'end_turn';
      } else if (card.kind === 'jailCard') {
        player.jailCards += 1;
        state.lastActionText = `${player.name} Kodes\'ten Çıkış Kartı kazandı!`;
        state.turnPhase = 'end_turn';
      } else if (card.kind === 'jail') {
        sendToJail(player);
        state.lastActionText = `🚔 ${player.name} kart nedeniyle Kodes\'e düştü!`;
        state.turnPhase = 'end_turn';
      } else if (card.kind === 'repairs') {
        let bill = 0;
        for (const s of BOARD_SPACES) {
          const ps = state.propState[s.id];
          if (ps && ps.ownerId === player.id && ps.houses > 0) {
            bill += ps.houses === 5 ? card.perHotel : ps.houses * card.perHouse;
          }
        }
        player.money -= bill;
        state.lastActionText = `🛠️ ${player.name} tamirat için ${bill}₺ ödedi.`;
        state.turnPhase = 'end_turn';
      } else if (card.kind === 'collectAll') {
        let got = 0;
        for (const other of state.players) {
          if (other.id !== player.id && !other.bankrupt) {
            const paid = Math.min(other.money, card.amount);
            other.money -= Math.max(0, paid);
            other.score = computePlayerNetWorth(state, other);
            got += Math.max(0, paid);
          }
        }
        player.money += got;
        state.lastActionText = `🎂 ${player.name} diğer oyunculardan toplam +${got}₺ topladı!`;
        state.turnPhase = 'end_turn';
      } else if (card.kind === 'move') {
        state._stepSign = 1;
        if (card.target < player.pos) player.money += 200;
        player.pos = card.target;
        resolveLanding(state, player, diceSum, depth + 1);
      } else if (card.kind === 'relMove') {
        state._stepSign = card.steps < 0 ? -1 : 1;
        player.pos = (player.pos + card.steps + 40) % 40;
        resolveLanding(state, player, diceSum, depth + 1);
      }
      return;
    }

    // Buyable property / rail / util
    const ps = state.propState[space.id];
    if (!ps.ownerId) {
      state.lastActionText = `${player.name} ${space.name} karesine geldi (${space.price}₺).`;
      state.turnPhase = 'buy_or_pass';
      return;
    }

    if (ps.ownerId === player.id) {
      state.lastActionText = `${player.name} kendi mülkünde (${space.name}).`;
      state.turnPhase = 'end_turn';
      return;
    }

    if (ps.mortgaged) {
      state.lastActionText = `${player.name} ${space.name} karesine geldi (İpotekli, kira yok).`;
      state.turnPhase = 'end_turn';
      return;
    }

    const owner = state.players.find((p) => p.id === ps.ownerId);
    const rent = calculateRent(state, space.id, diceSum);
    player.money -= rent;
    player.owedToId = owner ? owner.id : null;
    if (owner) {
      owner.money += rent;
      owner.score = computePlayerNetWorth(state, owner);
    }
    state.lastActionText = `🏠 ${player.name}, ${owner?.name || ''}\'e ${rent}₺ kira ödedi (${space.name})!`;
    state.turnPhase = 'end_turn';
  }

  function updateScores(state) {
    for (const p of state.players) {
      p.score = p.bankrupt ? 0 : computePlayerNetWorth(state, p);
    }
  }

  function handleAction(state, playerId, action) {
    const snap = state.players.map((p) => ({ id: p.id, pos: p.pos, inJail: p.inJail, money: p.money }));
    state._stepSign = 1;
    const res = executeAction(state, playerId, action);
    if (res && res.ok && action?.type !== 'NEXT_ROUND') {
      const actorIdx = state.players.findIndex((p) => p.id === playerId);
      if (actorIdx !== -1) {
        const before = snap[actorIdx];
        const after = state.players[actorIdx];
        if (after.pos !== before.pos || (after.inJail && !before.inJail)) {
          state.moveSeq += 1;
          state.tokenMove = {
            seq: state.moveSeq,
            playerId: after.id,
            token: after.token,
            tokenColor: after.tokenColor,
            fromPos: before.pos,
            toPos: after.pos,
            stepSign: state._stepSign || 1,
            directJump: !!(after.inJail && !before.inJail)
          };
        }
      }
      const deltas = state.players
        .map((p, idx) => ({ playerId: p.id, delta: p.money - snap[idx].money }))
        .filter((d) => d.delta !== 0);
      if (deltas.length > 0) {
        state.cashSeq += 1;
        state.lastCashFlow = { seq: state.cashSeq, deltas };
      }
    }
    delete state._stepSign;
    return res;
  }

  function spaceHasGroupHouses(state, space) {
    if (!space || space.type !== 'prop' || !space.group) return false;
    return groupSpaces(space.group).some((s) => (state.propState[s.id]?.houses || 0) > 0);
  }

  function formatTradeSummary(state, trade) {
    const offerNames = trade.offerPropIds.map((id) => BOARD_SPACES[id]?.name || `#${id}`);
    const reqNames = trade.requestPropIds.map((id) => BOARD_SPACES[id]?.name || `#${id}`);
    const leftParts = [...offerNames, ...(trade.offerCash > 0 ? [`${trade.offerCash}₺`] : [])];
    const rightParts = [...reqNames, ...(trade.requestCash > 0 ? [`${trade.requestCash}₺`] : [])];
    return `${leftParts.join(' + ') || '—'} ⇄ ${rightParts.join(' + ') || '—'}`;
  }

  function evaluateBotTrade(state, trade) {
    const bot = state.players.find((p) => p.id === trade.toId);
    const other = state.players.find((p) => p.id === trade.fromId);
    if (!bot || !other || bot.bankrupt || other.bankrupt) return { accept: false, reason: 'Oyuncu uygun değil.' };
    if (trade.requestCash > Math.max(0, bot.money)) return { accept: false, reason: 'Botun yeterli nakti yok.' };
    if (bot.money + trade.offerCash - trade.requestCash < 0) return { accept: false, reason: 'Nakit eksiye düşüyor.' };

    const afterOwnerOf = (sid) => {
      if (trade.offerPropIds.includes(sid)) return bot.id;
      if (trade.requestPropIds.includes(sid)) return other.id;
      return state.propState[sid]?.ownerId || null;
    };
    const completeBefore = (pid, grp) => ownsFullColorGroup(state, pid, grp);
    const completeAfter = (pid, grp) => {
      const sp = groupSpaces(grp);
      return sp.length > 0 && sp.every((s) => afterOwnerOf(s.id) === pid);
    };
    const baseVal = (sid) => {
      const s = BOARD_SPACES[sid];
      const ps = state.propState[sid];
      if (!s || !s.price) return 0;
      return ps?.mortgaged ? Math.round(s.price * 0.55) : s.price;
    };

    let botGain = trade.offerCash;
    let botCost = trade.requestCash;

    const botCheckedIn = new Set();
    for (const sid of trade.offerPropIds) {
      const s = BOARD_SPACES[sid];
      botGain += baseVal(sid);
      if (s.group && s.type === 'prop') {
        const grp = groupSpaces(s.group);
        const alreadyBot = grp.filter((g) => state.propState[g.id]?.ownerId === bot.id).length;
        if (alreadyBot > 0) botGain += Math.round(s.price * 0.25);
        if (!botCheckedIn.has(s.group) && !completeBefore(bot.id, s.group) && completeAfter(bot.id, s.group)) {
          botCheckedIn.add(s.group);
          botGain += Math.round(grp.reduce((sum, g) => sum + g.price, 0) * 0.45);
        }
      } else if (s.type === 'rail') {
        const botRails = groupSpaces('rail').filter((g) => state.propState[g.id]?.ownerId === bot.id).length;
        if (botRails >= 1) botGain += 45 * botRails;
      } else if (s.type === 'util') {
        const botUtils = groupSpaces('util').filter((g) => state.propState[g.id]?.ownerId === bot.id).length;
        if (botUtils >= 1) botGain += 60;
      }
    }

    const botBroken = new Set();
    const otherCompleted = new Set();
    for (const sid of trade.requestPropIds) {
      const s = BOARD_SPACES[sid];
      botCost += baseVal(sid);
      if (s.group && s.type === 'prop') {
        const grp = groupSpaces(s.group);
        if (!botBroken.has(s.group) && completeBefore(bot.id, s.group) && !completeAfter(bot.id, s.group)) {
          botBroken.add(s.group);
          botCost += Math.round(grp.reduce((sum, g) => sum + g.price, 0) * 0.85);
        }
        if (!otherCompleted.has(s.group) && !completeBefore(other.id, s.group) && completeAfter(other.id, s.group)) {
          otherCompleted.add(s.group);
          const groupSum = grp.reduce((sum, g) => sum + g.price, 0);
          botCost += Math.round(groupSum * 0.22);
        }
      } else if (s.type === 'rail') {
        const otherRailsAfter = groupSpaces('rail').filter((g) => afterOwnerOf(g.id) === other.id).length;
        if (otherRailsAfter >= 3) botCost += 60;
      } else if (s.type === 'util') {
        const otherUtilsAfter = groupSpaces('util').filter((g) => afterOwnerOf(g.id) === other.id).length;
        if (otherUtilsAfter === 2) botCost += 75;
      }
    }

    const diff = botGain - botCost;
    if (diff >= -15) return { accept: true };
    const needMore = Math.ceil(-diff / 10) * 10;
    return { accept: false, reason: `Teklif düşük kaldı (~${needMore}₺ daha değerli olmalı)` };
  }

  function executeAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'match_over') return { ok: false, error: 'Oyun devam ediyor.' };
      startRound(state);
      return { ok: true, event: 'deal' };
    }

    if (state.phase !== 'playing') return { ok: false, error: 'Oyun sona erdi.' };

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };
    const player = state.players[pIdx];
    if (player.bankrupt) return { ok: false, error: 'İflas etmiş oyuncu işlem yapamaz.' };

    // Trading actions (proposer/responder can negotiate cleanly without waiting for exact turnPhase)
    if (action.type === 'PROPOSE_TRADE') {
      if (state.pendingTrade) return { ok: false, error: 'Zaten bekleyen bir takas teklifi var.' };
      const target = state.players.find((p) => p.id === action.targetId && !p.bankrupt);
      if (!target || target.id === player.id) return { ok: false, error: 'Geçerli bir takas ortağı seçmelisin.' };

      const offerPropIds = Array.from(new Set((action.offerPropIds || []).map(Number))).filter((n) => Number.isInteger(n));
      const requestPropIds = Array.from(new Set((action.requestPropIds || []).map(Number))).filter((n) => Number.isInteger(n));
      const offerCash = Math.max(0, Math.floor(Number(action.offerCash) || 0));
      const requestCash = Math.max(0, Math.floor(Number(action.requestCash) || 0));

      if (offerPropIds.length === 0 && offerCash === 0) {
        return { ok: false, error: 'Teklif tarafında en az bir tapu veya nakit belirtmelisin.' };
      }
      if (requestPropIds.length === 0 && requestCash === 0) {
        return { ok: false, error: 'Karşı taraftan en az bir tapu veya nakit istemelisin.' };
      }
      if (offerCash > Math.max(0, player.money)) {
        return { ok: false, error: `Teklif ettiğin nakit (${offerCash}₺) mevcut parandan fazla.` };
      }
      if (requestCash > Math.max(0, target.money)) {
        return { ok: false, error: `${target.name} şu an ${requestCash}₺ nakit ödeyemez.` };
      }

      for (const sid of offerPropIds) {
        const s = BOARD_SPACES[sid];
        if (!s || state.propState[sid]?.ownerId !== player.id) {
          return { ok: false, error: 'Teklif edilen tapu sana ait değil.' };
        }
        if (spaceHasGroupHouses(state, s)) {
          return { ok: false, error: `${s.name} grubunda ev/otel varken takas edilemez.` };
        }
      }
      for (const sid of requestPropIds) {
        const s = BOARD_SPACES[sid];
        if (!s || state.propState[sid]?.ownerId !== target.id) {
          return { ok: false, error: `${s ? s.name : 'Tapu'} artık ${target.name} mülkiyetinde değil.` };
        }
        if (spaceHasGroupHouses(state, s)) {
          return { ok: false, error: `${s.name} grubunda ev/otel varken takas edilemez.` };
        }
      }

      const trade = {
        id: ++state.tradeCounter,
        fromId: player.id,
        toId: target.id,
        offerPropIds,
        requestPropIds,
        offerCash,
        requestCash
      };
      state.pendingTrade = trade;
      state.playSeq += 1;
      state.lastActionText = `🤝 ${player.name} → ${target.name} takas teklifi sundu: ${formatTradeSummary(state, trade)}`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'CANCEL_TRADE') {
      if (!state.pendingTrade || state.pendingTrade.fromId !== player.id) {
        return { ok: false, error: 'İptal edilecek sana ait bir teklif yok.' };
      }
      state.pendingTrade = null;
      state.playSeq += 1;
      state.lastActionText = `${player.name} takas teklifini geri çekti.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'RESPOND_TRADE') {
      const trade = state.pendingTrade;
      if (!trade || trade.toId !== player.id) {
        return { ok: false, error: 'Yanıtlanacak sana gelen bir teklif yok.' };
      }
      const fromPlayer = state.players.find((p) => p.id === trade.fromId);
      state.pendingTrade = null;
      state.playSeq += 1;

      if (!action.accept) {
        const reason = action.reason ? ` (${action.reason})` : '';
        state.lastActionText = `❌ ${player.name}, ${fromPlayer?.name || 'oyuncunun'} takas teklifini reddetti${reason}.`;
        return { ok: true, event: 'tile' };
      }

      if (!fromPlayer || fromPlayer.bankrupt) return { ok: false, error: 'Teklifi sunan oyuncu uygun değil.' };
      if (trade.offerCash > Math.max(0, fromPlayer.money)) return { ok: false, error: `${fromPlayer.name} nakti artık yetersiz.` };
      if (trade.requestCash > Math.max(0, player.money)) return { ok: false, error: 'Nakdin bu takas için yetersiz.' };
      for (const sid of trade.offerPropIds) {
        if (state.propState[sid]?.ownerId !== fromPlayer.id || spaceHasGroupHouses(state, BOARD_SPACES[sid])) {
          return { ok: false, error: 'Teklif edilen mülk koşulları değiştiği için takas tamamlanamadı.' };
        }
      }
      for (const sid of trade.requestPropIds) {
        if (state.propState[sid]?.ownerId !== player.id || spaceHasGroupHouses(state, BOARD_SPACES[sid])) {
          return { ok: false, error: 'İstenen mülk koşulları değiştiği için takas tamamlanamadı.' };
        }
      }

      fromPlayer.money += (trade.requestCash - trade.offerCash);
      player.money += (trade.offerCash - trade.requestCash);
      for (const sid of trade.offerPropIds) state.propState[sid].ownerId = player.id;
      for (const sid of trade.requestPropIds) state.propState[sid].ownerId = fromPlayer.id;

      updateScores(state);
      state.lastActionText = `🤝 TAKAS TAMAMLANDI! ${fromPlayer.name} & ${player.name}: ${formatTradeSummary(state, trade)}`;
      return { ok: true, event: 'tile' };
    }

    if (pIdx !== state.turnIndex) return { ok: false, error: 'Sıra sende değil!' };

    if (state.pendingTrade && ['ROLL', 'BUY', 'PASS_BUY', 'END_TURN'].includes(action.type)) {
      return { ok: false, error: 'Önce bekleyen takas teklifini sonuçlandır.' };
    }

    if (action.type === 'PAY_JAIL') {
      if (!player.inJail || state.turnPhase !== 'roll') return { ok: false, error: 'Kodes\'ten çıkma anı değil.' };
      if (player.money < 50) return { ok: false, error: 'Kefalet için en az 50₺ gerekli.' };
      player.money -= 50;
      player.inJail = false;
      player.jailTurns = 0;
      state.playSeq += 1;
      state.lastActionText = `${player.name} 50₺ ödeyip Kodes'ten çıktı! Zar atabilir.`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'USE_JAIL_CARD') {
      if (!player.inJail || state.turnPhase !== 'roll' || player.jailCards <= 0) {
        return { ok: false, error: 'Kullanılabilir Kodes çıkış kartın yok.' };
      }
      player.jailCards -= 1;
      player.inJail = false;
      player.jailTurns = 0;
      state.playSeq += 1;
      state.lastActionText = `${player.name} çıkış kartıyla Kodes'ten çıktı! Zar atabilir.`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'ROLL') {
      if (state.turnPhase !== 'roll') return { ok: false, error: 'Bu turda zaten zar attın.' };
      const [d1, d2] = Cards.rollBalancedDice(player, (a, b) => {
        const dbl = a === b;
        const sum = a + b;
        if (player.inJail) return dbl ? 35 : sum;
        if (dbl && player.doublesCount >= 2) return -500;
        const nextPos = (player.pos + sum) % 40;
        const sp = BOARD_SPACES[nextPos];
        let s = (player.pos + sum >= 40 ? 10 : 0) + (dbl ? 7 : 0);
        if (sp.type === 'gotojail') s -= 90;
        else if (sp.type === 'tax') s -= 32;
        else if (sp.type === 'parking') s += 6;
        else if (sp.type === 'chance' || sp.type === 'chest') s += 10;
        else if (sp.price) {
          const ps = state.propState[sp.id];
          if (!ps || !ps.ownerId) {
            const sameGroupOwned = sp.group && BOARD_SPACES.some((x) => x.group === sp.group && state.propState[x.id]?.ownerId === player.id);
            s += 18 + (player.money >= sp.price ? 12 : 0) + (sameGroupOwned ? 20 : 0);
          } else if (ps.ownerId === player.id) {
            s += 7;
          } else if (!ps.mortgaged) {
            s -= 24 + (ps.houses || 0) * 35;
          }
        }
        return s;
      });
      const isDouble = d1 === d2;
      state.lastDice = [d1, d2];
      state.lastCardText = '';
      state.diceSeq += 1;
      state.playSeq += 1;

      if (player.inJail) {
        if (isDouble) {
          player.inJail = false;
          player.jailTurns = 0;
          player.rolledDoublesThisTurn = false;
          player.pos = (player.pos + d1 + d2) % 40;
          resolveLanding(state, player, d1 + d2);
          state.lastActionText = `🎲 ÇİFT (${d1}-${d2})! ${player.name} Kodes'ten kurtuldu ve ${BOARD_SPACES[player.pos].name} karesine geldi.`;
        } else {
          player.jailTurns += 1;
          if (player.jailTurns >= 3) {
            player.inJail = false;
            player.jailTurns = 0;
            player.money -= 50;
            player.pos = (player.pos + d1 + d2) % 40;
            resolveLanding(state, player, d1 + d2);
            state.lastActionText = `${player.name} 3. denemede 50₺ ödeyip Kodes'ten çıktı → ${BOARD_SPACES[player.pos].name}.`;
          } else {
            state.turnPhase = 'end_turn';
            state.lastActionText = `${player.name} ${d1}-${d2} attı, çift gelmedi (Kodes ${player.jailTurns}/3).`;
          }
        }
        updateScores(state);
        return { ok: true, event: 'tile' };
      }

      if (isDouble) {
        player.doublesCount += 1;
        if (player.doublesCount >= 3) {
          sendToJail(player);
          state.turnPhase = 'end_turn';
          state.lastActionText = `🚔 ${player.name} üst üste 3 kez çift (${d1}-${d2}) attığı için Kodes'e gönderildi!`;
          updateScores(state);
          return { ok: true, event: 'tile' };
        }
        player.rolledDoublesThisTurn = true;
      } else {
        player.rolledDoublesThisTurn = false;
      }

      const oldPos = player.pos;
      const newPos = (oldPos + d1 + d2) % 40;
      let passedGo = false;
      if (newPos < oldPos) {
        player.money += 200;
        passedGo = true;
      }
      player.pos = newPos;
      resolveLanding(state, player, d1 + d2);
      if (passedGo && !player.inJail) {
        state.lastActionText = `💵 Başlangıç'tan geçti (+200₺)! ` + state.lastActionText;
      }
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'BUY') {
      if (state.turnPhase !== 'buy_or_pass') return { ok: false, error: 'Satın alınacak mülk yok.' };
      const space = BOARD_SPACES[player.pos];
      const ps = state.propState[space.id];
      if (!space.price || ps.ownerId) return { ok: false, error: 'Bu mülk zaten sahiplenilmiş.' };
      if (player.money < space.price) return { ok: false, error: 'Bu mülkü almak için nakdin yetersiz.' };
      player.money -= space.price;
      ps.ownerId = player.id;
      state.playSeq += 1;
      state.turnPhase = 'end_turn';
      state.lastActionText = `🏡 ${player.name} ${space.name} tapusunu ${space.price}₺'ye satın aldı!`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'PASS_BUY') {
      if (state.turnPhase !== 'buy_or_pass') return { ok: false, error: 'Şu an pas geçilecek alım yok.' };
      state.turnPhase = 'end_turn';
      state.playSeq += 1;
      state.lastActionText = `${player.name} mülkü almadı.`;
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'BUILD_HOUSE') {
      const spaceId = Number(action.spaceId);
      const space = BOARD_SPACES[spaceId];
      const ps = state.propState[spaceId];
      if (!space || space.type !== 'prop' || ps?.ownerId !== player.id) {
        return { ok: false, error: 'Sadece tam grubuna sahip olduğun arsaya ev kurabilirsin.' };
      }
      if (!ownsFullColorGroup(state, player.id, space.group)) {
        return { ok: false, error: 'Ev kurmak için aynı renk grubundaki tüm arsalar senin olmalı!' };
      }
      const grp = groupSpaces(space.group);
      if (grp.some((s) => state.propState[s.id].mortgaged)) {
        return { ok: false, error: 'Grubunda ipotekli arsa varken ev kuramazsın.' };
      }
      if (ps.houses >= 5) return { ok: false, error: 'Bu arsada zaten Otel var!' };
      const minHouses = Math.min(...grp.map((s) => state.propState[s.id].houses));
      if (ps.houses > minHouses) {
        return { ok: false, error: 'Eşit inşa kuralı: Önce grubun diğer arsalarına ev kurmalısın.' };
      }
      if (player.money < space.houseCost) return { ok: false, error: `Ev kurmak için ${space.houseCost}₺ gerekli.` };

      player.money -= space.houseCost;
      ps.houses += 1;
      state.playSeq += 1;
      state.lastActionText = `🏗️ ${player.name} ${space.name} üzerine ${ps.houses === 5 ? 'Otel 🏨' : `${ps.houses}. Ev 🏠`} kurdu!`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'SELL_HOUSE') {
      const spaceId = Number(action.spaceId);
      const space = BOARD_SPACES[spaceId];
      const ps = state.propState[spaceId];
      if (!space || space.type !== 'prop' || ps?.ownerId !== player.id || ps.houses <= 0) {
        return { ok: false, error: 'Satılacak ev yok.' };
      }
      const grp = groupSpaces(space.group);
      const maxHouses = Math.max(...grp.map((s) => state.propState[s.id].houses));
      if (ps.houses < maxHouses) {
        return { ok: false, error: 'Eşit satış kuralı: Önce en çok evi olan arsadaki evi sat.' };
      }
      ps.houses -= 1;
      const refund = Math.floor(space.houseCost / 2);
      player.money += refund;
      state.playSeq += 1;
      state.lastActionText = `🔨 ${player.name} ${space.name} evini sattı (+${refund}₺).`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'MORTGAGE') {
      const spaceId = Number(action.spaceId);
      const space = BOARD_SPACES[spaceId];
      const ps = state.propState[spaceId];
      if (!space || ps?.ownerId !== player.id || ps.mortgaged) {
        return { ok: false, error: 'İpotek edilemez.' };
      }
      if (space.group && space.type === 'prop' && groupSpaces(space.group).some((s) => state.propState[s.id].houses > 0)) {
        return { ok: false, error: 'İpotek etmeden önce bu renk grubundaki tüm evleri satmalısın.' };
      }
      ps.mortgaged = true;
      const got = Math.floor(space.price / 2);
      player.money += got;
      state.playSeq += 1;
      state.lastActionText = `🏦 ${player.name} ${space.name} tapusunu ipotek etti (+${got}₺).`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'UNMORTGAGE') {
      const spaceId = Number(action.spaceId);
      const space = BOARD_SPACES[spaceId];
      const ps = state.propState[spaceId];
      if (!space || ps?.ownerId !== player.id || !ps.mortgaged) {
        return { ok: false, error: 'İpotekli değil.' };
      }
      const cost = Math.ceil(space.price * 0.55);
      if (player.money < cost) return { ok: false, error: `İpotek kaldırmak için ${cost}₺ gerekli.` };
      player.money -= cost;
      ps.mortgaged = false;
      state.playSeq += 1;
      state.lastActionText = `✅ ${player.name} ${space.name} ipoteğini kaldırdı (-${cost}₺).`;
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    if (action.type === 'DECLARE_BANKRUPT') {
      if (state.pendingTrade && (state.pendingTrade.fromId === player.id || state.pendingTrade.toId === player.id)) {
        state.pendingTrade = null;
      }
      player.bankrupt = true;
      player.money = 0;
      const creditor = player.owedToId ? state.players.find((p) => p.id === player.owedToId && !p.bankrupt) : null;
      for (const s of BOARD_SPACES) {
        const ps = state.propState[s.id];
        if (ps && ps.ownerId === player.id) {
          ps.houses = 0;
          if (creditor) {
            ps.ownerId = creditor.id;
          } else {
            ps.ownerId = null;
            ps.mortgaged = false;
          }
        }
      }
      state.playSeq += 1;
      state.lastActionText = `💀 ${player.name} İFLAS ETTİ!`;
      updateScores(state);
      if (!checkMatchWinner(state)) {
        advanceTurnCleanly(state);
      }
      return { ok: true, event: 'win' };
    }

    if (action.type === 'END_TURN') {
      if (state.turnPhase !== 'end_turn') return { ok: false, error: 'Önce zar atmalı veya alım kararını vermelisin.' };
      if (player.money < 0) {
        return { ok: false, error: `Nakdin ekside (${player.money}₺)! Ev sat, tapu ipotek et veya İflas Et.` };
      }
      state.playSeq += 1;
      if (player.rolledDoublesThisTurn && !player.inJail) {
        player.rolledDoublesThisTurn = false;
        state.turnPhase = 'roll';
        state.lastActionText = `🎲 Çift attığı için sıra tekrar ${player.name}'de!`;
      } else {
        state.lastActionText = `${player.name} turunu bitirdi.`;
        advanceTurnCleanly(state);
      }
      updateScores(state);
      return { ok: true, event: 'tile' };
    }

    return { ok: false, error: 'Bilinmeyen Monopoly komutu.' };
  }

  function runBotTurn(state, botId) {
    if (state.phase !== 'playing') return { ok: false };
    if (state.pendingTrade && state.pendingTrade.toId === botId) {
      const decision = evaluateBotTrade(state, state.pendingTrade);
      return handleAction(state, botId, { type: 'RESPOND_TRADE', accept: decision.accept, reason: decision.reason });
    }
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];

    if (state.turnPhase === 'roll') {
      if (bot.inJail) {
        if (bot.jailCards > 0) return handleAction(state, botId, { type: 'USE_JAIL_CARD' });
        if (bot.money >= 250 && bot.jailTurns >= 1) handleAction(state, botId, { type: 'PAY_JAIL' });
      }
      return handleAction(state, botId, { type: 'ROLL' });
    }

    if (state.turnPhase === 'buy_or_pass') {
      const space = BOARD_SPACES[bot.pos];
      if (bot.money >= space.price + 60 || (bot.money >= space.price && space.group === 'darkblue')) {
        return handleAction(state, botId, { type: 'BUY' });
      }
      return handleAction(state, botId, { type: 'PASS_BUY' });
    }

    // Handle negative money: liquidate properties before declaring bankruptcy
    while (bot.money < 0) {
      const ownHouse = BOARD_SPACES.find((s) => s.type === 'prop' && state.propState[s.id]?.ownerId === bot.id && state.propState[s.id].houses > 0);
      if (ownHouse) {
        const grp = groupSpaces(ownHouse.group);
        const maxH = grp.slice().sort((a, b) => state.propState[b.id].houses - state.propState[a.id].houses)[0];
        if (handleAction(state, botId, { type: 'SELL_HOUSE', spaceId: maxH.id }).ok) continue;
      }
      const unmort = BOARD_SPACES.find((s) => {
        const ps = state.propState[s.id];
        return ps && ps.ownerId === bot.id && !ps.mortgaged;
      });
      if (unmort && handleAction(state, botId, { type: 'MORTGAGE', spaceId: unmort.id }).ok) continue;
      return handleAction(state, botId, { type: 'DECLARE_BANKRUPT' });
    }

    // Build houses opportunistically when wealthy
    for (const s of BOARD_SPACES) {
      if (s.type === 'prop' && state.propState[s.id]?.ownerId === bot.id && state.propState[s.id].houses < 4) {
        if (bot.money >= s.houseCost + 180 && ownsFullColorGroup(state, bot.id, s.group)) {
          const res = handleAction(state, botId, { type: 'BUILD_HOUSE', spaceId: s.id });
          if (res.ok) return res;
        }
      }
    }

    return handleAction(state, botId, { type: 'END_TURN' });
  }

  function getView(state, viewerId) {
    return {
      gameId: 'monopoly',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turnPhase: state.turnPhase,
      turnPlayerId: state.players[state.turnIndex]?.id,
      spaces: BOARD_SPACES,
      propState: state.propState,
      lastDice: state.lastDice,
      lastCardText: state.lastCardText,
      diceSeq: state.diceSeq,
      tokenMove: state.tokenMove,
      lastCashFlow: state.lastCashFlow,
      pendingTrade: state.pendingTrade,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        token: p.token,
        tokenColor: p.tokenColor,
        money: p.money,
        score: p.score,
        pos: p.pos,
        inJail: p.inJail,
        jailTurns: p.jailTurns,
        jailCards: p.jailCards,
        bankrupt: p.bankrupt,
        rolledDoublesThisTurn: p.rolledDoublesThisTurn
      }))
    };
  }

  const Engine = {
    BOARD_SPACES,
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    ownsFullColorGroup,
    calculateRent,
    spaceHasGroupHouses,
    evaluateBotTrade
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.monopoly = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
