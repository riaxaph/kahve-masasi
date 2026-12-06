(function (root) {
  const Cards = root.KM.Cards;

  const GAME_META = {
    okey: {
      id: 'okey',
      icon: '🀄',
      name: 'Okey',
      playersLabel: '4 Kişilik',
      minPlayers: 4,
      maxPlayers: 4,
      desc: '106 taşlı klasik düz okey. 2 satırlı ahşap ıstaka, seri/per dizme, gösterge ve çifte bitme.'
    },
    pisti: {
      id: 'pisti',
      icon: '🃏',
      name: 'Pişti',
      playersLabel: '2-4 Kişi',
      minPlayers: 2,
      maxPlayers: 4,
      desc: 'Tekli veya 2v2 eşli Pişti! ♦10 (3p), ♣2 (2p), As, Vale ve 10/20 puan piştilerle hedefe ulaş.'
    },
    batak: {
      id: 'batak',
      icon: '♠️',
      name: 'Batak',
      playersLabel: '4 Kişilik',
      minPlayers: 4,
      maxPlayers: 4,
      desc: 'İhaleli Batak ve Koz Maça modları! Renk uyma, yükseltme ve koz kurallarıyla tam masa keyfi.'
    },
    blof: {
      id: 'blof',
      icon: '🎭',
      name: 'Blöf',
      playersLabel: '2-6 Kişi',
      minPlayers: 2,
      maxPlayers: 6,
      desc: 'Kapalı kart at, değer söyle; rakiplerin yalanını yakala veya kendi blöfünle elini bitir!'
    },
    papaz: {
      id: 'papaz',
      icon: '👑',
      name: 'Papaz Kaçtı',
      playersLabel: '2-6 Kişi',
      minPlayers: 2,
      maxPlayers: 6,
      desc: 'Kartlarını karıştır, rakipten kapalı kart çek, çiftleri at — ♠K (Kara Papaz) elinde kalmasın!'
    }
  };

  const RULES_HTML = {
    okey: `
      <h4>Klasik Okey Kuralları</h4>
      <ul>
        <li>106 taşla 4 kişi oynanır. Herkes 14 taş, başlangıç oyuncusu 15 taş alır.</li>
        <li><strong>Gösterge</strong> taşının aynı renk bir üst sayısı (13 ise 1) <strong>Okey (★)</strong> olur ve her taşın yerine geçer.</li>
        <li><strong>Sahte Okey</strong> yalnızca gerçek Okey taşının değerini taşır.</li>
        <li>Sıran geldiğinde ortadan veya solundaki oyuncunun attığı taştan bir taş çek, elinden bir taş at.</li>
        <li><strong>Bitme:</strong> Kalan 14 taşın tamamını en az 3'lü seriler (aynı renk ardışık, 12-13-1 geçerli) veya perler (aynı sayı farklı renkler) halinde dizip 15. taşı <em>Okey'e At / Bit</em> alanına bırak.</li>
        <li><strong>Çifte Bitme:</strong> 7 adet birebir aynı taş çiftiyle de bitebilirsin (rakiplerden 4 puan düşer).</li>
      </ul>`,
    pisti: `
      <h4>Pişti Kuralları</h4>
      <ul>
        <li>52 kartlık desteyle 2, 3 veya 4 kişi (isteğe bağlı 2v2 eşli) oynanır.</li>
        <li>Ortaya 3 kapalı, 1 açık kart konur. Her ele 4'er kart dağıtılır.</li>
        <li>Yerdeki en üst kartla aynı değerde kart atarsan veya <strong>Vale (J)</strong> atarsan yerdeki tüm kartları toplarsın.</li>
        <li><strong>Pişti:</strong> Yerde tek kart varken aynı değerle toplarsan <strong>+10 puan</strong>; tek Vale üstüne Vale ile toplarsan <strong>+20 puan</strong>!</li>
        <li><strong>Puanlar:</strong> As (+1), Vale (+1), ♦10 (+3), ♣2 (+2), en çok kart toplayan (+3).</li>
      </ul>`,
    batak: `
      <h4>Batak Kuralları (İhaleli & Koz Maça)</h4>
      <ul>
        <li>4 kişiyle her oyuncuya 13 kart dağıtılır.</li>
        <li><strong>İhaleli Batak:</strong> Sırayla 5–13 arası ihale verilir veya Pas geçilir. En yüksek veren kozu seçer.</li>
        <li><strong>Koz Maça:</strong> Koz her zaman Maça (♠) olur, herkes kendi alacağı eli (1–13) tahmin eder.</li>
        <li><strong>Mecburiyetler:</strong> Yerdeki renge uymak ve mümkünse yerdeki en yüksek kartı <strong>yükseltmek</strong> zorunludur.</li>
        <li>Yerdeki renk elinde yoksa koz atmalısın; koz çıkmadan koz ile el başlatılmaz (elde başka renk kalmamışsa hariç).</li>
      </ul>`,
    blof: `
      <h4>Blöf (Yalancı) Kuralları</h4>
      <ul>
        <li>Masadaki ilk oyuncu 1–4 arası kapalı kart atıp bir kart değeri ilan eder (örn. <em>"2 tane Papaz"</em>).</li>
        <li>Sıradaki oyuncu ister aynı değerden (gerçek veya blöf olarak) 1–4 kart ekler, ister <strong>Pas</strong> geçer.</li>
        <li>Herkes pas geçerse masa yanar ve son kart atan yeni değerle başlar.</li>
        <li><strong>BLÖF! (Aç):</strong> Herhangi bir rakip son atılan kartlara "Blöf!" diyebilir. Yalan çıkarsa kartı atan, doğru çıkarsa itiraz eden ortadaki tüm kartları eline alır!</li>
        <li>Elindeki tüm kartları bitiren (ve son itirazı atlatan) oyunu kazanır.</li>
      </ul>`,
    papaz: `
      <h4>Papaz Kaçtı Kuralları</h4>
      <ul>
        <li>52 karttan 3 Papaz çıkarılır, yalnızca <strong>♠K (Kara Papaz)</strong> oyunda kalır.</li>
        <li>Başlangıçta eldeki tüm aynı sayılı çiftler otomatik olarak masaya bırakılır.</li>
        <li>Sırası gelen oyuncu hedef rakibinin kapalı kartlarından birini seçip çeker.</li>
        <li>Çektiği kart elindeki bir kartla eşleşirse o çift de yere atılır.</li>
        <li>Elindeki kartları bitiren masadan güvenle çıkar. Sonda elinde <strong>♠K</strong> kalan oyunu kaybeder!</li>
      </ul>`
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCardHtml(card, opts = {}) {
    if (!card || opts.faceDown) {
      return `<div class="card-visual back ${opts.extraClass || ''}" ${opts.dataAttr || ''}></div>`;
    }
    const colorCls = card.red ? 'red' : 'black';
    const sym = Cards.SUIT_SYMBOLS[card.suit];
    const cls = [
      'card-visual',
      colorCls,
      opts.hand ? 'hand-card' : '',
      opts.selected ? 'selected' : '',
      opts.disabled ? 'disabled' : '',
      opts.specialTag ? 'special-card' : '',
      opts.extraClass || ''
    ].filter(Boolean).join(' ');

    const tagHtml = opts.specialTag ? `<span class="card-tag">${escapeHtml(opts.specialTag)}</span>` : '';
    return `
      <div class="${cls}" data-card-id="${escapeHtml(card.id)}" ${opts.dataAttr || ''} title="${opts.title ? escapeHtml(opts.title) : ''}">
        <div class="card-corner"><span>${escapeHtml(card.rank)}</span><span>${sym}</span></div>
        <div class="card-pip-center">${sym}</div>
        <div class="card-corner bottom"><span>${escapeHtml(card.rank)}</span><span>${sym}</span></div>
        ${tagHtml}
      </div>`;
  }

  function getSpecialTag(gameId, card) {
    if (!card) return '';
    if (gameId === 'pisti') {
      if (card.suit === 'diamonds' && card.rank === '10') return '+3';
      if (card.suit === 'clubs' && card.rank === '2') return '+2';
    }
    if (gameId === 'papaz' && card.suit === 'spades' && card.rank === 'K') {
      return 'PAPAZ';
    }
    return '';
  }

  function renderOkeyTileHtml(tile, okeySpec, opts = {}) {
    if (!tile || opts.faceDown) {
      return `<div class="okey-tile back ${opts.extraClass || ''}" ${opts.dataAttr || ''}>●</div>`;
    }
    const isWild = okeySpec && !tile.isFake && tile.color === okeySpec.color && tile.number === okeySpec.number;
    const cls = [
      'okey-tile',
      tile.isFake ? 'fake' : tile.color,
      isWild ? 'is-joker' : '',
      opts.selected ? 'selected' : '',
      opts.extraClass || ''
    ].filter(Boolean).join(' ');

    const numText = tile.isFake ? '★' : tile.number;
    return `
      <div class="${cls}" data-tile-id="${escapeHtml(tile.id)}" ${opts.draggable ? 'draggable="true"' : ''} ${opts.dataAttr || ''}
           title="${tile.isFake ? 'Sahte Okey' : (isWild ? 'Gerçek Okey (Joker)' : '')}">
        <span class="tile-num">${numText}</span>
        <span class="tile-pip"></span>
      </div>`;
  }

  function renderShowcase(selectedGameId) {
    return Object.values(GAME_META).map((g) => `
      <div class="showcase-card ${g.id === selectedGameId ? 'selected' : ''}" data-pick-game="${g.id}">
        <div class="showcase-top">
          <span class="showcase-icon">${g.icon}</span>
          <span class="badge-count">${g.playersLabel}</span>
        </div>
        <h3>${g.name}</h3>
        <p>${g.desc}</p>
      </div>
    `).join('');
  }

  function renderLobbyOptions(gameId, options, isHost) {
    const dis = isHost ? '' : 'disabled';
    if (gameId === 'okey') {
      const sp = options.startPoints || 20;
      return `
        <div class="option-item">
          <span>Başlangıç Puanı (Düşmeli):</span>
          <select data-opt="startPoints" ${dis}>
            <option value="10" ${sp === 10 ? 'selected' : ''}>10 Puan (Hızlı)</option>
            <option value="20" ${sp === 20 ? 'selected' : ''}>20 Puan (Klasik)</option>
          </select>
        </div>`;
    }
    if (gameId === 'pisti') {
      const ts = options.targetScore || 101;
      const tm = options.teamMode || 'solo';
      return `
        <div class="option-item">
          <span>Hedef Puan:</span>
          <select data-opt="targetScore" ${dis}>
            <option value="51" ${ts === 51 ? 'selected' : ''}>51 Puan (Hızlı)</option>
            <option value="101" ${ts === 101 ? 'selected' : ''}>101 Puan (Klasik)</option>
            <option value="151" ${ts === 151 ? 'selected' : ''}>151 Puan (Uzun)</option>
          </select>
        </div>
        <div class="option-item">
          <span>Mod (4 kişide):</span>
          <select data-opt="teamMode" ${dis}>
            <option value="solo" ${tm === 'solo' ? 'selected' : ''}>Tekli (Herkes Tek)</option>
            <option value="team" ${tm === 'team' ? 'selected' : ''}>2v2 Eşli</option>
          </select>
        </div>`;
    }
    if (gameId === 'batak') {
      const mode = options.mode || 'ihale';
      const rounds = options.totalRounds || 5;
      return `
        <div class="option-item">
          <span>Batak Türü:</span>
          <select data-opt="mode" ${dis}>
            <option value="ihale" ${mode === 'ihale' ? 'selected' : ''}>İhaleli Batak</option>
            <option value="kozmaca" ${mode === 'kozmaca' ? 'selected' : ''}>Koz Maça (♠)</option>
          </select>
        </div>
        <div class="option-item">
          <span>El Sayısı:</span>
          <select data-opt="totalRounds" ${dis}>
            <option value="3" ${rounds === 3 ? 'selected' : ''}>3 El (Kısa)</option>
            <option value="5" ${rounds === 5 ? 'selected' : ''}>5 El (Normal)</option>
            <option value="8" ${rounds === 8 ? 'selected' : ''}>8 El (Uzun)</option>
            <option value="11" ${rounds === 11 ? 'selected' : ''}>11 El (Tam)</option>
          </select>
        </div>`;
    }
    return `<span class="hint-text">Bu oyun için ek kural ayarı gerekmiyor — hazır olduğunuzda başlayın!</span>`;
  }

  function renderScoreboard(view) {
    if (!view) return '';
    if (view.gameId === 'okey') {
      return `
        <h4><span>Puan Durumu</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Taş</th><th class="num">Puan</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.tileCount}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'pisti') {
      return `
        <h4><span>Skor (Hedef ${view.options.targetScore})</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Pişti</th><th class="num">Puan</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}${view.options.teamMode ? ` <small>(T${p.team + 1})</small>` : ''}</td>
              <td class="num">${p.pistiCount}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'batak') {
      const kozText = view.trumpSuit ? `${Cards.SUIT_SYMBOLS[view.trumpSuit]} ${Cards.SUIT_NAMES_TR[view.trumpSuit]}` : 'Seçilmedi';
      return `
        <h4><span>Batak (${view.round}/${view.options.totalRounds})</span><span>Koz: ${kozText}</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Söz/El</th><th class="num">Puan</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.bid ?? '-'} / ${p.tricksWon}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'blof') {
      return `
        <h4><span>Blöf Skor</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Kart</th><th class="num">Galibiyet</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.cardCount}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'papaz') {
      return `
        <h4><span>Papaz Kaçtı</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Kart</th><th class="num">Papaz</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.safe ? 'Kurtuldu' : p.cardCount}</td>
              <td class="num"><strong>${p.losses} 💀</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    return '';
  }

  function orderOpponentsRelativeToMe(players, myId) {
    const myIdx = players.findIndex((p) => p.id === myId);
    if (myIdx === -1) return { me: players[0], others: players.slice(1) };
    const others = [];
    for (let step = 1; step < players.length; step++) {
      others.push(players[(myIdx + step) % players.length]);
    }
    return { me: players[myIdx], others };
  }

  function renderGameView(view, uiState, isHost) {
    const { me, others } = orderOpponentsRelativeToMe(view.players, uiState.selfId);
    const isMyTurn = view.turnPlayerId === uiState.selfId;

    // 1) Opponents HTML
    let opponentsHtml = '';
    if (view.gameId === 'okey') {
      // Display left-to-right logically: Right neighbor (next), Across, Left neighbor (prev)
      // Wait: others = [next (+1), across (+2), prev (+3)]
      // Show prev on top-left, across top-center, next top-right!
      const ordered = others.length === 3 ? [others[2], others[1], others[0]] : others;
      opponentsHtml = ordered.map((p, idx) => {
        const turnCls = p.id === view.turnPlayerId && view.phase !== 'round_over' ? 'turn' : '';
        const roleTag = others.length === 3 && idx === 0 ? 'Sol (Taş Aldığın)' : (others.length === 3 && idx === 2 ? 'Sağ (Attığın)' : '');
        return `
          <div class="opponent-pod ${turnCls}">
            <div class="pod-head">
              <span class="pod-name">${p.isBot ? '🤖 ' : ''}${escapeHtml(p.name)}</span>
              <span class="pod-badge">${p.score}p</span>
            </div>
            <div class="pod-meta">
              <span>${p.tileCount} taş</span>
              <span>${roleTag}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;margin-top:2px;">
              <span style="font-size:0.72rem;color:var(--text-muted)">Attığı:</span>
              ${p.topDiscard ? renderOkeyTileHtml(p.topDiscard, view.okeySpec, { extraClass: 'mini-discard' }) : '<span style="font-size:0.74rem;opacity:0.5">Yok</span>'}
            </div>
          </div>`;
      }).join('');
    } else if (view.gameId === 'papaz') {
      opponentsHtml = others.map((p) => {
        const isTarget = p.id === view.targetPlayerId && view.phase === 'playing';
        const turnCls = p.id === view.turnPlayerId && view.phase === 'playing' ? 'turn' : '';
        const canDraw = isMyTurn && isTarget;
        const backs = Array.from({ length: p.cardCount }, (_, idx) =>
          `<div class="mini-card-back ${canDraw ? 'selectable' : ''}" ${canDraw ? `data-papaz-draw="${idx}" title="Bu kartı çek"` : ''}></div>`
        ).join('');
        return `
          <div class="opponent-pod ${turnCls} ${p.safe ? 'eliminated' : ''}">
            <div class="pod-head">
              <span class="pod-name">${p.isBot ? '🤖 ' : ''}${escapeHtml(p.name)}</span>
              <span class="pod-badge">${p.safe ? '✓ Kurtuldu' : `${p.cardCount} kart`}</span>
            </div>
            <div class="pod-meta">
              <span>${canDraw ? '👇 Buradan 1 kart seç!' : (isTarget ? 'Hedef oyuncu' : 'Bekliyor')}</span>
            </div>
            <div class="mini-fan">${backs || '<span style="font-size:0.75rem;color:#34d399">El bitti!</span>'}</div>
          </div>`;
      }).join('');
    } else {
      opponentsHtml = others.map((p) => {
        const turnCls = p.id === view.turnPlayerId && view.phase !== 'round_over' && view.phase !== 'match_over' ? 'turn' : '';
        let badge = `${p.cardCount} kart`;
        if (view.gameId === 'batak') badge = `${p.tricksWon}/${p.bid ?? '-'} el`;
        if (view.gameId === 'blof' && p.passed) badge = 'PAS';
        const miniCount = Math.min(p.cardCount, 7);
        const miniBacks = Array.from({ length: miniCount }, () => '<div class="mini-card-back"></div>').join('');
        return `
          <div class="opponent-pod ${turnCls}">
            <div class="pod-head">
              <span class="pod-name">${p.isBot ? '🤖 ' : ''}${escapeHtml(p.name)}</span>
              <span class="pod-badge">${badge}</span>
            </div>
            <div class="mini-fan">${miniBacks}</div>
          </div>`;
      }).join('');
    }

    // 2) Center HTML
    let centerHtml = `<div class="status-banner">${escapeHtml(view.lastActionText)}</div>`;

    if (view.gameId === 'okey') {
      const myIdx = view.players.findIndex((p) => p.id === uiState.selfId);
      const prevPlayer = view.players[(myIdx - 1 + view.players.length) % view.players.length];
      const leftDiscard = prevPlayer?.topDiscard;
      const canDraw = isMyTurn && view.phase === 'draw';
      const canFinish = isMyTurn && view.phase === 'discard' && uiState.selectedOkeyTileId;

      centerHtml += `
        <div class="okey-center-board">
          <div class="okey-pile-box">
            <span>Sol (${escapeHtml(prevPlayer.name)})</span>
            <div class="okey-drop-zone" data-action="${canDraw && leftDiscard ? 'okey-draw-discard' : ''}"
                 style="${canDraw && leftDiscard ? 'border-color:var(--gold);background:rgba(234,179,84,0.14)' : 'opacity:0.75;cursor:default'}">
              ${leftDiscard ? renderOkeyTileHtml(leftDiscard, view.okeySpec) : '<span style="font-size:0.78rem">Taş Yok</span>'}
              <small>${canDraw && leftDiscard ? 'Tıkla Al' : 'Sol Taş'}</small>
            </div>
          </div>

          <div class="okey-pile-box">
            <span>Orta Deste (${view.deckCount})</span>
            <div class="okey-drop-zone" data-action="${canDraw ? 'okey-draw-deck' : ''}"
                 style="${canDraw ? 'border-color:var(--success);background:rgba(52,211,153,0.14)' : 'cursor:default'}">
              ${renderOkeyTileHtml({ id: 'deck', number: 0 }, view.okeySpec, { faceDown: true })}
              <small>${canDraw ? 'Taş Çek' : `Kalan: ${view.deckCount}`}</small>
            </div>
          </div>

          <div class="okey-pile-box">
            <span>Gösterge</span>
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              ${renderOkeyTileHtml(view.gosterge, view.okeySpec)}
              <small style="color:var(--gold);font-weight:700;">Okey: ${view.okeySpec.number}</small>
            </div>
          </div>

          <div class="okey-pile-box">
            <span>Bitme Yeri</span>
            <div class="okey-drop-zone" data-action="okey-finish"
                 style="${canFinish ? 'border-color:var(--gold);' : ''}">
              <span style="font-size:1.5rem">🏁</span>
              <small>15. Taşla Bit</small>
            </div>
          </div>
        </div>`;
    } else if (view.gameId === 'pisti') {
      const eventBadge = view.lastEvent?.type === 'pisti'
        ? `<div class="pod-badge" style="font-size:0.9rem;padding:5px 12px;">🔥 PİŞTİ!</div>`
        : '';
      centerHtml += `
        ${eventBadge}
        <div class="center-row">
          <div class="okey-pile-box">
            <span>Deste (${view.deckCount})</span>
            ${view.deckCount > 0 ? renderCardHtml(null, { faceDown: true }) : '<div class="trick-slot" style="min-height:106px;justify-content:center;"><small>Bitti</small></div>'}
          </div>
          <div class="okey-pile-box">
            <span>Yer (${view.pileCount} Kart${view.pileCount > 1 ? ` · ${view.pileCount - 1} kapalı` : ''})</span>
            ${view.topCard ? renderCardHtml(view.topCard, { specialTag: getSpecialTag('pisti', view.topCard) }) : '<div class="trick-slot" style="min-height:106px;justify-content:center;"><small>Boş</small></div>'}
          </div>
        </div>`;
    } else if (view.gameId === 'batak') {
      if (view.phase === 'bidding' && isMyTurn) {
        if (view.options.mode === 'kozmaca') {
          const btns = Array.from({ length: 13 }, (_, i) => i + 1)
            .map((n) => `<button class="btn-secondary btn-sm" data-batak-bid="${n}">${n}</button>`)
            .join('');
          centerHtml += `<div class="bid-panel"><strong style="width:100%;text-align:center;font-size:0.85rem;color:var(--gold)">Kaç El Alırsın?</strong>${btns}</div>`;
        } else {
          const minBid = Math.max(5, view.highestBid + 1);
          const btns = [];
          for (let b = minBid; b <= 13; b++) {
            btns.push(`<button class="btn-secondary btn-sm" data-batak-bid="${b}">${b}</button>`);
          }
          btns.push(`<button class="btn-danger btn-sm" data-batak-bid="pas">PAS</button>`);
          centerHtml += `<div class="bid-panel"><strong style="width:100%;text-align:center;font-size:0.85rem;color:var(--gold)">İhale Sırası Sende (Mevcut: ${view.highestBid || 'Yok'})</strong>${btns.join('')}</div>`;
        }
      } else if (view.phase === 'choose_trump' && isMyTurn) {
        centerHtml += `
          <div class="bid-panel">
            <strong style="width:100%;text-align:center;color:var(--gold)">Koz Rengini Seç:</strong>
            ${Cards.SUITS.map((s) => `<button class="btn-gold" data-batak-trump="${s}">${Cards.SUIT_SYMBOLS[s]} ${Cards.SUIT_NAMES_TR[s]}</button>`).join('')}
          </div>`;
      } else if (view.phase === 'bidding' || view.phase === 'choose_trump') {
        const bidItems = view.players.map((p) => {
          const isCur = p.id === view.turnPlayerId;
          const bText = p.bid === 'pas' ? 'PAS' : (p.bid !== null ? `${p.bid} el` : (isCur ? 'Düşünüyor...' : 'Bekliyor'));
          return `<div style="display:flex;justify-content:space-between;gap:14px;width:100%;font-size:0.86rem;">
            <span>${isCur ? '👉 ' : ''}${escapeHtml(p.name)}</span>
            <strong style="color:${p.bid === 'pas' ? '#fca5a5' : 'var(--gold)'}">${bText}</strong>
          </div>`;
        }).join('');
        centerHtml += `<div class="bid-panel" style="min-width:260px;flex-direction:column;gap:6px;">
          <strong style="text-align:center;color:var(--gold);font-size:0.9rem;">${view.phase === 'choose_trump' ? 'Koz Seçiliyor...' : 'İhale Durumu'}</strong>
          ${bidItems}
        </div>`;
      } else {
        const slots = view.players.map((p, idx) => {
          const entry = view.currentTrick.find((t) => t.playerIndex === idx);
          return `
            <div class="trick-slot">
              <small>${escapeHtml(p.name)}</small>
              ${entry ? renderCardHtml(entry.card) : ''}
            </div>`;
        }).join('');
        centerHtml += `<div class="trick-grid">${slots}</div>`;
      }
    } else if (view.gameId === 'blof') {
      const canCallBluff = view.lastClaim && view.lastClaim.playerIndex !== me.seat && view.phase !== 'round_over';
      const canAcceptFinish = view.phase === 'final_check' && view.pendingWinnerId !== uiState.selfId;

      let claimHtml = `<div style="font-size:0.9rem;color:var(--text-muted)">Masa boş — ilk oyuncu istediği değeri söyleyebilir.</div>`;
      if (view.lastClaim) {
        claimHtml = `
          <div style="background:rgba(0,0,0,0.35);padding:10px 16px;border-radius:12px;border:1px solid var(--gold);text-align:center;">
            <div style="font-size:0.82rem;color:var(--text-muted)">Son İddia (${escapeHtml(view.lastClaim.playerName)})</div>
            <div style="font-size:1.15rem;font-weight:800;color:var(--gold)">"${view.lastClaim.count} tane ${Cards.RANK_LABELS_TR[view.lastClaim.rank]}"</div>
          </div>`;
      }

      let revealHtml = '';
      if (view.lastReveal) {
        const r = view.lastReveal;
        revealHtml = `
          <div style="background:rgba(0,0,0,0.45);padding:10px 14px;border-radius:12px;border:1px solid ${r.wasLie ? 'var(--danger)' : 'var(--success)'};text-align:center;">
            <div style="font-weight:700;margin-bottom:6px;color:${r.wasLie ? '#fca5a5' : '#6ee7b7'}">
              ${r.wasLie ? `🚨 ${escapeHtml(r.accusedName)} YALAN SÖYLEMİŞ!` : `✅ ${escapeHtml(r.accusedName)} DOĞRU SÖYLEMİŞ!`}
            </div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
              ${r.cards.map((c) => renderCardHtml(c)).join('')}
            </div>
          </div>`;
      }

      centerHtml += `
        <div class="center-row">
          <div class="okey-pile-box">
            <span>Ortadaki Yığın (${view.pileCount})</span>
            ${view.pileCount > 0 ? renderCardHtml(null, { faceDown: true }) : '<div class="trick-slot" style="min-height:106px;justify-content:center;"><small>Boş</small></div>'}
          </div>
          ${claimHtml}
        </div>
        ${revealHtml}
        <div class="center-row">
          ${canCallBluff ? `<button class="btn-danger" data-action="blof-call">🚨 BLÖF! (Kartları Aç)</button>` : ''}
          ${canAcceptFinish ? `<button class="btn-secondary" data-action="blof-accept">✓ Bitişi Kabul Et</button>` : ''}
        </div>`;
    } else if (view.gameId === 'papaz') {
      const target = view.players.find((p) => p.id === view.targetPlayerId);
      centerHtml += `
        <div style="text-align:center;">
          <div style="font-size:2.6rem;">👑</div>
          <div style="font-size:0.88rem;color:var(--text-muted);margin-top:4px;">
            Masaya İnen Çift Kart: <strong>${view.discardCount}</strong>
          </div>
          ${isMyTurn && target
            ? `<div style="margin-top:8px;color:var(--gold);font-weight:700;">Yukarıdaki ${escapeHtml(target.name)} kartlarından birine tıkla ve çek!</div>`
            : ''}
        </div>`;
    }

    // 3) Player Hand / Rack HTML
    let playerHtml = '';
    if (view.gameId === 'okey') {
      const rackSlots = uiState.okeyRackSlots || new Array(28).fill(null);
      const tileById = new Map((me.hand || []).map((t) => [t.id, t]));
      const canShowInd = isMyTurn && view.phase === 'discard' && !me.showedIndicator &&
        (me.hand || []).some((t) => !t.isFake && t.color === view.gosterge.color && t.number === view.gosterge.number);

      const renderRow = (offset) => {
        let cells = '';
        for (let i = 0; i < 14; i++) {
          const slotIdx = offset + i;
          const tid = rackSlots[slotIdx];
          const tile = tid ? tileById.get(tid) : null;
          cells += `
            <div class="istaka-slot" data-rack-slot="${slotIdx}">
              ${tile ? renderOkeyTileHtml(tile, view.okeySpec, {
                selected: uiState.selectedOkeyTileId === tile.id,
                draggable: true
              }) : ''}
            </div>`;
        }
        return `<div class="istaka-row">${cells}</div>`;
      };

      playerHtml = `
        <div class="player-bar">
          <div>
            <strong>${escapeHtml(me.name)}</strong>
            <span class="pod-badge" style="margin-left:6px;">${me.score} Puan</span>
            <span style="font-size:0.82rem;color:var(--text-muted);margin-left:8px;">
              ${isMyTurn ? (view.phase === 'draw' ? '👉 Taş çek (Orta veya Sol)' : '👉 Bir taş seç ve at (veya Bit)') : 'Sıra bekleniyor...'}
            </span>
          </div>
          <div class="player-bar-actions">
            <button class="btn-secondary btn-sm" data-action="okey-sort-runs">Seri Diz</button>
            <button class="btn-secondary btn-sm" data-action="okey-sort-sets">Per Diz</button>
            ${canShowInd ? `<button class="btn-gold btn-sm" data-action="okey-indicator">★ Gösterge Yap (-1)</button>` : ''}
            ${isMyTurn && view.phase === 'discard' ? `
              <button class="btn-primary btn-sm" data-action="okey-discard" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>Seçili Taşı At</button>
              <button class="btn-gold btn-sm" data-action="okey-finish" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>🏁 Bit!</button>
            ` : ''}
          </div>
        </div>
        <div class="istaka" id="okey-istaka">
          ${renderRow(0)}
          ${renderRow(14)}
        </div>`;
    } else if (view.gameId === 'pisti') {
      const cardsHtml = (me.hand || []).map((c) =>
        renderCardHtml(c, {
          hand: true,
          disabled: !isMyTurn || view.phase !== 'playing',
          specialTag: getSpecialTag('pisti', c),
          dataAttr: `data-play-card="${escapeHtml(c.id)}"`
        })
      ).join('');

      playerHtml = `
        <div class="player-bar">
          <div>
            <strong>${escapeHtml(me.name)}</strong>
            <span class="pod-badge" style="margin-left:6px;">${me.score}p</span>
            <span style="font-size:0.82rem;color:var(--text-muted);margin-left:8px;">
              ${isMyTurn ? '👉 Oynamak için kartına tıkla' : 'Sıra rakipte'}
            </span>
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted)">Toplanan: ${me.capturedCount} kart · Pişti: ${me.pistiCount}</div>
        </div>
        <div class="cards-hand">${cardsHtml}</div>`;
    } else if (view.gameId === 'batak') {
      const legalSet = new Set(view.legalCardIds || []);
      const canPlay = isMyTurn && view.phase === 'playing';
      const cardsHtml = (me.hand || []).map((c) => {
        const legal = canPlay && legalSet.has(c.id);
        return renderCardHtml(c, {
          hand: true,
          disabled: canPlay && !legal,
          title: canPlay && !legal ? 'Yere uyma / yükseltme kuralı nedeniyle oynanamaz' : '',
          dataAttr: legal ? `data-play-card="${escapeHtml(c.id)}"` : ''
        });
      }).join('');

      playerHtml = `
        <div class="player-bar">
          <div>
            <strong>${escapeHtml(me.name)}</strong>
            <span class="pod-badge" style="margin-left:6px;">Aldığın El: ${me.tricksWon}</span>
            <span style="font-size:0.82rem;color:var(--text-muted);margin-left:8px;">
              ${canPlay ? '👉 Oynanabilir kartlardan birini seç' : (isMyTurn ? '👉 İhale / Koz seçimi yap' : 'Sıra bekleniyor...')}
            </span>
          </div>
          <div style="font-size:0.82rem;color:var(--gold)">
            ${view.trumpSuit ? `Koz: ${Cards.SUIT_SYMBOLS[view.trumpSuit]} ${Cards.SUIT_NAMES_TR[view.trumpSuit]}` : ''}
          </div>
        </div>
        <div class="cards-hand">${cardsHtml}</div>`;
    } else if (view.gameId === 'blof') {
      const selectedIds = new Set(uiState.selectedBlofIds || []);
      const canAct = isMyTurn && view.phase === 'playing';
      const cardsHtml = (me.hand || []).map((c) =>
        renderCardHtml(c, {
          hand: true,
          selected: selectedIds.has(c.id),
          dataAttr: `data-toggle-blof="${escapeHtml(c.id)}"`
        })
      ).join('');

      const rankSelect = !view.declaredRank
        ? `<select id="blof-rank-select" style="background:#061410;color:#fff;border:1px solid var(--gold);padding:6px 10px;border-radius:8px;">
            ${Cards.RANKS.map((r) => `<option value="${r}" ${uiState.blofRank === r ? 'selected' : ''}>${Cards.RANK_LABELS_TR[r]}</option>`).join('')}
           </select>`
        : `<span class="pod-badge" style="font-size:0.82rem;padding:5px 10px;">Masadaki Değer: ${Cards.RANK_LABELS_TR[view.declaredRank]}</span>`;

      playerHtml = `
        <div class="player-bar">
          <div>
            <strong>${escapeHtml(me.name)}</strong>
            <span style="font-size:0.82rem;color:var(--text-muted);margin-left:8px;">
              ${canAct ? '👉 1-4 kart seçip kapalı at veya Pas geç' : 'Sıra bekleniyor...'}
            </span>
          </div>
          <div class="player-bar-actions">
            ${rankSelect}
            ${canAct ? `
              <button class="btn-primary btn-sm" data-action="blof-play" ${selectedIds.size >= 1 && selectedIds.size <= 4 ? '' : 'disabled'}>
                Kapalı At (${selectedIds.size})
              </button>
              ${view.declaredRank ? `<button class="btn-secondary btn-sm" data-action="blof-pass">Pas Geç</button>` : ''}
            ` : ''}
          </div>
        </div>
        <div class="cards-hand">${cardsHtml}</div>`;
    } else if (view.gameId === 'papaz') {
      const cardsHtml = (me.hand || []).map((c) =>
        renderCardHtml(c, {
          hand: true,
          specialTag: getSpecialTag('papaz', c)
        })
      ).join('');

      playerHtml = `
        <div class="player-bar">
          <div>
            <strong>${escapeHtml(me.name)}</strong>
            <span class="pod-badge" style="margin-left:6px;">${me.safe ? '✓ Kurtuldun!' : `${me.cardCount} kart`}</span>
          </div>
          <div class="player-bar-actions">
            ${me.cardCount >= 2 && view.phase === 'playing'
              ? `<button class="btn-secondary btn-sm" data-action="papaz-shuffle">🔀 Kartlarımı Karıştır</button>`
              : ''}
          </div>
        </div>
        <div class="cards-hand">${cardsHtml || '<span style="color:#34d399;font-weight:700">Elindeki tüm çiftler bitti, güvendesin!</span>'}</div>`;
    }

    // 4) Round / Match Over Overlay
    let overlayHtml = '';
    if (view.phase === 'round_over' || view.phase === 'match_over') {
      const info = view.winnerInfo || {};
      let breakdownHtml = '';
      if (info.breakdown) {
        breakdownHtml = `
          <table class="score-table" style="margin-top:10px;text-align:left;">
            <tr><th>Oyuncu</th><th class="num">Bu El</th><th class="num">Toplam</th></tr>
            ${info.breakdown.map((b) => `
              <tr>
                <td>${escapeHtml(b.name)}${b.status ? ` <small style="color:var(--text-muted)">(${escapeHtml(b.status)})</small>` : ''}</td>
                <td class="num">${b.roundPts >= 0 ? '+' : ''}${b.roundPts}</td>
                <td class="num"><strong>${b.totalPts}</strong></td>
              </tr>`).join('')}
          </table>`;
      }

      overlayHtml = `
        <div class="overlay-card">
          <h2>${escapeHtml(info.title || 'El Bitti')}</h2>
          <p>${escapeHtml(info.detail || '')}</p>
          ${breakdownHtml}
          <div class="overlay-actions">
            ${isHost && view.phase === 'round_over'
              ? `<button class="btn-primary" data-action="next-round">▶ Yeni El Başlat</button>`
              : ''}
            ${isHost
              ? `<button class="btn-gold" data-action="back-to-lobby">🎲 Lobiye Dön (Oyun Değiştir)</button>`
              : `<span class="hint-text">Masa sahibinin devam etmesi bekleniyor...</span>`}
          </div>
        </div>`;
    }

    return { opponentsHtml, centerHtml, playerHtml, overlayHtml, showOverlay: !!overlayHtml };
  }

  root.KM = root.KM || {};
  root.KM.UI = {
    GAME_META,
    RULES_HTML,
    escapeHtml,
    renderShowcase,
    renderLobbyOptions,
    renderScoreboard,
    renderGameView
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
