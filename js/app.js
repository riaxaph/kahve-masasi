(function (root) {
  const KM = root.KM;
  const { Cards, Net, Sound, UI, Games } = KM;

  const BOT_NAMES = ['Kemal (Bot)', 'Ayşe (Bot)', 'Murat (Bot)', 'Elif (Bot)', 'Hasan (Bot)', 'Defne (Bot)'];
  const QUICK_CHATS = ['👋 Selam!', '⚡ Hadi sıra sende!', '👀 Blöf kokusu aldım', '🔥 Eline sağlık', '😂 Çok iyiydi'];

  const DEFAULT_OPTIONS = {
    okey: { startPoints: 20 },
    okey101: { openThreshold: 101, totalRounds: 5, gameMode: 'klasik', penaltyMode: 'standart' },
    pisti: { targetScore: 101, teamMode: 'solo' },
    batak: { mode: 'ihale', totalRounds: 5 },
    blof: {},
    papaz: {},
    blackjack: { startChips: 1000 },
    poker: { startChips: 1000, bigBlind: 20 },
    satranc: {},
    tavla: { targetScore: 3 },
    uno: { targetScore: 300 },
    monopoly: { startMoney: 1500 }
  };

  function getSelfId() {
    try {
      let id = sessionStorage.getItem('km_pid');
      if (!id) {
        id = 'p_' + Math.random().toString(36).slice(2, 10);
        sessionStorage.setItem('km_pid', id);
      }
      return id;
    } catch (_) {
      return 'p_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function getSavedNickname() {
    try {
      return localStorage.getItem('km_nick') || '';
    } catch (_) {
      return '';
    }
  }

  function saveNickname(name) {
    try {
      localStorage.setItem('km_nick', name);
    } catch (_) {}
  }

  const state = {
    selfId: getSelfId(),
    nickname: getSavedNickname(),
    session: null,
    isHost: false,
    roomCode: null,
    transportMode: 'auto',

    // Host authoritative room data
    hostRoom: null,
    // Client synchronized view data
    clientRoom: null,
    gameView: null,
    chatMessages: [],

    // UI transient state
    selectedHomeGame: 'okey',
    ui: {
      selfId: null,
      selectedOkeyTileId: null,
      okeyRackSlots: new Array(28).fill(null),
      okeyLastRound: 0,
      okey101MeldMode: false,
      okey101PickIds: [],
      okey101StagedGroups: [],
      selectedBlofIds: [],
      blofRank: 'A',
      chessSelected: null,
      chessFlipped: null,
      chessPromoPending: null,
      tavlaSelectedFrom: null,
      tavlaAutoGate: false,
      unoPendingWildCardId: null,
      monopolySelectedSpaceId: null,
      monoTradeDraft: null,
      lastMonoDiceSeq: 0,
      lastMonoMoveSeq: 0,
      lastMonoCashSeq: 0,
      monoAnimEpoch: 0,
      lastAnimGameId: null,
      lastAnimDealSeq: 0,
      lastAnimPlaySeq: 0,
      animateDeal: false,
      animateMove: false,
      animatePistiDeal: false,
      animatePistiThrow: false
    },

    botTimer: null,
    auxTimer: null,
    helloRetryTimer: null,
    guestPingTimer: null,
    hostWatchdogTimer: null,
    timerEpoch: 0,
    lastTurnPlayerId: null
  };
  state.ui.selfId = state.selfId;

  // DOM Refs
  const el = {};
  function bindDom() {
    [
      'view-home', 'view-lobby', 'view-game', 'room-pill-wrap', 'topbar-room-code',
      'btn-copy-link', 'btn-lobby-copy', 'net-status-badge', 'net-status-text',
      'btn-rules', 'btn-sound', 'btn-leave-room', 'toast-container', 'fx-flight-layer',
      'input-nickname', 'select-initial-game', 'select-transport', 'btn-create-room',
      'input-room-code', 'select-join-transport', 'btn-join-room', 'games-showcase',
      'lobby-title', 'lobby-room-code', 'lobby-game-picker', 'lobby-game-options',
      'seat-count', 'seat-max', 'host-seat-controls', 'btn-add-bot', 'btn-fill-bots',
      'lobby-seats-grid', 'lobby-hint', 'btn-start-game', 'lobby-chat-mount',
      'game-layout', 'game-sidebar', 'btn-toggle-drawer', 'table-score-hud',
      'table-opponents', 'table-center', 'table-player-area', 'table-overlay',
      'game-score-panel', 'game-chat-mount', 'rules-modal', 'rules-modal-title',
      'rules-modal-body', 'btn-close-rules', 'brand-home'
    ].forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  function showToast(msg, type = 'info') {
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = msg;
    el['toast-container'].appendChild(div);
    setTimeout(() => div.remove(), 3400);
  }

  function setNetStatus(status, label) {
    el['net-status-badge'].className = `net-badge ${status}`;
    el['net-status-text'].textContent = label;
  }

  function updateSoundButton() {
    el['btn-sound'].textContent = Sound.isMuted() ? '🔇' : '🔊';
  }

  function buildInviteUrl() {
    const url = new URL(window.location.href.split('?')[0]);
    if (state.roomCode) url.searchParams.set('oda', state.roomCode);
    if (state.transportMode && state.transportMode !== 'auto') {
      url.searchParams.set('mod', state.transportMode);
    }
    return url.toString();
  }

  async function copyInviteLink() {
    const link = buildInviteUrl();
    try {
      await navigator.clipboard.writeText(link);
      showToast('Davet linki kopyalandı! Arkadaşlarına gönderebilirsin.', 'success');
    } catch (_) {
      window.prompt('Davet linkini kopyala:', link);
    }
  }

  function switchView(name) {
    el['view-home'].hidden = name !== 'home';
    el['view-lobby'].hidden = name !== 'lobby';
    el['view-game'].hidden = name !== 'game';
    el['room-pill-wrap'].hidden = name === 'home';
    el['btn-leave-room'].hidden = name === 'home';
    el['btn-toggle-drawer'].hidden = name !== 'game';
    if (name === 'game' && el['game-sidebar']?.classList.contains('collapsed')) {
      el['game-layout'].classList.add('sidebar-hidden');
    }
  }

  function getNicknameOrDefault() {
    const raw = (el['input-nickname'].value || '').trim();
    const clean = raw || `Oyuncu-${Math.floor(10 + Math.random() * 89)}`;
    state.nickname = clean;
    el['input-nickname'].value = clean;
    saveNickname(clean);
    return clean;
  }

  // ---- Chat Rendering ----
  function renderChatPanels() {
    const html = `
      <div class="chat-head">
        <span>💬 Masa Sohbeti</span>
        <span style="font-size:0.75rem;color:var(--text-muted)">${state.chatMessages.length}</span>
      </div>
      <div class="chat-messages">
        ${state.chatMessages.map((m) => m.system
          ? `<div class="chat-msg system">• ${UI.escapeHtml(m.text)}</div>`
          : `<div class="chat-msg"><strong>${UI.escapeHtml(m.sender)}:</strong> ${UI.escapeHtml(m.text)}</div>`
        ).join('')}
      </div>
      <div class="chat-quick">
        ${QUICK_CHATS.map((q) => `<button type="button" class="quick-chip" data-quick-chat="${UI.escapeHtml(q)}">${UI.escapeHtml(q)}</button>`).join('')}
      </div>
      <form class="chat-form">
        <input type="text" maxlength="140" placeholder="Mesaj yaz..." autocomplete="off" />
        <button type="submit" class="btn-primary btn-sm">Gönder</button>
      </form>`;

    [el['lobby-chat-mount'], el['game-chat-mount']].forEach((mount) => {
      if (!mount) return;
      const inputVal = mount.querySelector('input')?.value || '';
      const wasFocused = document.activeElement === mount.querySelector('input');
      mount.innerHTML = html;
      const msgBox = mount.querySelector('.chat-messages');
      if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;
      const inp = mount.querySelector('input');
      if (inp) {
        inp.value = inputVal;
        if (wasFocused) inp.focus();
      }
    });
  }

  function appendChat(entry) {
    state.chatMessages.push(entry);
    if (state.chatMessages.length > 80) state.chatMessages.shift();
    if (!entry.system && entry.sender !== state.nickname && !el['view-game']?.hidden && el['game-sidebar']?.classList.contains('collapsed')) {
      showToast(`💬 ${entry.sender}: ${entry.text}`);
    }
    renderChatPanels();
  }

  // ---- Host Authoritative Logic ----
  function createRoomAsHost() {
    const nick = getNicknameOrDefault();
    const gameId = el['select-initial-game'].value || 'okey';
    const mode = el['select-transport'].value || 'auto';
    const code = Net.generateRoomCode(6);

    leaveCurrentRoom(true);
    state.isHost = true;
    state.roomCode = code;
    state.transportMode = mode;
    state.chatMessages = [];

    state.hostRoom = {
      code,
      hostId: state.selfId,
      gameId,
      options: { ...DEFAULT_OPTIONS[gameId] },
      players: [
        { id: state.selfId, name: nick, isBot: false, connected: true }
      ],
      gameState: null
    };

    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('oda', code);
      if (mode !== 'auto') nextUrl.searchParams.set('mod', mode);
      else nextUrl.searchParams.delete('mod');
      window.history.replaceState({}, '', nextUrl.toString());
    } catch (_) {}

    state.session = new Net.NetworkSession({
      onStatus: setNetStatus,
      onMessage: (fromId, payload) => hostHandleMessage(fromId, payload),
      onPeerDisconnect: (clientId) => hostHandleDisconnect(clientId),
      onError: (err) => showToast(err.message || 'Bağlantı hatası', 'error')
    });
    state.session.startHost({ roomCode: code, mode, selfId: state.selfId });

    clearInterval(state.hostWatchdogTimer);
    state.hostWatchdogTimer = setInterval(() => {
      const room = state.hostRoom;
      if (!room) return;
      const now = Date.now();
      for (const p of room.players) {
        if (!p.isBot && p.id !== state.selfId && p.connected && p.lastSeen && now - p.lastSeen > 13000) {
          activateTempBotForPlayer(room, p.id);
        }
      }
    }, 3000);

    hostBroadcastSystemChat(`${nick} masayı açtı! Davet linkini paylaşarak arkadaşlarını çağırabilirsin.`);
    hostSyncAll();
    switchView('lobby');
  }

  function joinRoomAsGuest() {
    const nick = getNicknameOrDefault();
    const rawCode = el['input-room-code'].value;
    const code = Net.parseRoomInput(rawCode);
    if (!code || code.length < 4) {
      showToast('Geçerli bir oda kodu veya davet linki gir.', 'error');
      return;
    }
    const mode = el['select-join-transport'].value || 'auto';

    leaveCurrentRoom(true);
    state.isHost = false;
    state.roomCode = code;
    state.transportMode = mode;
    state.chatMessages = [];

    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('oda', code);
      window.history.replaceState({}, '', nextUrl.toString());
    } catch (_) {}

    state.session = new Net.NetworkSession({
      onStatus: setNetStatus,
      onMessage: (_from, payload) => guestHandleMessage(payload),
      onHostDisconnect: () => showToast('Masa sahibiyle bağlantı koptu!', 'error'),
      onError: (err) => showToast(err.message || 'Odaya bağlanılamadı', 'error')
    });

    state.session.connectToHost({
      roomCode: code,
      mode,
      selfId: state.selfId,
      initialPayload: { type: 'HELLO', playerId: state.selfId, name: nick }
    });
    let attempts = 0;
    clearInterval(state.helloRetryTimer);
    state.helloRetryTimer = setInterval(() => {
      attempts++;
      if (state.clientRoom || attempts >= 6 || !state.session) {
        clearInterval(state.helloRetryTimer);
        return;
      }
      if (state.session.activeTransport) {
        state.session.sendToHost({ type: 'HELLO', playerId: state.selfId, name: nick });
      }
    }, 2000);
    clearInterval(state.guestPingTimer);
    state.guestPingTimer = setInterval(() => {
      if (state.session && state.session.activeTransport) {
        state.session.sendToHost({ type: 'PING', playerId: state.selfId });
      }
    }, 4000);
    showToast(`${code} odasına bağlanılıyor...`);
  }

  function leaveCurrentRoom(silent = false) {
    state.timerEpoch += 1;
    clearTimeout(state.botTimer);
    clearTimeout(state.auxTimer);
    clearInterval(state.helloRetryTimer);
    clearInterval(state.guestPingTimer);
    clearInterval(state.hostWatchdogTimer);
    if (state.session) {
      if (!state.isHost && state.session.activeTransport) {
        try { state.session.sendToHost({ type: 'BYE', playerId: state.selfId }); } catch (_) {}
      }
      state.session.close();
      state.session = null;
    }
    state.hostRoom = null;
    state.clientRoom = null;
    state.gameView = null;
    state.roomCode = null;
    state.isHost = false;
    state.ui.selectedOkeyTileId = null;
    state.ui.okeyRackSlots = new Array(28).fill(null);
    state.ui.okeyLastRound = 0;
    state.ui.okey101MeldMode = false;
    state.ui.okey101PickIds = [];
    state.ui.okey101StagedGroups = [];
    state.ui.selectedBlofIds = [];
    state.ui.chessSelected = null;
    state.ui.chessFlipped = null;
    state.ui.chessPromoPending = null;
    state.ui.tavlaSelectedFrom = null;
    state.ui.unoPendingWildCardId = null;
    state.ui.monopolySelectedSpaceId = null;
    state.ui.monoTradeDraft = null;
    state.ui.lastMonoDiceSeq = 0;
    state.ui.lastMonoMoveSeq = 0;
    state.ui.lastMonoCashSeq = 0;
    state.ui.monoAnimEpoch += 1;
    state.ui.lastAnimGameId = null;
    state.ui.lastAnimDealSeq = 0;
    state.ui.lastAnimPlaySeq = 0;
    state.ui.animateDeal = false;
    state.ui.animateMove = false;
    state.ui.animatePistiDeal = false;
    state.ui.animatePistiThrow = false;

    if (!silent) {
      setNetStatus('', 'Hazır');
      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('oda');
        cleanUrl.searchParams.delete('mod');
        window.history.replaceState({}, '', cleanUrl.toString());
      } catch (_) {}
      switchView('home');
    }
  }

  function hostBroadcastSystemChat(text) {
    const entry = { system: true, text, ts: Date.now() };
    appendChat(entry);
    hostBroadcastPayload({ type: 'CHAT', entry });
  }

  function hostBroadcastPayload(payload) {
    if (!state.hostRoom || !state.session) return;
    for (const p of state.hostRoom.players) {
      if (!p.isBot && p.id !== state.selfId && p.connected) {
        state.session.sendToClient(p.id, payload);
      }
    }
  }

  function hostSyncAll() {
    const room = state.hostRoom;
    if (!room) return;
    const roomMeta = {
      code: room.code,
      hostId: room.hostId,
      gameId: room.gameId,
      options: room.options,
      players: room.players,
      inGame: !!room.gameState
    };

    const engine = room.gameState ? Games[room.gameId] : null;

    // Local host apply
    const hostView = engine ? engine.getView(room.gameState, state.selfId) : null;
    applyClientSync(roomMeta, hostView);

    // Remote humans
    if (state.session) {
      for (const p of room.players) {
        if (!p.isBot && p.id !== state.selfId && p.connected) {
          const view = engine ? engine.getView(room.gameState, p.id) : null;
          state.session.sendToClient(p.id, { type: 'SYNC', room: roomMeta, view });
        }
      }
    }
  }

  function activateTempBotForPlayer(room, playerId) {
    if (!room) return;
    const p = room.players.find((x) => x.id === playerId);
    if (!p || p.isBot || !p.connected) return;
    p.connected = false;

    if (room.gameState) {
      const gp = room.gameState.players.find((x) => x.id === playerId);
      if (gp) {
        gp.baseName = gp.baseName || gp.name;
        gp.isBot = true;
        gp.tempBot = true;
        gp.name = `${gp.baseName} (Bot)`;
      }
      hostBroadcastSystemChat(`${p.name} masadan düştü — geri gelene kadar yerine bot oynayacak.`);
      hostSyncAll();
      scheduleHostAutomation();
    } else {
      hostBroadcastSystemChat(`${p.name} bağlantısı koptu.`);
      hostSyncAll();
    }
  }

  function reclaimSeatForPlayer(room, oldId, newId, nick) {
    const p = room.players.find((x) => x.id === oldId);
    if (!p) return false;
    const wasDisconnected = !p.connected;
    p.id = newId;
    p.name = nick;
    p.connected = true;
    p.lastSeen = Date.now();

    if (room.gameState) {
      const gp = room.gameState.players.find((x) => x.id === oldId);
      if (gp) {
        gp.id = newId;
        gp.name = nick;
        gp.baseName = nick;
        gp.isBot = false;
        gp.tempBot = false;
      }
      if (room.gameState.lastDrawnByPlayerId === oldId) {
        room.gameState.lastDrawnByPlayerId = newId;
      }
      if (room.gameState.gameId === 'monopoly' && room.gameState.propState) {
        Object.values(room.gameState.propState).forEach((ps) => {
          if (ps && ps.ownerId === oldId) ps.ownerId = newId;
        });
        room.gameState.players.forEach((p) => {
          if (p.owedToId === oldId) p.owedToId = newId;
        });
      }
    }

    if (wasDisconnected) {
      hostBroadcastSystemChat(`${nick} tekrar bağlandı ve yerini devraldı!`);
      scheduleHostAutomation();
    }
    return true;
  }

  function hostHandleDisconnect(clientId) {
    const room = state.hostRoom;
    if (!room) return;
    activateTempBotForPlayer(room, clientId);
  }

  function hostHandleMessage(clientId, msg) {
    const room = state.hostRoom;
    if (!room || !msg) return;

    const senderRec = room.players.find((p) => p.id === (msg.playerId || clientId));
    if (senderRec) senderRec.lastSeen = Date.now();

    if (msg.type === 'PING') {
      return;
    }

    if (msg.type === 'HELLO') {
      const pid = msg.playerId || clientId;
      const nick = String(msg.name || 'Misafir').trim().slice(0, 16) || 'Misafir';
      const existingById = room.players.find((p) => p.id === pid);
      const disconnectedByName = !existingById && room.gameState
        ? room.players.find((p) => !p.isBot && !p.connected && p.name.toLowerCase() === nick.toLowerCase())
        : null;

      if (existingById) {
        reclaimSeatForPlayer(room, existingById.id, pid, nick);
      } else if (disconnectedByName) {
        reclaimSeatForPlayer(room, disconnectedByName.id, pid, nick);
      } else {
        const meta = UI.GAME_META[room.gameId];
        if (room.gameState) {
          state.session.sendToClient(clientId, { type: 'ERROR', message: 'Oyun şu an devam ediyor, lobiye dönülünce katılabilirsin.' });
          return;
        }
        if (room.players.length >= meta.maxPlayers) {
          state.session.sendToClient(clientId, { type: 'ERROR', message: 'Masa şu an dolu!' });
          return;
        }
        room.players.push({ id: pid, name: nick, isBot: false, connected: true, lastSeen: Date.now() });
        hostBroadcastSystemChat(`${nick} masaya katıldı!`);
        Sound.notify();
      }

      // Send chat backlog + full sync
      state.session.sendToClient(clientId, { type: 'CHAT_HISTORY', entries: state.chatMessages });
      hostSyncAll();
      return;
    }

    if (msg.type === 'BYE') {
      const targetId = msg.playerId || clientId;
      const idx = room.players.findIndex((p) => p.id === targetId);
      if (idx !== -1 && !room.gameState) {
        const [removed] = room.players.splice(idx, 1);
        hostBroadcastSystemChat(`${removed.name} masadan ayrıldı.`);
        hostSyncAll();
      } else if (idx !== -1) {
        activateTempBotForPlayer(room, targetId);
      }
      return;
    }

    if (msg.type === 'CHAT') {
      const sender = room.players.find((p) => p.id === clientId)?.name || msg.sender || 'Oyuncu';
      const text = String(msg.text || '').trim().slice(0, 140);
      if (!text) return;
      const entry = { system: false, sender, text, ts: Date.now() };
      appendChat(entry);
      hostBroadcastPayload({ type: 'CHAT', entry });
      return;
    }

    if (msg.type === 'ACTION') {
      hostExecuteGameAction(clientId, msg.action);
    }
  }

  function hostExecuteGameAction(actorId, action) {
    const room = state.hostRoom;
    if (!room || !room.gameState) return;
    const engine = Games[room.gameId];
    const res = engine.handleAction(room.gameState, actorId, action);
    if (!res.ok) {
      if (actorId === state.selfId) {
        showToast(res.error, 'error');
      } else {
        state.session?.sendToClient(actorId, { type: 'ERROR', message: res.error });
      }
      return;
    }
    playEventSound(res.event);
    hostSyncAll();
    scheduleHostAutomation();
  }

  function scheduleHostAutomation() {
    clearTimeout(state.botTimer);
    clearTimeout(state.auxTimer);
    const epoch = ++state.timerEpoch;
    const room = state.hostRoom;
    if (!room || !room.gameState) return;

    const gs = room.gameState;
    const engine = Games[room.gameId];

    // Batak trick pause auto-resolve
    if (gs.gameId === 'batak' && gs.phase === 'trick_pause') {
      state.auxTimer = setTimeout(() => {
        if (epoch !== state.timerEpoch || !state.hostRoom?.gameState) return;
        const res = engine.handleAction(gs, state.selfId, { type: 'RESOLVE_TRICK' });
        if (res.ok) {
          playEventSound(res.event);
          hostSyncAll();
          scheduleHostAutomation();
        }
      }, 1150);
      return;
    }

    // Blackjack dealer step automation
    if (gs.gameId === 'blackjack' && gs.phase === 'dealer') {
      state.auxTimer = setTimeout(() => {
        if (epoch !== state.timerEpoch || !state.hostRoom?.gameState) return;
        const res = engine.handleAction(gs, state.selfId, { type: 'DEALER_STEP' });
        if (res && res.ok) {
          playEventSound(res.event);
          hostSyncAll();
          scheduleHostAutomation();
        }
      }, 720);
      return;
    }

    // Blöf final_check: rival bots decide, or auto-accept after 4.5s
    if (gs.gameId === 'blof' && gs.phase === 'final_check') {
      const rivalBot = gs.players.find((p, i) => i !== gs.pendingWinnerIndex && p.isBot);
      if (rivalBot) {
        state.botTimer = setTimeout(() => {
          if (epoch !== state.timerEpoch || !state.hostRoom?.gameState) return;
          const res = engine.runBotTurn(gs, rivalBot.id);
          if (res && res.ok) {
            playEventSound(res.event);
            hostSyncAll();
            scheduleHostAutomation();
          }
        }, 900);
      } else {
        state.auxTimer = setTimeout(() => {
          if (epoch !== state.timerEpoch || gs.phase !== 'final_check') return;
          const rival = gs.players.find((_, i) => i !== gs.pendingWinnerIndex);
          if (rival) {
            const res = engine.handleAction(gs, rival.id, { type: 'ACCEPT_FINISH' });
            if (res.ok) {
              playEventSound(res.event);
              hostSyncAll();
            }
          }
        }, 4500);
      }
      return;
    }

    if (gs.phase === 'round_over' || gs.phase === 'match_over') return;

    // Monopoly pending trade handling: bot replies cleanly, or pause bots while human decides
    if (gs.gameId === 'monopoly' && gs.pendingTrade) {
      const target = gs.players.find((p) => p.id === gs.pendingTrade.toId);
      if (target && target.isBot) {
        state.botTimer = setTimeout(() => {
          if (epoch !== state.timerEpoch || !state.hostRoom?.gameState) return;
          const res = engine.runBotTurn(gs, target.id);
          if (res && res.ok) {
            playEventSound(res.event);
            hostSyncAll();
            scheduleHostAutomation();
          }
        }, 680);
      }
      return;
    }

    const cur = gs.players[gs.turnIndex];
    if (cur && cur.isBot) {
      state.botTimer = setTimeout(() => {
        if (epoch !== state.timerEpoch || !state.hostRoom?.gameState) return;
        const res = engine.runBotTurn(gs, cur.id);
        if (res && res.ok) {
          playEventSound(res.event);
          hostSyncAll();
          scheduleHostAutomation();
        }
      }, 860);
    }
  }

  function playEventSound(evt) {
    if (!evt) return;
    if (evt === 'pisti') Sound.pisti();
    else if (evt === 'bluff_reveal') Sound.bluff();
    else if (evt === 'win' || evt === 'round_over' || evt === 'bluff_truth_win') Sound.win();
    else if (['okey', 'okey101', 'satranc', 'tavla', 'monopoly'].includes(state.clientRoom?.gameId)) Sound.tile();
    else Sound.card();
  }

  // ---- Guest Incoming Messages ----
  function guestHandleMessage(msg) {
    if (!msg) return;
    if (msg.type === 'ERROR') {
      clearInterval(state.helloRetryTimer);
      showToast(msg.message || 'Bir hata oluştu', 'error');
      return;
    }
    if (msg.type === 'CHAT') {
      appendChat(msg.entry);
      return;
    }
    if (msg.type === 'CHAT_HISTORY') {
      state.chatMessages = msg.entries || [];
      renderChatPanels();
      return;
    }
    if (msg.type === 'SYNC') {
      clearInterval(state.helloRetryTimer);
      applyClientSync(msg.room, msg.view);
    }
  }

  function dispatchAction(action) {
    if (state.isHost) {
      hostExecuteGameAction(state.selfId, action);
    } else if (state.session) {
      state.session.sendToHost({ type: 'ACTION', action });
    }
  }

  // ---- Sync & Rendering ----
  function syncOkeyRack(view) {
    const me = view.players.find((p) => p.id === state.selfId);
    const hand = me?.hand || [];
    const handIds = new Set(hand.map((t) => t.id));

    const roundKey = `${view.gameId}:${view.round}`;
    const isFreshDeal = state.ui.okeyLastRound !== roundKey;
    if (isFreshDeal) {
      state.ui.okeyLastRound = roundKey;
      state.ui.okeyRackSlots = new Array(28).fill(null);
      state.ui.selectedOkeyTileId = null;
      state.ui.okey101MeldMode = false;
      state.ui.okey101PickIds = [];
      state.ui.okey101StagedGroups = [];
      const topSplit = view.gameId === 'okey101' ? 11 : 8;
      // Place initial tiles flush with zero gaps (split neatly across top and bottom shelf)
      hand.forEach((tile, i) => {
        const targetIdx = i < topSplit ? i : 14 + (i - topSplit);
        if (targetIdx < 28) state.ui.okeyRackSlots[targetIdx] = tile.id;
      });
      return;
    }

    if (view.gameId === 'okey101') {
      state.ui.okey101PickIds = (state.ui.okey101PickIds || []).filter((id) => handIds.has(id));
      state.ui.okey101StagedGroups = (state.ui.okey101StagedGroups || [])
        .map((grp) => grp.filter((id) => handIds.has(id)))
        .filter((grp) => grp.length > 0);
    }

    const slots = state.ui.okeyRackSlots;
    const placed = new Set();
    for (let i = 0; i < 28; i++) {
      if (slots[i] && handIds.has(slots[i]) && !placed.has(slots[i])) {
        placed.add(slots[i]);
      } else {
        slots[i] = null;
      }
    }

    for (const tile of hand) {
      if (!placed.has(tile.id)) {
        const emptyIdx = slots.findIndex((s) => s === null);
        if (emptyIdx !== -1) {
          slots[emptyIdx] = tile.id;
          placed.add(tile.id);
        }
      }
    }
  }

  function arrangeOkeyRack(mode) {
    const view = state.gameView;
    if (!view || (view.gameId !== 'okey' && view.gameId !== 'okey101')) return;
    const me = view.players.find((p) => p.id === state.selfId);
    if (!me?.hand) return;

    const newSlots = new Array(28).fill(null);
    if (view.gameId === 'okey101') {
      const org = Games.okey101.organizeHand(me.hand, view.okeySpec, mode === 'runs' ? 'runs' : 'sets');
      const groupCount = org.groups.reduce((s, g) => s + g.length, 0);
      let remTiles = groupCount + org.leftovers.length;
      let cursor = 0;

      for (const grp of org.groups) {
        if (cursor < 14 && cursor + grp.length > 14 && (28 - 14) >= remTiles) {
          cursor = 14;
        }
        for (const t of grp) {
          if (cursor < 28) {
            newSlots[cursor++] = t.id;
            remTiles -= 1;
          }
        }
        // Leave 1 empty gap between distinct melds when slots permit
        if (cursor < 28 && cursor !== 14 && (28 - (cursor + 1)) >= remTiles) {
          cursor += 1;
        }
      }

      if (cursor < 14 && (28 - 14) >= org.leftovers.length) {
        cursor = 14;
      }
      for (const t of org.leftovers) {
        while (cursor < 28 && newSlots[cursor] !== null) cursor++;
        if (cursor < 28) newSlots[cursor++] = t.id;
        else {
          const fallback = newSlots.findIndex((x) => x === null);
          if (fallback !== -1) newSlots[fallback] = t.id;
        }
      }
      for (const t of me.hand) {
        if (!newSlots.includes(t.id)) {
          const fallback = newSlots.findIndex((x) => x === null);
          if (fallback !== -1) newSlots[fallback] = t.id;
        }
      }
      state.ui.okeyRackSlots = newSlots;
      return;
    }

    if (mode === 'runs') {
      const org = Games.okey.organizeHandByRuns(me.hand, view.okeySpec);
      let cursor = 0;
      for (const grp of org.groups) {
        if (cursor < 14 && cursor + grp.length > 14) cursor = 14;
        for (const t of grp) {
          if (cursor < 28) newSlots[cursor++] = t.id;
        }
      }
      const rest = [...org.okeys, ...org.leftovers];
      let rCursor = cursor <= 14 ? 14 : cursor;
      for (const t of rest) {
        while (rCursor < 28 && newSlots[rCursor] !== null) rCursor++;
        if (rCursor < 28) newSlots[rCursor++] = t.id;
        else {
          const fallback = newSlots.findIndex((x) => x === null);
          if (fallback !== -1) newSlots[fallback] = t.id;
        }
      }
    } else {
      // Çift / Per Diz: same-number sets and pairs flush on top, singletons flush on bottom (zero gaps)
      const byNum = new Map();
      for (const t of me.hand) {
        const k = t.isFake ? 'fake' : String(t.number);
        if (!byNum.has(k)) byNum.set(k, []);
        byNum.get(k).push(t);
      }
      const sets = [];
      const singles = [];
      const sortedKeys = Array.from(byNum.keys()).sort((a, b) => {
        if (a === 'fake') return 1;
        if (b === 'fake') return -1;
        return Number(a) - Number(b);
      });
      for (const k of sortedKeys) {
        const arr = byNum.get(k).sort((a, b) => a.color.localeCompare(b.color));
        if (arr.length >= 2) sets.push(...arr);
        else singles.push(...arr);
      }

      let topCursor = 0;
      for (const t of sets) {
        if (topCursor < 14) newSlots[topCursor++] = t.id;
        else singles.unshift(t);
      }
      let botCursor = 14;
      for (const t of singles) {
        if (botCursor < 28) newSlots[botCursor++] = t.id;
        else {
          const fallback = newSlots.findIndex((x) => x === null);
          if (fallback !== -1) newSlots[fallback] = t.id;
        }
      }
    }
    state.ui.okeyRackSlots = newSlots;
    Sound.tile();
    renderActiveGameWithFLIP();
  }

  function captureDomSnapshot() {
    const snap = {
      okeyDeck: null,
      cardDeck: null,
      pistiPile: null,
      corners: new Map(),
      seats: new Map(),
      tiles: new Map(),
      cards: new Map()
    };
    const felt = document.getElementById('felt-table');
    if (!felt || el['view-game']?.hidden) return snap;

    const deckOkey = felt.querySelector('[data-okey-deck]');
    if (deckOkey) snap.okeyDeck = deckOkey.getBoundingClientRect();

    const deckCard = felt.querySelector('[data-card-deck] .card-visual');
    if (deckCard) snap.cardDeck = deckCard.getBoundingClientRect();

    const pistiPile = felt.querySelector('[data-pisti-pile]');
    if (pistiPile) snap.pistiPile = pistiPile.getBoundingClientRect();

    felt.querySelectorAll('[data-corner-seat]').forEach((node) => {
      const s = Number(node.dataset.cornerSeat);
      if (!Number.isNaN(s)) snap.corners.set(s, node.getBoundingClientRect());
    });

    felt.querySelectorAll('[data-seat-idx]').forEach((node) => {
      const s = Number(node.dataset.seatIdx);
      if (!Number.isNaN(s)) {
        snap.seats.set(s, getHandEdgeRectFromNode(node));
      }
    });

    felt.querySelectorAll('#okey-istaka [data-tile-id]').forEach((node) => {
      snap.tiles.set(node.dataset.tileId, node.getBoundingClientRect());
    });

    felt.querySelectorAll('.cards-hand [data-card-id]').forEach((node) => {
      snap.cards.set(node.dataset.cardId, node.getBoundingClientRect());
    });

    return snap;
  }

  function getHandEdgeRectFromNode(node, w = 48, h = 68) {
    if (!node) return null;
    const r = node.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    if (node.classList.contains('pos-top') || node.classList.contains('pos-top-left') || node.classList.contains('pos-top-right')) {
      return { left: r.left + r.width / 2 - w / 2, top: r.bottom + 8, width: w, height: h };
    }
    if (node.classList.contains('pos-left')) {
      return { left: r.right + 10, top: r.top + r.height / 2 - h / 2, width: w, height: h };
    }
    if (node.classList.contains('pos-right')) {
      return { left: r.left - w - 10, top: r.top + r.height / 2 - h / 2, width: w, height: h };
    }
    return { left: r.left + r.width / 2 - w / 2, top: r.top - h - 10, width: w, height: h };
  }

  function spawnFlyingGhost({ html, fromRect, toRect, itemWidth = null, itemHeight = null, hideTargetEl = null, fadeOut = false, duration = 340, delay = 0 }) {
    const layer = el['fx-flight-layer'];
    if (!layer || !fromRect || !toRect || !html) return;
    if (fromRect.width === 0 || toRect.width === 0) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = html.trim();
    const ghost = wrap.firstElementChild;
    if (!ghost) return;

    const w = itemWidth || fromRect.width;
    const h = itemHeight || fromRect.height;
    const startLeft = fromRect.left + fromRect.width / 2 - w / 2;
    const startTop = fromRect.top + fromRect.height / 2 - h / 2;
    const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);

    ghost.classList.add('fx-flying-item');
    ghost.style.left = `${startLeft}px`;
    ghost.style.top = `${startTop}px`;
    ghost.style.width = `${w}px`;
    ghost.style.height = `${h}px`;
    ghost.style.opacity = '1';
    ghost.style.transform = 'translate3d(0, 0, 0)';
    ghost.style.transition = `transform ${duration}ms cubic-bezier(0.22, 0.9, 0.3, 1) ${delay}ms, opacity 110ms ease ${delay + Math.max(0, duration - 100)}ms`;

    if (hideTargetEl) hideTargetEl.style.visibility = 'hidden';
    layer.appendChild(ghost);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        if (fadeOut) ghost.style.opacity = '0';
      });
    });

    setTimeout(() => {
      if (hideTargetEl) hideTargetEl.style.visibility = '';
      ghost.remove();
    }, duration + delay + 45);
  }

  function animateRackFLIP(preTiles, skipTileId = null) {
    if (!preTiles || preTiles.size === 0) return;
    const felt = document.getElementById('felt-table');
    if (!felt) return;
    felt.querySelectorAll('#okey-istaka [data-tile-id]').forEach((node) => {
      const tid = node.dataset.tileId;
      if (!tid || tid === skipTileId) return;
      const oldRect = preTiles.get(tid);
      if (!oldRect) return;
      const newRect = node.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      node.style.transition = 'none';
      node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          node.style.transition = 'transform 240ms cubic-bezier(0.22, 0.9, 0.3, 1)';
          node.style.transform = '';
          setTimeout(() => {
            node.style.transition = '';
          }, 260);
        });
      });
    });
  }

  function renderActiveGameWithFLIP() {
    const pre = captureDomSnapshot();
    renderActiveGame();
    animateRackFLIP(pre.tiles);
  }

  function getSeatAnchorRect(seatIdx, isTile = true) {
    const felt = document.getElementById('felt-table');
    if (!felt) return null;
    const node = felt.querySelector(`[data-seat-idx="${seatIdx}"]`);
    if (!node) return null;
    return getHandEdgeRectFromNode(node, isTile ? 48 : 72, isTile ? 68 : 102);
  }

  function runMoveFlightAnimation(view, preSnap) {
    const m = view?.lastMove;
    const felt = document.getElementById('felt-table');
    if (!m || !felt) return;
    const me = view.players.find((p) => p.id === state.selfId);
    if (!me) return;

    if (view.gameId === 'okey' || view.gameId === 'okey101') {
      if (m.type === 'discard' || m.type === 'finish') {
        const fromRect = m.playerIndex === me.seat
          ? (preSnap.tiles.get(m.tile?.id) || getSeatAnchorRect(m.playerIndex, true))
          : (preSnap.seats.get(m.playerIndex) || getSeatAnchorRect(m.playerIndex, true));
        const destEl = m.type === 'discard'
          ? felt.querySelector(`[data-corner-seat="${m.playerIndex}"] .okey-tile`)
          : felt.querySelector('[data-drop-finish="1"]');
        const toRect = destEl?.getBoundingClientRect();
        spawnFlyingGhost({
          html: UI.renderOkeyTileHtml(m.tile, view.okeySpec),
          fromRect,
          toRect,
          itemWidth: 48,
          itemHeight: 68,
          hideTargetEl: m.type === 'discard' ? destEl : null,
          duration: 340
        });
      } else if (m.type === 'draw_deck') {
        const fromRect = preSnap.okeyDeck || felt.querySelector('[data-okey-deck]')?.getBoundingClientRect();
        if (m.playerIndex === me.seat && view.myDrawnTileId) {
          const destEl = felt.querySelector(`#okey-istaka [data-tile-id="${view.myDrawnTileId}"]`);
          const drawnTile = me.hand?.find((t) => t.id === view.myDrawnTileId);
          spawnFlyingGhost({
            html: drawnTile ? UI.renderOkeyTileHtml(drawnTile, view.okeySpec) : UI.renderOkeyTileHtml(null, view.okeySpec, { faceDown: true }),
            fromRect,
            toRect: destEl?.getBoundingClientRect(),
            itemWidth: 52,
            itemHeight: 74,
            hideTargetEl: destEl,
            duration: 340
          });
        } else {
          spawnFlyingGhost({
            html: UI.renderOkeyTileHtml(null, view.okeySpec, { faceDown: true }),
            fromRect,
            toRect: getSeatAnchorRect(m.playerIndex, true),
            itemWidth: 48,
            itemHeight: 68,
            fadeOut: true,
            duration: 340
          });
        }
      } else if (m.type === 'draw_discard') {
        const fromRect = preSnap.corners.get(m.fromIndex);
        if (m.playerIndex === me.seat && view.myDrawnTileId) {
          const destEl = felt.querySelector(`#okey-istaka [data-tile-id="${view.myDrawnTileId}"]`);
          spawnFlyingGhost({
            html: UI.renderOkeyTileHtml(m.tile, view.okeySpec),
            fromRect,
            toRect: destEl?.getBoundingClientRect(),
            itemWidth: 52,
            itemHeight: 74,
            hideTargetEl: destEl,
            duration: 340
          });
        } else {
          spawnFlyingGhost({
            html: UI.renderOkeyTileHtml(m.tile, view.okeySpec),
            fromRect,
            toRect: getSeatAnchorRect(m.playerIndex, true),
            itemWidth: 48,
            itemHeight: 68,
            fadeOut: true,
            duration: 340
          });
        }
      }
      return;
    }

    if (view.gameId === 'pisti') {
      const fromRect = m.playerIndex === me.seat
        ? (preSnap.cards.get(m.card?.id) || getSeatAnchorRect(m.playerIndex, false))
        : getSeatAnchorRect(m.playerIndex, false);
      if (m.type === 'play') {
        const destEl = felt.querySelector('[data-pisti-pile] .pisti-top-card');
        spawnFlyingGhost({
          html: UI.renderCardHtml(m.card),
          fromRect,
          toRect: destEl?.getBoundingClientRect(),
          itemWidth: 72,
          itemHeight: 102,
          hideTargetEl: destEl,
          duration: 320
        });
      } else if (m.type === 'capture' || m.type === 'pisti') {
        const midRect = preSnap.pistiPile || felt.querySelector('[data-pisti-pile]')?.getBoundingClientRect();
        spawnFlyingGhost({
          html: UI.renderCardHtml(m.card),
          fromRect,
          toRect: midRect,
          itemWidth: 72,
          itemHeight: 102,
          duration: 200
        });
        spawnFlyingGhost({
          html: UI.renderCardHtml(null, { faceDown: true }),
          fromRect: midRect,
          toRect: getSeatAnchorRect(m.playerIndex, false),
          itemWidth: 72,
          itemHeight: 102,
          fadeOut: true,
          duration: 300,
          delay: 180
        });
      }
      return;
    }

    if (view.gameId === 'batak' && m.type === 'play') {
      const fromRect = m.playerIndex === me.seat
        ? (preSnap.cards.get(m.card?.id) || getSeatAnchorRect(m.playerIndex, false))
        : getSeatAnchorRect(m.playerIndex, false);
      const destEl = felt.querySelector(`[data-trick-seat="${m.playerIndex}"] .card-visual`);
      spawnFlyingGhost({
        html: UI.renderCardHtml(m.card),
        fromRect,
        toRect: destEl?.getBoundingClientRect(),
        itemWidth: 72,
        itemHeight: 102,
        hideTargetEl: destEl,
        duration: 320
      });
      return;
    }

    if (view.gameId === 'blof' && m.type === 'play') {
      const fromRect = getSeatAnchorRect(m.playerIndex, false);
      const destEl = felt.querySelector('[data-blof-pile] .card-visual');
      spawnFlyingGhost({
        html: UI.renderCardHtml(null, { faceDown: true }),
        fromRect,
        toRect: destEl?.getBoundingClientRect(),
        itemWidth: 72,
        itemHeight: 102,
        hideTargetEl: destEl,
        duration: 320
      });
      return;
    }

    if (view.gameId === 'papaz' && (m.type === 'draw' || m.type === 'pair')) {
      const fromRect = getSeatAnchorRect(m.fromIndex, false);
      const destEl = m.playerIndex === me.seat && view.myDrawnCardId
        ? felt.querySelector(`.cards-hand [data-card-id="${view.myDrawnCardId}"]`)
        : null;
      const toRect = destEl ? destEl.getBoundingClientRect() : getSeatAnchorRect(m.playerIndex, false);
      spawnFlyingGhost({
        html: UI.renderCardHtml(null, { faceDown: true }),
        fromRect,
        toRect,
        itemWidth: 72,
        itemHeight: 102,
        hideTargetEl: destEl,
        fadeOut: !destEl,
        duration: 320
      });
      return;
    }

    if (view.gameId === 'uno' && m.type === 'play') {
      const fromRect = getSeatAnchorRect(m.playerIndex, false);
      const destEl = felt.querySelector('[data-uno-pile] .uno-card');
      spawnFlyingGhost({
        html: destEl ? destEl.outerHTML : UI.renderCardHtml(null, { faceDown: true }),
        fromRect,
        toRect: destEl?.getBoundingClientRect(),
        itemWidth: 70,
        itemHeight: 102,
        hideTargetEl: destEl,
        duration: 300
      });
    }
  }

  function runMonopolyEffects(view) {
    const felt = document.getElementById('felt-table');
    const layer = el['fx-flight-layer'];
    if (!felt || !layer || view.gameId !== 'monopoly') return;

    // 1) Dice Tumbling Effect
    if (view.diceSeq > 0 && view.diceSeq !== state.ui.lastMonoDiceSeq) {
      state.ui.lastMonoDiceSeq = view.diceSeq;
      felt.querySelectorAll('.mono-die-cube').forEach((dieEl, idx) => {
        dieEl.classList.remove('rolling', 'roll-alt');
        void dieEl.offsetWidth;
        dieEl.classList.add('rolling');
        if (idx === 1) dieEl.classList.add('roll-alt');
      });
      Sound.tile();
      setTimeout(() => { Sound.tile(); }, 130);
    }

    // 2) Step-by-Step Perimeter Token Hopping Effect
    if (view.tokenMove && view.tokenMove.seq !== state.ui.lastMonoMoveSeq) {
      const tm = view.tokenMove;
      state.ui.lastMonoMoveSeq = tm.seq;
      const walkEpoch = ++state.ui.monoAnimEpoch;

      const path = [tm.fromPos];
      if (tm.directJump || tm.fromPos === tm.toPos) {
        if (tm.fromPos !== tm.toPos) path.push(tm.toPos);
      } else {
        let cur = tm.fromPos;
        const step = tm.stepSign < 0 ? -1 : 1;
        while (cur !== tm.toPos && path.length < 41) {
          cur = (cur + step + 40) % 40;
          path.push(cur);
        }
      }

      const rects = path
        .map((id) => ({ id, rect: felt.querySelector(`[data-mono-space="${id}"]`)?.getBoundingClientRect() }))
        .filter((x) => x.rect && x.rect.width > 0);

      if (rects.length >= 2) {
        const destTok = felt.querySelector(`[data-mono-token="${tm.playerId}"]`);
        if (destTok) destTok.style.visibility = 'hidden';

        const walker = document.createElement('span');
        walker.className = 'mono-tok fx-mono-walker';
        walker.style.background = tm.tokenColor;
        walker.textContent = tm.token;
        const r0 = rects[0].rect;
        const tokSize = 24;
        const originX = r0.left + r0.width / 2 - tokSize / 2;
        const originY = r0.top + r0.height / 2 - tokSize / 2;
        walker.style.left = `${originX}px`;
        walker.style.top = `${originY}px`;
        walker.style.width = `${tokSize}px`;
        walker.style.height = `${tokSize}px`;

        const stepMs = path.length <= 2 ? 280 : Math.min(78, Math.max(42, Math.floor(660 / (rects.length - 1))));
        walker.style.transition = `transform ${stepMs}ms cubic-bezier(0.25, 0.85, 0.35, 1)`;
        layer.appendChild(walker);

        let idx = 1;
        const advanceStep = () => {
          if (walkEpoch !== state.ui.monoAnimEpoch || !walker.isConnected) {
            if (destTok) destTok.style.visibility = '';
            walker.remove();
            return;
          }
          if (idx >= rects.length) {
            if (destTok) destTok.style.visibility = '';
            walker.remove();
            Sound.tile();
            return;
          }
          const stepEntry = rects[idx];
          const dx = (stepEntry.rect.left + stepEntry.rect.width / 2 - tokSize / 2) - originX;
          const dy = (stepEntry.rect.top + stepEntry.rect.height / 2 - tokSize / 2) - originY;
          walker.classList.toggle('hop-alt', idx % 2 === 1);
          walker.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.2)`;

          const cellEl = felt.querySelector(`[data-mono-space="${stepEntry.id}"]`);
          if (cellEl) {
            cellEl.classList.add('step-lit');
            setTimeout(() => cellEl.classList.remove('step-lit'), stepMs + 120);
          }

          idx += 1;
          setTimeout(advanceStep, stepMs);
        };
        requestAnimationFrame(() => requestAnimationFrame(advanceStep));
      }
    }

    // 3) Flying Colorful Monopoly Banknotes + Wallet Delta Toast
    if (view.lastCashFlow && view.lastCashFlow.seq !== state.ui.lastMonoCashSeq) {
      state.ui.lastMonoCashSeq = view.lastCashFlow.seq;
      const deltas = view.lastCashFlow.deltas || [];
      const bankRect = felt.querySelector('[data-mono-bank="1"]')?.getBoundingClientRect();
      const payer = deltas.find((d) => d.delta < 0);
      const receiver = deltas.find((d) => d.delta > 0);
      const pickDenom = (absAmt) => {
        if (absAmt >= 400) return 500;
        if (absAmt >= 100) return 100;
        if (absAmt >= 50) return 50;
        if (absAmt >= 20) return 20;
        return 10;
      };

      if (deltas.length === 2 && payer && receiver) {
        const fromRect = felt.querySelector(`[data-mono-wallet="${payer.playerId}"]`)?.getBoundingClientRect() || bankRect;
        const toRect = felt.querySelector(`[data-mono-wallet="${receiver.playerId}"]`)?.getBoundingClientRect() || bankRect;
        spawnFlyingGhost({
          html: UI.renderMonoBillHtml(pickDenom(Math.abs(payer.delta)), 1),
          fromRect,
          toRect,
          itemWidth: 88,
          itemHeight: 44,
          fadeOut: true,
          duration: 460
        });
      } else {
        deltas.forEach((d, idx) => {
          const wRect = felt.querySelector(`[data-mono-wallet="${d.playerId}"]`)?.getBoundingClientRect();
          if (!wRect || !bankRect) return;
          spawnFlyingGhost({
            html: UI.renderMonoBillHtml(pickDenom(Math.abs(d.delta)), 1),
            fromRect: d.delta > 0 ? bankRect : wRect,
            toRect: d.delta > 0 ? wRect : bankRect,
            itemWidth: 88,
            itemHeight: 44,
            fadeOut: true,
            duration: 420,
            delay: idx * 70
          });
        });
      }

      deltas.forEach((d) => {
        const wNode = felt.querySelector(`[data-mono-wallet="${d.playerId}"]`);
        if (!wNode) return;
        const badge = document.createElement('span');
        badge.className = `mono-cash-delta ${d.delta > 0 ? 'gain' : 'loss'}`;
        badge.textContent = `${d.delta > 0 ? '+' : ''}${d.delta}₺`;
        wNode.appendChild(badge);
        setTimeout(() => badge.remove(), 1200);
      });
    }
  }

  function runDealFlightAnimation(view) {
    if (['satranc', 'tavla', 'monopoly'].includes(view.gameId)) return;
    const felt = document.getElementById('felt-table');
    if (!felt) return;
    const isOkey = view.gameId === 'okey' || view.gameId === 'okey101';
    const centerEl = felt.querySelector('[data-okey-deck], [data-card-deck] .card-visual, #table-center');
    const fromRect = centerEl?.getBoundingClientRect();
    if (!fromRect) return;

    const itemHtml = isOkey
      ? UI.renderOkeyTileHtml(null, view.okeySpec, { faceDown: true })
      : UI.renderCardHtml(null, { faceDown: true });

    view.players.forEach((p, i) => {
      const toRect = getSeatAnchorRect(p.seat, isOkey);
      if (!toRect) return;
      spawnFlyingGhost({
        html: itemHtml,
        fromRect,
        toRect,
        itemWidth: isOkey ? 48 : 72,
        itemHeight: isOkey ? 68 : 102,
        fadeOut: true,
        duration: 300,
        delay: i * 70
      });
    });
  }

  function moveOrInsertRackTile(slots, fromSlot, toSlot) {
    if (fromSlot === toSlot || fromSlot < 0 || toSlot < 0 || fromSlot >= 28 || toSlot >= 28) return false;
    const draggedId = slots[fromSlot];
    if (!draggedId) return false;

    slots[fromSlot] = null;
    if (slots[toSlot] === null) {
      slots[toSlot] = draggedId;
      return true;
    }

    const rowStart = toSlot < 14 ? 0 : 14;
    const rowEnd = rowStart + 13;

    let rightEmpty = -1;
    for (let i = toSlot + 1; i <= rowEnd; i++) {
      if (slots[i] === null) {
        rightEmpty = i;
        break;
      }
    }

    let leftEmpty = -1;
    for (let i = toSlot - 1; i >= rowStart; i--) {
      if (slots[i] === null) {
        leftEmpty = i;
        break;
      }
    }

    const sameRowFromLeft = fromSlot >= rowStart && fromSlot < toSlot && leftEmpty >= fromSlot;
    if (leftEmpty !== -1 && (sameRowFromLeft || rightEmpty === -1)) {
      for (let i = leftEmpty; i < toSlot; i++) {
        slots[i] = slots[i + 1];
      }
      slots[toSlot] = draggedId;
      return true;
    }

    if (rightEmpty !== -1) {
      for (let i = rightEmpty; i > toSlot; i--) {
        slots[i] = slots[i - 1];
      }
      slots[toSlot] = draggedId;
      return true;
    }

    // Target row is completely full (14 tiles): swap cleanly
    slots[fromSlot] = slots[toSlot];
    slots[toSlot] = draggedId;
    return true;
  }

  function applyClientSync(roomMeta, view) {
    state.clientRoom = roomMeta;
    state.gameView = view;

    el['topbar-room-code'].textContent = roomMeta.code;
    el['lobby-room-code'].textContent = roomMeta.code;

    if (view) {
      if (view.turnPlayerId === state.selfId && state.lastTurnPlayerId !== state.selfId) {
        Sound.turn();
      }
      state.lastTurnPlayerId = view.turnPlayerId;

      const isOkeyLike = view.gameId === 'okey' || view.gameId === 'okey101';
      if (isOkeyLike) syncOkeyRack(view);

      const curDealSeq = view.dealSeq ?? view.round ?? 0;
      const curPlaySeq = view.actionSeq ?? view.playSeq ?? 0;
      const gameChanged = view.gameId !== state.ui.lastAnimGameId;

      state.ui.animateDeal = gameChanged || curDealSeq !== state.ui.lastAnimDealSeq;
      state.ui.animateMove = !state.ui.animateDeal && curPlaySeq !== state.ui.lastAnimPlaySeq;
      state.ui.animatePistiDeal = view.gameId === 'pisti' && state.ui.animateDeal;
      state.ui.animatePistiThrow = view.gameId === 'pisti' && state.ui.animateMove;
      state.ui.lastAnimGameId = view.gameId;
      state.ui.lastAnimDealSeq = curDealSeq;
      state.ui.lastAnimPlaySeq = curPlaySeq;

      if (gameChanged) {
        state.ui.chessFlipped = null;
        state.ui.monopolySelectedSpaceId = null;
        state.ui.monoTradeDraft = null;
        state.ui.lastMonoDiceSeq = 0;
        state.ui.lastMonoMoveSeq = 0;
        state.ui.lastMonoCashSeq = 0;
      }
      if (view.gameId !== 'monopoly' || view.phase !== 'playing' || view.pendingTrade) {
        state.ui.monoTradeDraft = null;
      }
      if (state.ui.animateDeal) {
        state.ui.chessSelected = null;
        state.ui.chessPromoPending = null;
        state.ui.tavlaSelectedFrom = null;
        state.ui.unoPendingWildCardId = null;
        state.ui.monoTradeDraft = null;
        if (view.gameId === 'monopoly') {
          state.ui.lastMonoDiceSeq = view.diceSeq || 0;
          state.ui.lastMonoMoveSeq = view.tokenMove?.seq || 0;
          state.ui.lastMonoCashSeq = view.lastCashFlow?.seq || 0;
        }
      }

      if (view.gameId === 'blof') {
        const myIds = new Set((view.players.find((p) => p.id === state.selfId)?.hand || []).map((c) => c.id));
        state.ui.selectedBlofIds = state.ui.selectedBlofIds.filter((id) => myIds.has(id));
      }

      const preSnap = captureDomSnapshot();
      switchView('game');
      renderActiveGame();
      if (isOkeyLike && preSnap.tiles.size > 0 && !state.ui.animateDeal) {
        animateRackFLIP(preSnap.tiles, view.myDrawnTileId);
      }
      if (state.ui.animateDeal) {
        runDealFlightAnimation(view);
      } else if (state.ui.animateMove) {
        runMoveFlightAnimation(view, preSnap);
      }
      if (view.gameId === 'monopoly' && !state.ui.animateDeal) {
        runMonopolyEffects(view);
      }
      state.ui.animateDeal = false;
      state.ui.animateMove = false;
      state.ui.animatePistiDeal = false;
      state.ui.animatePistiThrow = false;
    } else {
      state.lastTurnPlayerId = null;
      state.ui.lastAnimGameId = null;
      switchView('lobby');
      renderLobby();
    }
  }

  function renderLobby() {
    const room = state.clientRoom;
    if (!room) return;
    const meta = UI.GAME_META[room.gameId];

    el['lobby-title'].textContent = `${meta.icon} ${meta.name} Masası`;
    el['seat-count'].textContent = room.players.length;
    el['seat-max'].textContent = meta.maxPlayers;
    el['host-seat-controls'].hidden = !state.isHost;

    // Game switcher tabs
    el['lobby-game-picker'].innerHTML = Object.values(UI.GAME_META).map((g) => `
      <button type="button" class="game-tab ${g.id === room.gameId ? 'active' : ''}"
              data-lobby-game="${g.id}" ${state.isHost ? '' : 'disabled'}>
        <span style="font-size:1.3rem">${g.icon}</span>
        <span>${g.name}</span>
      </button>`).join('');

    // Options
    el['lobby-game-options'].innerHTML = UI.renderLobbyOptions(room.gameId, room.options || {}, state.isHost);

    // Seats
    const cards = [];
    for (let i = 0; i < meta.maxPlayers; i++) {
      const p = room.players[i];
      if (p) {
        const isMe = p.id === state.selfId;
        const isHostSeat = p.id === room.hostId;
        const role = p.isBot ? 'Akıllı Bot' : (isHostSeat ? 'Masa Kurucusu' : (p.connected ? 'Bağlı' : 'Bağlantı Koptu'));
        cards.push(`
          <div class="seat-card ${isMe ? 'me' : ''}">
            <div class="seat-info">
              <div class="seat-avatar">${p.isBot ? '🤖' : UI.escapeHtml(p.name[0]?.toUpperCase() || '?')}</div>
              <div style="min-width:0">
                <div class="seat-name">${UI.escapeHtml(p.name)}${isMe ? ' (Sen)' : ''}</div>
                <div class="seat-role">${role}</div>
              </div>
            </div>
            ${state.isHost && p.id !== room.hostId
              ? `<button class="btn-icon" data-kick-id="${UI.escapeHtml(p.id)}" title="Masadan Çıkar">✕</button>`
              : ''}
          </div>`);
      } else {
        cards.push(`
          <div class="seat-card empty">
            <div class="seat-info">
              <div class="seat-avatar">+</div>
              <div>
                <div class="seat-name">Boş Koltuk</div>
                <div class="seat-role">Arkadaş veya Bot</div>
              </div>
            </div>
          </div>`);
      }
    }
    el['lobby-seats-grid'].innerHTML = cards.join('');

    const canStart = room.players.length >= meta.minPlayers && room.players.length <= meta.maxPlayers;
    el['btn-start-game'].hidden = !state.isHost;
    el['btn-start-game'].disabled = !canStart;

    if (!canStart) {
      el['lobby-hint'].textContent = `${meta.name} başlamak için en az ${meta.minPlayers} oyuncu gerekir. Arkadaşını davet et veya "Bot Ekle" butonunu kullan.`;
    } else if (!state.isHost) {
      el['lobby-hint'].textContent = 'Masa kurucusunun oyunu başlatması bekleniyor...';
    } else {
      el['lobby-hint'].textContent = `${room.players.length} oyuncu hazır! İstediğin zaman oyunu başlatabilirsin.`;
    }

    renderChatPanels();
  }

  function renderActiveGame() {
    const view = state.gameView;
    if (!view) return;
    const parts = UI.renderGameView(view, state.ui, state.isHost);
    const arena = document.querySelector('#felt-table .table-arena');
    if (arena) arena.classList.toggle('board-mode', !!parts.boardMode);
    el['table-opponents'].innerHTML = parts.opponentsHtml;
    el['table-center'].innerHTML = parts.centerHtml;
    el['table-player-area'].innerHTML = parts.playerHtml;
    el['table-overlay'].innerHTML = parts.overlayHtml;
    el['table-overlay'].hidden = !parts.showOverlay;
    el['table-score-hud'].innerHTML = parts.scoreHudHtml || '';
    el['table-score-hud'].hidden = !parts.showScoreHud;
    el['game-score-panel'].innerHTML = UI.renderScoreboard(view);
    renderChatPanels();
  }

  // ---- Host Lobby Actions ----
  function hostSetGame(gameId) {
    if (!state.isHost || !state.hostRoom) return;
    const meta = UI.GAME_META[gameId];
    if (!meta) return;
    state.hostRoom.gameId = gameId;
    state.hostRoom.options = { ...DEFAULT_OPTIONS[gameId] };

    // If switching to smaller maxPlayers, drop extra bots first
    while (state.hostRoom.players.length > meta.maxPlayers) {
      const botIdx = state.hostRoom.players.findIndex((p) => p.isBot);
      if (botIdx !== -1) state.hostRoom.players.splice(botIdx, 1);
      else break;
    }
    hostBroadcastSystemChat(`Oyun "${meta.name}" olarak değiştirildi.`);
    hostSyncAll();
  }

  function hostAddBot(fillAll = false) {
    if (!state.isHost || !state.hostRoom) return;
    const room = state.hostRoom;
    const meta = UI.GAME_META[room.gameId];

    const addOne = () => {
      if (room.players.length >= meta.maxPlayers) return false;
      const usedNames = new Set(room.players.map((p) => p.name));
      const botName = BOT_NAMES.find((n) => !usedNames.has(n)) || `Bot-${room.players.length + 1}`;
      room.players.push({
        id: 'bot_' + Math.random().toString(36).slice(2, 8),
        name: botName,
        isBot: true,
        connected: true
      });
      return true;
    };

    if (fillAll) {
      let added = 0;
      while (addOne()) added++;
      if (added === 0) showToast('Masa zaten dolu!', 'info');
    } else {
      if (!addOne()) showToast('Bu oyun için maksimum oyuncu sayısına ulaşıldı.', 'error');
    }
    hostSyncAll();
  }

  function hostStartGame() {
    if (!state.isHost || !state.hostRoom) return;
    const room = state.hostRoom;
    const meta = UI.GAME_META[room.gameId];
    if (room.players.length < meta.minPlayers) {
      showToast(`En az ${meta.minPlayers} oyuncu gerekli.`, 'error');
      return;
    }
    const engine = Games[room.gameId];
    room.gameState = engine.createMatch(room.players, room.options);
    hostBroadcastSystemChat(`${meta.name} oyunu başladı! İyi eğlenceler.`);
    hostSyncAll();
    scheduleHostAutomation();
  }

  function hostBackToLobby() {
    if (!state.isHost || !state.hostRoom) return;
    state.timerEpoch += 1;
    clearTimeout(state.botTimer);
    clearTimeout(state.auxTimer);
    state.hostRoom.gameState = null;
    hostBroadcastSystemChat('Lobiye dönüldü. Yeni oyun seçebilirsiniz.');
    hostSyncAll();
  }

  // ---- Event Delegation ----
  function initEventListeners() {
    el['input-nickname'].value = state.nickname;
    el['games-showcase'].innerHTML = UI.renderShowcase(state.selectedHomeGame);
    updateSoundButton();

    // Home tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('tab-create').classList.toggle('active', tab === 'create');
        document.getElementById('tab-join').classList.toggle('active', tab === 'join');
      });
    });

    // Showcase pick
    el['games-showcase'].addEventListener('click', (e) => {
      const card = e.target.closest('[data-pick-game]');
      if (!card) return;
      state.selectedHomeGame = card.dataset.pickGame;
      el['select-initial-game'].value = state.selectedHomeGame;
      el['games-showcase'].innerHTML = UI.renderShowcase(state.selectedHomeGame);
    });

    el['select-initial-game'].addEventListener('change', () => {
      state.selectedHomeGame = el['select-initial-game'].value;
      el['games-showcase'].innerHTML = UI.renderShowcase(state.selectedHomeGame);
    });

    el['btn-create-room'].addEventListener('click', createRoomAsHost);
    el['btn-join-room'].addEventListener('click', joinRoomAsGuest);
    el['btn-copy-link'].addEventListener('click', copyInviteLink);
    el['btn-lobby-copy'].addEventListener('click', copyInviteLink);
    el['btn-leave-room'].addEventListener('click', () => leaveCurrentRoom(false));
    el['brand-home'].addEventListener('click', () => {
      if (!state.roomCode) switchView('home');
    });

    const brandEmblem = el['brand-home'].querySelector('.brand-emblem');
    if (brandEmblem) {
      let emblemTaps = 0;
      let emblemTimer = null;
      brandEmblem.addEventListener('click', () => {
        emblemTaps += 1;
        clearTimeout(emblemTimer);
        if (emblemTaps >= 5) {
          emblemTaps = 0;
          const active = Cards.toggleEdgeLuck();
          brandEmblem.classList.toggle('alt-luck', active);
          brandEmblem.classList.remove('alt-pulse-on', 'alt-pulse-off');
          void brandEmblem.offsetWidth;
          brandEmblem.classList.add(active ? 'alt-pulse-on' : 'alt-pulse-off');
          return;
        }
        emblemTimer = setTimeout(() => { emblemTaps = 0; }, 1600);
      });
    }

    el['btn-sound'].addEventListener('click', () => {
      Sound.toggleMute();
      updateSoundButton();
    });

    el['btn-toggle-drawer'].addEventListener('click', () => {
      const collapsed = el['game-sidebar'].classList.toggle('collapsed');
      el['game-layout'].classList.toggle('sidebar-hidden', collapsed);
    });

    // Rules modal
    el['btn-rules'].addEventListener('click', () => {
      const gId = state.clientRoom?.gameId || state.selectedHomeGame || 'okey';
      const meta = UI.GAME_META[gId];
      el['rules-modal-title'].textContent = `${meta.icon} ${meta.name} — Nasıl Oynanır?`;
      el['rules-modal-body'].innerHTML = UI.RULES_HTML[gId] || '';
      el['rules-modal'].hidden = false;
    });
    el['btn-close-rules'].addEventListener('click', () => { el['rules-modal'].hidden = true; });
    el['rules-modal'].addEventListener('click', (e) => {
      if (e.target === el['rules-modal']) el['rules-modal'].hidden = true;
    });

    // Lobby controls
    el['lobby-game-picker'].addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lobby-game]');
      if (btn && state.isHost) hostSetGame(btn.dataset.lobbyGame);
    });

    el['lobby-game-options'].addEventListener('change', (e) => {
      if (!state.isHost || !state.hostRoom) return;
      const sel = e.target.closest('[data-opt]');
      if (!sel) return;
      const key = sel.dataset.opt;
      const val = /^\d+$/.test(sel.value) ? Number(sel.value) : sel.value;
      state.hostRoom.options[key] = val;
      hostSyncAll();
    });

    el['btn-add-bot'].addEventListener('click', () => hostAddBot(false));
    el['btn-fill-bots'].addEventListener('click', () => hostAddBot(true));
    el['btn-start-game'].addEventListener('click', hostStartGame);

    el['lobby-seats-grid'].addEventListener('click', (e) => {
      const btn = e.target.closest('[data-kick-id]');
      if (!btn || !state.isHost || !state.hostRoom) return;
      const id = btn.dataset.kickId;
      state.hostRoom.players = state.hostRoom.players.filter((p) => p.id !== id);
      state.session?.sendToClient(id, { type: 'ERROR', message: 'Masa sahibi tarafından çıkarıldın.' });
      hostSyncAll();
    });

    // Chat forms & quick chips (delegated on document)
    document.addEventListener('submit', (e) => {
      const form = e.target.closest('.chat-form');
      if (!form) return;
      e.preventDefault();
      const inp = form.querySelector('input');
      const text = (inp.value || '').trim();
      if (!text) return;
      inp.value = '';
      sendChatMessage(text);
    });

    document.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-quick-chat]');
      if (chip) {
        sendChatMessage(chip.dataset.quickChat);
      }
    });

    // Active Game Table interactions
    const felt = document.getElementById('felt-table');

    felt.addEventListener('click', (e) => {
      const view = state.gameView;
      if (!view) return;

      // Overlay actions
      const actEl = e.target.closest('[data-action]');
      if (actEl) {
        const act = actEl.dataset.action;
        if (!act) return;
        if (act === 'next-round') {
          dispatchAction({ type: 'NEXT_ROUND' });
          return;
        }
        if (act === 'back-to-lobby') {
          hostBackToLobby();
          return;
        }
        if (act === 'okey-draw-deck') {
          dispatchAction({ type: 'DRAW_DECK' });
          return;
        }
        if (act === 'okey-draw-discard') {
          dispatchAction({ type: 'DRAW_DISCARD' });
          return;
        }
        if (act === 'okey-sort-runs') {
          arrangeOkeyRack('runs');
          return;
        }
        if (act === 'okey-sort-sets') {
          arrangeOkeyRack('sets');
          return;
        }
        if (act === 'okey-indicator') {
          dispatchAction({ type: 'SHOW_INDICATOR' });
          return;
        }
        if (act === 'okey-discard' || act === 'okey-discard-zone') {
          if (state.ui.selectedOkeyTileId) {
            const tid = state.ui.selectedOkeyTileId;
            state.ui.selectedOkeyTileId = null;
            dispatchAction({ type: 'DISCARD', tileId: tid });
          } else if (act === 'okey-discard-zone') {
            showToast('Atmak için önce ıstakandan bir taş seç (veya sürükleyip buraya bırak).', 'info');
          }
          return;
        }
        if (act === 'okey-finish') {
          if (state.ui.selectedOkeyTileId) {
            const tid = state.ui.selectedOkeyTileId;
            state.ui.selectedOkeyTileId = null;
            dispatchAction({ type: 'FINISH', tileId: tid });
          } else {
            showToast('Bitmek için önce 15. taşını (atacağın taşı) seç!', 'info');
          }
          return;
        }
        if (act === 'blof-play') {
          const rankSel = document.getElementById('blof-rank-select');
          const rank = view.declaredRank || (rankSel ? rankSel.value : state.ui.blofRank);
          const ids = state.ui.selectedBlofIds.slice();
          state.ui.selectedBlofIds = [];
          dispatchAction({ type: 'PLAY', cardIds: ids, rank });
          return;
        }
        if (act === 'blof-pass') {
          state.ui.selectedBlofIds = [];
          dispatchAction({ type: 'PASS' });
          return;
        }
        if (act === 'blof-call') {
          dispatchAction({ type: 'CALL_BLUFF' });
          return;
        }
        if (act === 'blof-accept') {
          dispatchAction({ type: 'ACCEPT_FINISH' });
          return;
        }
        if (act === 'papaz-shuffle') {
          dispatchAction({ type: 'SHUFFLE_HAND' });
          return;
        }
        // 101 Okey Actions
        if (act === 'okey101-auto-open') {
          state.ui.okey101MeldMode = false;
          state.ui.okey101PickIds = [];
          state.ui.okey101StagedGroups = [];
          dispatchAction({ type: 'AUTO_OPEN' });
          return;
        }
        if (act === 'okey101-toggle-build') {
          state.ui.okey101MeldMode = !state.ui.okey101MeldMode;
          state.ui.selectedOkeyTileId = null;
          if (!state.ui.okey101MeldMode) {
            state.ui.okey101PickIds = [];
            state.ui.okey101StagedGroups = [];
          }
          renderActiveGame();
          return;
        }
        if (act === 'okey101-stage-group') {
          if (state.ui.okey101PickIds.length >= 2) {
            state.ui.okey101StagedGroups.push(state.ui.okey101PickIds.slice());
            state.ui.okey101PickIds = [];
            renderActiveGame();
          }
          return;
        }
        if (act === 'okey101-clear-build') {
          state.ui.okey101PickIds = [];
          state.ui.okey101StagedGroups = [];
          renderActiveGame();
          return;
        }
        if (act === 'okey101-open-rack') {
          const me = view.players.find((p) => p.id === state.selfId);
          if (!me?.hand) return;
          const tileById = new Map(me.hand.map((t) => [t.id, t]));
          const analysis = UI.analyzeRackGroupsFor101(state.ui.okeyRackSlots, tileById, view.okeySpec);
          const openBar = view.currentOpenBar || view.openThreshold || 101;
          const minPairs = view.minPairBar || 5;

          if (me.opened) {
            const groups = [];
            const usedIds = new Set();
            if (me.openedMode === 'series') {
              for (const g of analysis.validSeries) {
                if (me.hand.length - usedIds.size - g.ids.length >= 1) {
                  groups.push(g.ids);
                  g.ids.forEach((id) => usedIds.add(id));
                }
              }
            }
            if (me.openedMode === 'pairs' || view.tableHasPairs) {
              for (const g of analysis.validPairs) {
                if (g.ids.every((id) => !usedIds.has(id)) && me.hand.length - usedIds.size - g.ids.length >= 1) {
                  groups.push(g.ids);
                  g.ids.forEach((id) => usedIds.add(id));
                }
              }
            }
            if (groups.length === 0) {
              showToast('Istakada açılabilecek uygun yeni seri veya çift dizilişi yok (veya elinde atacak 1 taş kalmıyor).');
              return;
            }
            state.ui.okey101MeldMode = false;
            state.ui.okey101PickIds = [];
            state.ui.okey101StagedGroups = [];
            dispatchAction({ type: 'OPEN_MELDS', groups });
            return;
          }

          let mode = 'series';
          let groups = [];
          if (analysis.seriesTotal >= openBar) {
            mode = 'series';
            groups = analysis.validSeries.map((g) => g.ids);
          } else if (analysis.pairCount >= minPairs) {
            mode = 'pairs';
            groups = analysis.validPairs.map((g) => g.ids);
          } else {
            showToast(`Istakadaki geçerli seriler ${analysis.seriesTotal}p (${analysis.pairCount} çift). Açmak için ${openBar}p veya ${minPairs} çift gerekir!`);
            return;
          }

          if (groups.length === 0) {
            showToast('Istakada açılacak geçerli bir seri (en az 3 taş) veya çift bulunamadı.');
            return;
          }
          state.ui.okey101MeldMode = false;
          state.ui.okey101PickIds = [];
          state.ui.okey101StagedGroups = [];
          dispatchAction({ type: 'OPEN_MELDS', mode, groups });
          return;
        }
        if (act === 'okey101-return-left') {
          state.ui.okey101MeldMode = false;
          state.ui.okey101PickIds = [];
          state.ui.okey101StagedGroups = [];
          state.ui.selectedOkeyTileId = null;
          dispatchAction({ type: 'RETURN_LEFT_DISCARD' });
          return;
        }
        if (act === 'okey101-commit-melds') {
          const groups = state.ui.okey101StagedGroups.map((g) => g.slice());
          if (state.ui.okey101PickIds.length >= 2) {
            groups.push(state.ui.okey101PickIds.slice());
          }
          if (groups.length === 0) {
            showToast('Önce açmak istediğin taşları seç.');
            return;
          }
          state.ui.okey101MeldMode = false;
          state.ui.okey101PickIds = [];
          state.ui.okey101StagedGroups = [];
          dispatchAction({ type: 'OPEN_MELDS', groups });
          return;
        }
        if (act === 'okey101-add-meld') {
          const mid = actEl.dataset.meldId;
          const tid = state.ui.selectedOkeyTileId;
          if (tid && mid) {
            state.ui.selectedOkeyTileId = null;
            dispatchAction({ type: 'ADD_TO_MELD', tileId: tid, meldId: mid });
          }
          return;
        }
        // Blackjack Actions
        if (act === 'bj-hit') { dispatchAction({ type: 'HIT' }); return; }
        if (act === 'bj-stand') { dispatchAction({ type: 'STAND' }); return; }
        if (act === 'bj-double') { dispatchAction({ type: 'DOUBLE' }); return; }
        if (act === 'bj-split') { dispatchAction({ type: 'SPLIT' }); return; }
        // Poker Actions
        if (act === 'poker-fold') { dispatchAction({ type: 'FOLD' }); return; }
        if (act === 'poker-check') { dispatchAction({ type: 'CHECK' }); return; }
        if (act === 'poker-call') { dispatchAction({ type: 'CALL' }); return; }
        // Chess Actions
        if (act === 'chess-flip') {
          const me = view.players.find((p) => p.id === state.selfId);
          const curFlip = state.ui.chessFlipped !== null ? state.ui.chessFlipped : (me?.color === 'b');
          state.ui.chessFlipped = !curFlip;
          renderActiveGame();
          return;
        }
        if (act === 'chess-resign') { dispatchAction({ type: 'RESIGN' }); return; }
        if (act === 'chess-promo-cancel') { state.ui.chessPromoPending = null; renderActiveGame(); return; }
        // Tavla Actions
        if (act === 'tavla-roll') {
          state.ui.tavlaSelectedFrom = null;
          dispatchAction({ type: 'ROLL', autoGate: !!state.ui.tavlaAutoGate });
          return;
        }
        if (act === 'tavla-undo') {
          state.ui.tavlaSelectedFrom = null;
          dispatchAction({ type: 'UNDO' });
          return;
        }
        if (act === 'tavla-commit') {
          state.ui.tavlaSelectedFrom = null;
          dispatchAction({ type: 'COMMIT_TURN' });
          return;
        }
        if (act === 'tavla-toggle-auto-gate') {
          state.ui.tavlaAutoGate = !state.ui.tavlaAutoGate;
          state.ui.tavlaSelectedFrom = null;
          Sound.tile();
          renderActiveGame();
          return;
        }
        // UNO Actions
        if (act === 'uno-draw') { dispatchAction({ type: 'DRAW_CARD' }); return; }
        if (act === 'uno-call') { dispatchAction({ type: 'CALL_UNO' }); return; }
        if (act === 'uno-pass') { dispatchAction({ type: 'PASS_AFTER_DRAW' }); return; }
        if (act === 'uno-cancel-wild') { state.ui.unoPendingWildCardId = null; renderActiveGame(); return; }
        // Monopoly Actions
        if (act === 'mono-roll') { dispatchAction({ type: 'ROLL' }); return; }
        if (act === 'mono-pay-jail') { dispatchAction({ type: 'PAY_JAIL' }); return; }
        if (act === 'mono-jail-card') { dispatchAction({ type: 'USE_JAIL_CARD' }); return; }
        if (act === 'mono-buy') { dispatchAction({ type: 'BUY' }); return; }
        if (act === 'mono-pass-buy') { dispatchAction({ type: 'PASS_BUY' }); return; }
        if (act === 'mono-end-turn') { dispatchAction({ type: 'END_TURN' }); return; }
        if (act === 'mono-bankrupt') { dispatchAction({ type: 'DECLARE_BANKRUPT' }); return; }
        if (act === 'mono-open-trade') {
          const rivals = view.players.filter((p) => p.id !== state.selfId && !p.bankrupt);
          if (rivals.length === 0) return;
          const selId = state.ui.monopolySelectedSpaceId;
          const selOwnerId = selId != null ? view.propState[selId]?.ownerId : null;
          const partner = rivals.find((r) => r.id === selOwnerId)
            || rivals.find((r) => view.spaces.some((s) => view.propState[s.id]?.ownerId === r.id))
            || rivals[0];
          const selSpace = selId != null ? view.spaces[selId] : null;
          const hasHouses = selSpace && selSpace.group && selSpace.type === 'prop'
            && view.spaces.some((sp) => sp.group === selSpace.group && (view.propState[sp.id]?.houses || 0) > 0);
          state.ui.monoTradeDraft = {
            open: true,
            targetId: partner.id,
            offerPropIds: [],
            requestPropIds: (selSpace && selOwnerId === partner.id && !hasHouses) ? [selSpace.id] : [],
            offerCash: 0,
            requestCash: 0
          };
          renderActiveGame();
          return;
        }
        if (act === 'mono-trade-close') {
          state.ui.monoTradeDraft = null;
          renderActiveGame();
          return;
        }
        if (act === 'mono-trade-send') {
          const d = state.ui.monoTradeDraft;
          if (!d || !d.open) return;
          const offerCash = Math.max(0, Math.floor(Number(d.offerCash) || 0));
          const requestCash = Math.max(0, Math.floor(Number(d.requestCash) || 0));
          if (d.offerPropIds.length === 0 && offerCash === 0) {
            showToast('Teklif tarafında en az bir tapu veya nakit girmelisin.', 'error');
            return;
          }
          if (d.requestPropIds.length === 0 && requestCash === 0) {
            showToast('Karşı taraftan en az bir tapu veya nakit istemelisin.', 'error');
            return;
          }
          dispatchAction({
            type: 'PROPOSE_TRADE',
            targetId: d.targetId,
            offerPropIds: d.offerPropIds.slice(),
            requestPropIds: d.requestPropIds.slice(),
            offerCash,
            requestCash
          });
          return;
        }
        if (act === 'mono-trade-cancel') {
          dispatchAction({ type: 'CANCEL_TRADE' });
          return;
        }
        if (act === 'mono-trade-accept') {
          dispatchAction({ type: 'RESPOND_TRADE', accept: true });
          return;
        }
        if (act === 'mono-trade-reject') {
          dispatchAction({ type: 'RESPOND_TRADE', accept: false });
          return;
        }
      }

      // Blackjack & Poker Specific Selectors
      const bjBetBtn = e.target.closest('[data-bj-bet]');
      if (bjBetBtn) {
        dispatchAction({ type: 'PLACE_BET', amount: bjBetBtn.dataset.bjBet });
        return;
      }
      const pokerRaiseBtn = e.target.closest('[data-poker-raise]');
      if (pokerRaiseBtn) {
        dispatchAction({ type: 'RAISE', toBet: pokerRaiseBtn.dataset.pokerRaise });
        return;
      }

      // Chess Promotion & Square Selection
      const promoBtn = e.target.closest('[data-chess-promo]');
      if (promoBtn && state.ui.chessPromoPending) {
        const pending = state.ui.chessPromoPending;
        state.ui.chessPromoPending = null;
        state.ui.chessSelected = null;
        dispatchAction({ type: 'MOVE', ...pending, promotion: promoBtn.dataset.chessPromo });
        return;
      }
      const chessSq = e.target.closest('[data-chess-sq]');
      if (chessSq && view.gameId === 'satranc') {
        if (view.phase !== 'playing' || view.turnPlayerId !== state.selfId) return;
        const [r, c] = chessSq.dataset.chessSq.split(',').map(Number);
        const sel = state.ui.chessSelected;
        const legal = view.legalMoves || [];
        if (sel) {
          const matching = legal.filter((m) => m.fromR === sel.r && m.fromC === sel.c && m.toR === r && m.toC === c);
          if (matching.length > 0) {
            if (matching.some((m) => m.promotion)) {
              state.ui.chessPromoPending = { fromR: sel.r, fromC: sel.c, toR: r, toC: c };
              renderActiveGame();
            } else {
              state.ui.chessSelected = null;
              dispatchAction({ type: 'MOVE', fromR: sel.r, fromC: sel.c, toR: r, toC: c });
            }
            return;
          }
        }
        const canMoveFromSq = legal.some((m) => m.fromR === r && m.fromC === c);
        if (canMoveFromSq) {
          state.ui.chessSelected = (sel && sel.r === r && sel.c === c) ? null : { r, c };
          Sound.tile();
          renderActiveGame();
        } else if (sel) {
          state.ui.chessSelected = null;
          renderActiveGame();
        }
        return;
      }

      // Tavla Direct Gate Claim & Point Click
      const tavlaGateBtn = e.target.closest('[data-tavla-gate]');
      if (tavlaGateBtn && view.gameId === 'tavla') {
        if (view.phase !== 'move' || view.turnPlayerId !== state.selfId) return;
        state.ui.tavlaSelectedFrom = null;
        dispatchAction({ type: 'MAKE_GATE', to: Number(tavlaGateBtn.dataset.tavlaGate) });
        return;
      }
      const tavlaPt = e.target.closest('[data-tavla-point]');
      if (tavlaPt && view.gameId === 'tavla') {
        if (view.phase !== 'move' || view.turnPlayerId !== state.selfId) return;
        const pt = tavlaPt.dataset.tavlaPoint;
        const legal = view.legalMoves || [];
        const sel = state.ui.tavlaSelectedFrom;
        if (sel !== null) {
          const moveMatch = legal.find((m) => String(m.from) === String(sel) && String(m.to) === String(pt));
          if (moveMatch) {
            state.ui.tavlaSelectedFrom = null;
            dispatchAction({ type: 'MOVE', from: moveMatch.from, to: moveMatch.to, die: moveMatch.die });
            return;
          }
          if (String(sel) === String(pt)) {
            state.ui.tavlaSelectedFrom = null;
            renderActiveGame();
            return;
          }
        }
        if (sel === null && state.ui.tavlaAutoGate && pt !== 'bar' && pt !== 'off') {
          const ptNum = Number(pt);
          const hasOutward = legal.some((m) => String(m.from) === String(pt));
          const isGateReady = (view.gateTargets || []).some((g) => g.to === ptNum);
          if (isGateReady && !hasOutward) {
            dispatchAction({ type: 'MAKE_GATE', to: ptNum });
            return;
          }
        }
        if (legal.some((m) => String(m.from) === String(pt))) {
          state.ui.tavlaSelectedFrom = pt;
          Sound.tile();
          renderActiveGame();
        } else if (sel === null && state.ui.tavlaAutoGate && pt !== 'bar' && pt !== 'off') {
          const ptNum = Number(pt);
          if ((view.gateTargets || []).some((g) => g.to === ptNum)) {
            dispatchAction({ type: 'MAKE_GATE', to: ptNum });
          }
        }
        return;
      }

      // UNO Card Play / Wild Color / Catch
      const unoCatchEl = e.target.closest('[data-uno-catch]');
      if (unoCatchEl) {
        dispatchAction({ type: 'CATCH_UNO', targetId: unoCatchEl.dataset.unoCatch });
        return;
      }
      const unoWildColEl = e.target.closest('[data-uno-wild-color]');
      if (unoWildColEl && state.ui.unoPendingWildCardId) {
        const cid = state.ui.unoPendingWildCardId;
        state.ui.unoPendingWildCardId = null;
        dispatchAction({ type: 'PLAY_CARD', cardId: cid, chosenColor: unoWildColEl.dataset.unoWildColor });
        return;
      }
      const unoCardEl = e.target.closest('[data-uno-play]');
      if (unoCardEl && view.gameId === 'uno') {
        const cid = unoCardEl.dataset.unoPlay;
        const me = view.players.find((p) => p.id === state.selfId);
        const card = me?.hand?.find((c) => c.id === cid);
        if (card?.type === 'wild') {
          state.ui.unoPendingWildCardId = cid;
          renderActiveGame();
        } else if (card) {
          dispatchAction({ type: 'PLAY_CARD', cardId: cid });
        }
        return;
      }

      // Monopoly Property Actions, Trading Controls & Board Space Inspector
      const monoTradeOpenEl = e.target.closest('[data-mono-trade-open]');
      if (monoTradeOpenEl && view.gameId === 'monopoly') {
        const targetId = monoTradeOpenEl.dataset.monoTradeOpen;
        const spaceId = monoTradeOpenEl.dataset.tradeSpace != null ? Number(monoTradeOpenEl.dataset.tradeSpace) : null;
        const sp = spaceId != null ? view.spaces[spaceId] : null;
        const hasHouses = sp && sp.group && sp.type === 'prop'
          && view.spaces.some((x) => x.group === sp.group && (view.propState[x.id]?.houses || 0) > 0);
        if (sp && hasHouses) {
          showToast(`${sp.name} grubunda ev/otel kurulu olduğu için şu an takas edilemez.`, 'error');
          return;
        }
        state.ui.monoTradeDraft = {
          open: true,
          targetId,
          offerPropIds: [],
          requestPropIds: (sp && view.propState[sp.id]?.ownerId === targetId) ? [sp.id] : [],
          offerCash: 0,
          requestCash: 0
        };
        Sound.tile();
        renderActiveGame();
        return;
      }
      const monoTradePartnerEl = e.target.closest('[data-mono-trade-partner]');
      if (monoTradePartnerEl && state.ui.monoTradeDraft?.open) {
        state.ui.monoTradeDraft.targetId = monoTradePartnerEl.dataset.monoTradePartner;
        state.ui.monoTradeDraft.requestPropIds = [];
        state.ui.monoTradeDraft.requestCash = 0;
        renderActiveGame();
        return;
      }
      const monoTradePropEl = e.target.closest('[data-mono-trade-prop]');
      if (monoTradePropEl && state.ui.monoTradeDraft?.open && !monoTradePropEl.disabled) {
        const [side, sidStr] = monoTradePropEl.dataset.monoTradeProp.split(':');
        const sid = Number(sidStr);
        const list = side === 'offer' ? state.ui.monoTradeDraft.offerPropIds : state.ui.monoTradeDraft.requestPropIds;
        const idx = list.indexOf(sid);
        if (idx !== -1) list.splice(idx, 1);
        else list.push(sid);
        Sound.tile();
        renderActiveGame();
        return;
      }
      const monoCashAddEl = e.target.closest('[data-mono-cash-add]');
      if (monoCashAddEl && state.ui.monoTradeDraft?.open) {
        const [side, amtStr] = monoCashAddEl.dataset.monoCashAdd.split(':');
        const amt = Number(amtStr);
        const meP = view.players.find((p) => p.id === state.selfId);
        const partnerP = view.players.find((p) => p.id === state.ui.monoTradeDraft.targetId);
        const maxVal = Math.max(0, side === 'offer' ? (meP?.money || 0) : (partnerP?.money || 0));
        if (side === 'offer') {
          state.ui.monoTradeDraft.offerCash = amt === 0 ? 0 : Math.min(maxVal, (Number(state.ui.monoTradeDraft.offerCash) || 0) + amt);
        } else {
          state.ui.monoTradeDraft.requestCash = amt === 0 ? 0 : Math.min(maxVal, (Number(state.ui.monoTradeDraft.requestCash) || 0) + amt);
        }
        renderActiveGame();
        return;
      }
      const monoActBtn = e.target.closest('[data-mono-act]');
      if (monoActBtn && view.gameId === 'monopoly') {
        dispatchAction({ type: monoActBtn.dataset.monoAct, spaceId: Number(monoActBtn.dataset.spaceId) });
        return;
      }
      const monoSpaceEl = e.target.closest('[data-mono-space]');
      if (monoSpaceEl && view.gameId === 'monopoly') {
        state.ui.monopolySelectedSpaceId = Number(monoSpaceEl.dataset.monoSpace);
        renderActiveGame();
        return;
      }

      // Batak Bid & Trump
      const bidBtn = e.target.closest('[data-batak-bid]');
      if (bidBtn) {
        dispatchAction({ type: 'BID', bid: bidBtn.dataset.batakBid });
        return;
      }
      const trumpBtn = e.target.closest('[data-batak-trump]');
      if (trumpBtn) {
        dispatchAction({ type: 'CHOOSE_TRUMP', suit: trumpBtn.dataset.batakTrump });
        return;
      }

      // Pişti / Batak Card Play
      const playCardEl = e.target.closest('[data-play-card]');
      if (playCardEl && !playCardEl.classList.contains('disabled')) {
        dispatchAction({ type: 'PLAY_CARD', cardId: playCardEl.dataset.playCard });
        return;
      }

      // Blöf multi-select
      const blofCardEl = e.target.closest('[data-toggle-blof]');
      if (blofCardEl) {
        const id = blofCardEl.dataset.toggleBlof;
        const idx = state.ui.selectedBlofIds.indexOf(id);
        if (idx !== -1) state.ui.selectedBlofIds.splice(idx, 1);
        else if (state.ui.selectedBlofIds.length < 4) state.ui.selectedBlofIds.push(id);
        else showToast('Tek seferde en fazla 4 kart atabilirsin.', 'info');
        renderActiveGame();
        return;
      }

      // Papaz Draw from Opponent
      const papazCardEl = e.target.closest('[data-papaz-draw]');
      if (papazCardEl) {
        dispatchAction({ type: 'DRAW_CARD', cardIndex: Number(papazCardEl.dataset.papazDraw) });
        return;
      }

      // Okey / 101 Okey Rack Slot Click (Select, Multi-Pick in 101 Meld Mode, or Move to empty slot)
      const slotEl = e.target.closest('[data-rack-slot]');
      if (slotEl && (view.gameId === 'okey' || view.gameId === 'okey101')) {
        const slotIdx = Number(slotEl.dataset.rackSlot);
        const tileId = state.ui.okeyRackSlots[slotIdx];
        if (view.gameId === 'okey101' && state.ui.okey101MeldMode) {
          if (tileId && !state.ui.okey101StagedGroups.some((g) => g.includes(tileId))) {
            const pIdx = state.ui.okey101PickIds.indexOf(tileId);
            if (pIdx !== -1) state.ui.okey101PickIds.splice(pIdx, 1);
            else state.ui.okey101PickIds.push(tileId);
            Sound.tile();
            renderActiveGame();
          }
          return;
        }
        if (tileId) {
          state.ui.selectedOkeyTileId = state.ui.selectedOkeyTileId === tileId ? null : tileId;
          Sound.tile();
          renderActiveGame();
        } else if (state.ui.selectedOkeyTileId) {
          const fromIdx = state.ui.okeyRackSlots.indexOf(state.ui.selectedOkeyTileId);
          if (fromIdx !== -1) {
            state.ui.okeyRackSlots[fromIdx] = null;
            state.ui.okeyRackSlots[slotIdx] = state.ui.selectedOkeyTileId;
            state.ui.selectedOkeyTileId = null;
            Sound.tile();
            renderActiveGameWithFLIP();
          }
        }
      }
    });

    // Okey / 101 Double-Click to Discard rapidly
    felt.addEventListener('dblclick', (e) => {
      const view = state.gameView;
      if (!view || (view.gameId !== 'okey' && view.gameId !== 'okey101')) return;
      if (state.ui.okey101MeldMode) return;
      if (view.turnPlayerId !== state.selfId || view.phase !== 'discard') return;
      const slotEl = e.target.closest('[data-rack-slot]');
      if (!slotEl) return;
      const tid = state.ui.okeyRackSlots[Number(slotEl.dataset.rackSlot)];
      if (tid) {
        state.ui.selectedOkeyTileId = null;
        dispatchAction({ type: 'DISCARD', tileId: tid });
      }
    });

    // Okey Rack Drag & Drop (to rack slot, discard corner, or finish zone)
    let dragFromSlot = null;
    felt.addEventListener('dragstart', (e) => {
      const slotEl = e.target.closest('[data-rack-slot]');
      if (!slotEl) return;
      const idx = Number(slotEl.dataset.rackSlot);
      if (!state.ui.okeyRackSlots[idx]) return;
      dragFromSlot = idx;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(idx));
    });

    felt.addEventListener('dragover', (e) => {
      if (dragFromSlot === null) return;
      const target = e.target.closest('[data-rack-slot], [data-drop-discard], [data-drop-finish]');
      if (target) {
        e.preventDefault();
        target.classList.add('drop-hover');
      }
    });

    felt.addEventListener('dragleave', (e) => {
      const target = e.target.closest('[data-rack-slot], [data-drop-discard], [data-drop-finish]');
      if (target) target.classList.remove('drop-hover');
    });

    felt.addEventListener('drop', (e) => {
      if (dragFromSlot === null) return;
      const discardTarget = e.target.closest('[data-drop-discard]');
      const finishTarget = e.target.closest('[data-drop-finish]');
      const slotEl = e.target.closest('[data-rack-slot]');

      if (discardTarget) {
        e.preventDefault();
        discardTarget.classList.remove('drop-hover');
        const tid = state.ui.okeyRackSlots[dragFromSlot];
        dragFromSlot = null;
        if (tid) {
          state.ui.selectedOkeyTileId = null;
          dispatchAction({ type: 'DISCARD', tileId: tid });
        }
        return;
      }

      if (finishTarget) {
        e.preventDefault();
        finishTarget.classList.remove('drop-hover');
        const tid = state.ui.okeyRackSlots[dragFromSlot];
        dragFromSlot = null;
        if (tid) {
          state.ui.selectedOkeyTileId = null;
          dispatchAction({ type: 'FINISH', tileId: tid });
        }
        return;
      }

      if (!slotEl) {
        dragFromSlot = null;
        return;
      }
      e.preventDefault();
      slotEl.classList.remove('drop-hover');
      const toSlot = Number(slotEl.dataset.rackSlot);
      if (moveOrInsertRackTile(state.ui.okeyRackSlots, dragFromSlot, toSlot)) {
        state.ui.selectedOkeyTileId = null;
        Sound.tile();
        renderActiveGameWithFLIP();
      }
      dragFromSlot = null;
    });

    // Touch drag support for mobile Okey rack (shift-insert, discard, finish)
    let touchDragSlot = null;
    let touchMoved = false;
    felt.addEventListener('touchstart', (e) => {
      const view = state.gameView;
      if (!view || (view.gameId !== 'okey' && view.gameId !== 'okey101')) return;
      if (state.ui.okey101MeldMode) return;
      const slotEl = e.target.closest('[data-rack-slot]');
      if (!slotEl) return;
      const idx = Number(slotEl.dataset.rackSlot);
      if (!state.ui.okeyRackSlots[idx]) return;
      touchDragSlot = idx;
      touchMoved = false;
    }, { passive: true });

    felt.addEventListener('touchmove', () => {
      if (touchDragSlot !== null) touchMoved = true;
    }, { passive: true });

    felt.addEventListener('touchend', (e) => {
      if (touchDragSlot === null || !touchMoved) {
        touchDragSlot = null;
        return;
      }
      const touch = e.changedTouches[0];
      if (!touch) {
        touchDragSlot = null;
        return;
      }
      const under = document.elementFromPoint(touch.clientX, touch.clientY);
      const discardTarget = under?.closest('[data-drop-discard]');
      const finishTarget = under?.closest('[data-drop-finish]');
      const slotEl = under?.closest('[data-rack-slot]');
      const fromSlot = touchDragSlot;
      touchDragSlot = null;

      if (discardTarget) {
        const tid = state.ui.okeyRackSlots[fromSlot];
        if (tid) {
          state.ui.selectedOkeyTileId = null;
          dispatchAction({ type: 'DISCARD', tileId: tid });
        }
        return;
      }
      if (finishTarget) {
        const tid = state.ui.okeyRackSlots[fromSlot];
        if (tid) {
          state.ui.selectedOkeyTileId = null;
          dispatchAction({ type: 'FINISH', tileId: tid });
        }
        return;
      }
      if (slotEl) {
        const toSlot = Number(slotEl.dataset.rackSlot);
        if (moveOrInsertRackTile(state.ui.okeyRackSlots, fromSlot, toSlot)) {
          state.ui.selectedOkeyTileId = null;
          Sound.tile();
          renderActiveGameWithFLIP();
        }
      }
    });

    // Blöf rank select persistence
    felt.addEventListener('change', (e) => {
      if (e.target.id === 'blof-rank-select') {
        state.ui.blofRank = e.target.value;
      }
    });

    // Live cash typing in Monopoly Trade Modal without stealing input focus
    felt.addEventListener('input', (e) => {
      const cashInput = e.target.closest('[data-mono-trade-cash]');
      if (!cashInput || !state.ui.monoTradeDraft?.open || !state.gameView) return;
      const side = cashInput.dataset.monoTradeCash;
      const view = state.gameView;
      const d = state.ui.monoTradeDraft;
      const meP = view.players.find((p) => p.id === state.selfId);
      const partnerP = view.players.find((p) => p.id === d.targetId);
      const maxVal = Math.max(0, side === 'offer' ? (meP?.money || 0) : (partnerP?.money || 0));
      let val = Math.max(0, Math.floor(Number(cashInput.value) || 0));
      if (val > maxVal) {
        val = maxVal;
        cashInput.value = String(val);
      }
      if (side === 'offer') d.offerCash = val;
      else d.requestCash = val;

      const sumEl = document.getElementById('mono-trade-live-summary');
      if (sumEl) {
        const leftNames = d.offerPropIds.map((id) => view.spaces[id]?.name).filter(Boolean);
        const rightNames = d.requestPropIds.map((id) => view.spaces[id]?.name).filter(Boolean);
        const sLeft = [...leftNames, ...(d.offerCash > 0 ? [`${d.offerCash}₺`] : [])].join(' + ') || 'Seçim yok';
        const sRight = [...rightNames, ...(d.requestCash > 0 ? [`${d.requestCash}₺`] : [])].join(' + ') || 'Seçim yok';
        const leftSpan = sumEl.querySelector('.sum-left');
        const rightSpan = sumEl.querySelector('.sum-right');
        if (leftSpan) leftSpan.textContent = sLeft;
        if (rightSpan) rightSpan.textContent = sRight;
      }
    });
  }

  function sendChatMessage(text) {
    if (state.isHost) {
      const sender = state.nickname || 'Kurucu';
      const entry = { system: false, sender, text, ts: Date.now() };
      appendChat(entry);
      hostBroadcastPayload({ type: 'CHAT', entry });
    } else if (state.session) {
      state.session.sendToHost({ type: 'CHAT', sender: state.nickname, text });
    }
  }

  function checkInviteParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const oda = params.get('oda') || params.get('room');
      const mod = params.get('mod');
      if (oda) {
        el['input-room-code'].value = oda.toUpperCase();
        if (mod && ['auto', 'wss', 'webrtc', 'local'].includes(mod)) {
          el['select-join-transport'].value = mod;
        }
        // Switch UI tab to Join
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'join'));
        document.getElementById('tab-create').classList.remove('active');
        document.getElementById('tab-join').classList.add('active');
        showToast(`Davet algılandı: ${oda.toUpperCase()} odasına katılmak için "Masaya Otur"a tıkla.`);
      }
    } catch (_) {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindDom();
    initEventListeners();
    checkInviteParams();
    window.addEventListener('beforeunload', () => {
      if (state.session && !state.isHost && state.session.activeTransport) {
        try { state.session.sendToHost({ type: 'BYE', playerId: state.selfId }); } catch (_) {}
      }
    });
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
