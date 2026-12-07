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
    okey101: {
      id: 'okey101',
      icon: '💯',
      name: '101 Okey',
      playersLabel: '4 Kişilik',
      minPlayers: 4,
      maxPlayers: 4,
      desc: '21 taşla başla, 101 puanlık seri/per veya 5 çiftle el aç, masadaki perlere taş işle!'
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
    },
    blackjack: {
      id: 'blackjack',
      icon: '🎰',
      name: 'Blackjack 21',
      playersLabel: '2-4 Kişi',
      minPlayers: 2,
      maxPlayers: 4,
      desc: 'Kasaya karşı 21 mücadelesi! Bahis koy, Kart Çek, Kal, 2x Katla veya aynı değerleri Böl.'
    },
    poker: {
      id: 'poker',
      icon: '🪙',
      name: "Texas Hold'em Poker",
      playersLabel: '2-6 Kişi',
      minPlayers: 2,
      maxPlayers: 6,
      desc: 'Kör bahisler, Flop-Turn-River yer kartları, Rest çekme ve tam 7 kartlı el derecelendirmesi.'
    },
    satranc: {
      id: 'satranc',
      icon: '♟️',
      name: 'Satranç',
      playersLabel: '2 Kişilik',
      minPlayers: 2,
      maxPlayers: 2,
      desc: 'Rok, geçerken alma, terfi ve şah mat kurallarıyla klasik 8x8 strateji tahtası (Akıllı AI).'
    },
    tavla: {
      id: 'tavla',
      icon: '🎲',
      name: 'Tavla',
      playersLabel: '2 Kişilik',
      minPlayers: 2,
      maxPlayers: 2,
      desc: 'Geleneksel Türk Tavlası! Zar at, pul kır, kapı kur, Mars yap ve evinden ilk sen topla.'
    },
    uno: {
      id: 'uno',
      icon: '🌈',
      name: 'UNO',
      playersLabel: '2-6 Kişi',
      minPlayers: 2,
      maxPlayers: 6,
      desc: 'Renk veya sayı eşleştir; Pas, Yön Değiştir, +2 ve +4 kartlarıyla coş, son kartta UNO de!'
    },
    monopoly: {
      id: 'monopoly',
      icon: '🎩',
      name: 'Monopoly',
      playersLabel: '2-4 Kişi',
      minPlayers: 2,
      maxPlayers: 4,
      desc: 'İstanbul semtlerini satın al, ev ve otel dik, Şans ve Kamu Fonu kartlarıyla şehrini kur!'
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
    okey101: `
      <h4>Resmi 101 Okey Kuralları</h4>
      <ul>
        <li>4 kişiyle ilk oyuncu 22, diğerleri 21 taş alır. <strong>12-13-1</strong> serisi 101'de geçersizdir (1 yalnızca 1-2-3'te kullanılır).</li>
        <li><strong>El Açma:</strong> En az <strong>101 puan</strong> (Katlamalıda son baraj üstü) seri/per veya en az <strong>5 çift</strong> açabilirsin. Hatalı açılışta taşlar geri döner (+101 ceza).</li>
        <li><strong>Çift Açma &amp; Çift Ekleme:</strong> Masada herhangi bir oyuncu çift açtıysa, elini açmış olan herkes (seri açanlar dahil) yere yeni çiftler indirebilir.</li>
        <li><strong>Yandan Alma:</strong> Soldan taş alırsan o tur el açıp o taşı kullanmak zorundasın; kullanamazsan <em>Geri Koy</em> diyebilirsin (Standart modda +101 ceza).</li>
        <li><strong>İşleme &amp; Okey Alma (Çalma):</strong> Elini açtıktan sonra ıstakandan 1 taş seçip masadaki perlere tıkla. Yerdeki <strong>Okey (★)</strong> yerine geçen gerçek taşı tıklarsan <strong>Okey doğrudan ıstakana gelir!</strong> (Aynı sayı perlerinde Okey alabilmek için o perin <strong>4 renk</strong> tamamlanmış olması gerekir.)</li>
        <li><strong>Cezalar:</strong> Okey veya masaya işler taş atmak +101 ceza; açamadan biterse +202 (+404 okey/elden/çift); elde kalan Okey +101 ceza sayılır. En düşük puan kazanır!</li>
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
      </ul>`,
    blackjack: `
      <h4>Blackjack (21) Kuralları</h4>
      <ul>
        <li>Amaç 21'i aşmadan Krupiyeden (Kasa) daha yüksek toplam elde etmektir.</li>
        <li>J, Q, K = 10; As = 1 veya 11; sayı kartları kendi değerindedir.</li>
        <li><strong>Kart Çek:</strong> Yeni kart al. 21'i geçersen yanarsın.</li>
        <li><strong>Kal:</strong> Mevcut toplamla dur. <strong>2x Katla:</strong> Bahsini ikiye katla ve son 1 kart çek.</li>
        <li><strong>Böl (Split):</strong> İlk 2 kartın değeri aynıysa iki ayrı el olarak oyna. Doğal Blackjack <strong>3:2</strong> öder!</li>
      </ul>`,
    poker: `
      <h4>Texas Hold'em Poker Kuralları</h4>
      <ul>
        <li>Her oyuncuya 2 gizli cep kartı verilir; ortaya sırayla Flop (3), Turn (1) ve River (1) kartları açılır.</li>
        <li><strong>Çek / Gör / Artır / Pas / Rest:</strong> Mevcut bahse göre aksiyon al.</li>
        <li>En iyi 5 kartlık kombinasyon (Floş Royal > Kare > Ful > Floş > Kent > Üçlü > Döper > Per > Yüksek Kart) potu kazanır.</li>
      </ul>`,
    satranc: `
      <h4>Satranç Kuralları</h4>
      <ul>
        <li>Beyaz her zaman ilk başlar. Kendi taşını seçip yeşil noktalı yasal karelere tıkla.</li>
        <li><strong>Rok (O-O / O-O-O):</strong> Şah ve kale hareket etmemişse ve aradaki kareler tehdit altında değilse yapılabilir.</li>
        <li><strong>Geçerken Alma & Terfi:</strong> Piyon son sıraya ulaştığında Vezir, Kale, Fil veya At seçebilirsin.</li>
      </ul>`,
    tavla: `
      <h4>Türk Tavlası Kuralları</h4>
      <ul>
        <li>Zarı at ve 15 pulunu kendi evine taşıyıp dışarı topla (çift zarda 4 hamle hakkı!).</li>
        <li>Rakibin tek pulu (açığı) üzerine inersen pulu <strong>kırarsın</strong>; rakip kırıktan girmeden diğer pulları oynayamaz.</li>
        <li><strong>Otomatik Kapı Al</strong> seçeneği açıkken zar attığında güvenli kapıları otomatik kapatabilir veya tahtadaki 🏰 butonlarıyla tek tıkla kapı alabilirsin. Yanlış hamle yaptıysan turu onaylamadan <strong>↩️ Geri Al</strong> butonunu kullan.</li>
        <li>Tüm pulların evindeyken zar değerine göre pulları topla. Rakip tek pul toplayamadan bitirirsen <strong>Mars (2 Puan)</strong>!</li>
      </ul>`,
    uno: `
      <h4>UNO Kuralları</h4>
      <ul>
        <li>Ortadaki açık kartın <strong>rengi</strong> veya <strong>sembolü/sayısı</strong> ile eşleşen bir kart at; uygun kartın yoksa desteden çek.</li>
        <li><strong>Pas (⊘), Yön Değiştir (⇄), +2, Renk Seç ve +4</strong> özel kartlardır.</li>
        <li>Elinde son 2 veya 1 kart kaldığında <strong>UNO!</strong> butonuna basmayı unutma — aksi halde rakipler yakalayıp +2 ceza kesebilir!</li>
      </ul>`,
    monopoly: `
      <h4>Monopoly Kuralları</h4>
      <ul>
        <li>Zar atıp tahta etrafında ilerle; Başlangıç karesinden her geçişte <strong>+200₺</strong> alırsın.</li>
        <li>Sahipsiz semtleri, istasyonları ve idareleri satın al; rakipler gelince kira tahsil et.</li>
        <li>Aynı renk grubunun tamamını alınca merkezdeki tapu yönetiminden <strong>Ev 🏠 / Otel 🏨</strong> kurabilirsin.</li>
        <li>Eksik tapunu tamamlamak için <strong>🤝 Takas / Satın Alma Teklifi</strong> ile nakit veya mülk takası yapabilirsin (ev kurulu gruplar takas edilemez).</li>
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
    const styleAttr = opts.style ? `style="${escapeHtml(opts.style)}"` : '';
    if (!card || opts.faceDown) {
      return `<div class="card-visual back ${opts.extraClass || ''}" ${styleAttr} ${opts.dataAttr || ''}></div>`;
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
      <div class="${cls}" ${styleAttr} data-card-id="${escapeHtml(card.id)}" ${opts.dataAttr || ''} title="${opts.title ? escapeHtml(opts.title) : ''}">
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

  const OKEY_PIPS = {
    red: '♥',
    black: '♠',
    blue: '♦',
    yellow: '♣',
    fake: '★'
  };

  function renderOkeyTileHtml(tile, okeySpec, opts = {}) {
    const styleAttr = opts.style ? `style="${escapeHtml(opts.style)}"` : '';
    if (!tile || opts.faceDown) {
      return `<div class="okey-tile back ${opts.extraClass || ''}" ${styleAttr} ${opts.dataAttr || ''}></div>`;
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
    const pip = OKEY_PIPS[tile.isFake ? 'fake' : tile.color] || '●';
    return `
      <div class="${cls}" ${styleAttr} data-tile-id="${escapeHtml(tile.id)}" ${opts.draggable ? 'draggable="true"' : ''} ${opts.dataAttr || ''}
           title="${tile.isFake ? 'Sahte Okey' : (isWild ? 'Gerçek Okey (Joker)' : '')}">
        <span class="tile-num">${numText}</span>
        <span class="tile-pip">${pip}</span>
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
    if (gameId === 'okey101') {
      const ot = options.openThreshold || 101;
      const rounds = options.totalRounds || 5;
      const gm = options.gameMode || 'klasik';
      const pm = options.penaltyMode || 'standart';
      return `
        <div class="option-item">
          <span>Oyun Türü:</span>
          <select data-opt="gameMode" ${dis}>
            <option value="klasik" ${gm === 'klasik' ? 'selected' : ''}>Klasik 101 (Sabit)</option>
            <option value="katlamali" ${gm === 'katlamali' ? 'selected' : ''}>Katlamalı 101 (Artan Baraj)</option>
          </select>
        </div>
        <div class="option-item">
          <span>Cezalar:</span>
          <select data-opt="penaltyMode" ${dis}>
            <option value="standart" ${pm === 'standart' ? 'selected' : ''}>Resmi Cezalar (+101)</option>
            <option value="relaxed" ${pm === 'relaxed' ? 'selected' : ''}>Rahat Mod (Cezasız)</option>
          </select>
        </div>
        <div class="option-item">
          <span>Başlangıç Limiti:</span>
          <select data-opt="openThreshold" ${dis}>
            <option value="81" ${ot === 81 ? 'selected' : ''}>81 Puan (Hızlı)</option>
            <option value="101" ${ot === 101 ? 'selected' : ''}>101 Puan (Klasik)</option>
          </select>
        </div>
        <div class="option-item">
          <span>El Sayısı:</span>
          <select data-opt="totalRounds" ${dis}>
            <option value="3" ${rounds === 3 ? 'selected' : ''}>3 El</option>
            <option value="5" ${rounds === 5 ? 'selected' : ''}>5 El (Klasik)</option>
            <option value="7" ${rounds === 7 ? 'selected' : ''}>7 El</option>
          </select>
        </div>`;
    }
    if (gameId === 'blackjack') {
      const sc = options.startChips || 1000;
      return `
        <div class="option-item">
          <span>Başlangıç Çipi:</span>
          <select data-opt="startChips" ${dis}>
            <option value="500" ${sc === 500 ? 'selected' : ''}>500₺</option>
            <option value="1000" ${sc === 1000 ? 'selected' : ''}>1000₺</option>
            <option value="2500" ${sc === 2500 ? 'selected' : ''}>2500₺</option>
          </select>
        </div>`;
    }
    if (gameId === 'poker') {
      const sc = options.startChips || 1000;
      const bb = options.bigBlind || 20;
      return `
        <div class="option-item">
          <span>Başlangıç Çipi:</span>
          <select data-opt="startChips" ${dis}>
            <option value="500" ${sc === 500 ? 'selected' : ''}>500 Çip</option>
            <option value="1000" ${sc === 1000 ? 'selected' : ''}>1000 Çip</option>
            <option value="2500" ${sc === 2500 ? 'selected' : ''}>2500 Çip</option>
          </select>
        </div>
        <div class="option-item">
          <span>Kör Bahis (SB/BB):</span>
          <select data-opt="bigBlind" ${dis}>
            <option value="20" ${bb === 20 ? 'selected' : ''}>10 / 20</option>
            <option value="50" ${bb === 50 ? 'selected' : ''}>25 / 50</option>
            <option value="100" ${bb === 100 ? 'selected' : ''}>50 / 100</option>
          </select>
        </div>`;
    }
    if (gameId === 'tavla') {
      const ts = options.targetScore || 3;
      return `
        <div class="option-item">
          <span>Bitiş Puanı:</span>
          <select data-opt="targetScore" ${dis}>
            <option value="1" ${ts === 1 ? 'selected' : ''}>Tek El (1 Puan)</option>
            <option value="3" ${ts === 3 ? 'selected' : ''}>3 Puan</option>
            <option value="5" ${ts === 5 ? 'selected' : ''}>5 Puan</option>
          </select>
        </div>`;
    }
    if (gameId === 'uno') {
      const ts = options.targetScore || 300;
      return `
        <div class="option-item">
          <span>Hedef Puan:</span>
          <select data-opt="targetScore" ${dis}>
            <option value="200" ${ts === 200 ? 'selected' : ''}>200 Puan</option>
            <option value="300" ${ts === 300 ? 'selected' : ''}>300 Puan</option>
            <option value="500" ${ts === 500 ? 'selected' : ''}>500 Puan</option>
          </select>
        </div>`;
    }
    if (gameId === 'monopoly') {
      const sm = options.startMoney || 1500;
      return `
        <div class="option-item">
          <span>Başlangıç Parası:</span>
          <select data-opt="startMoney" ${dis}>
            <option value="1500" ${sm === 1500 ? 'selected' : ''}>1500₺ (Klasik)</option>
            <option value="2000" ${sm === 2000 ? 'selected' : ''}>2000₺ (Zengin)</option>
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
          <tr><th>Oyuncu</th><th class="num">Bu El</th><th class="num">Pişti</th><th class="num">Toplam</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}${view.options.teamMode ? ` <small>(T${p.team + 1})</small>` : ''}</td>
              <td class="num">+${p.roundPts || 0}</td>
              <td class="num">${p.pistiCount}</td>
              <td class="num"><strong>${p.liveTotal ?? p.score}</strong></td>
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
    if (view.gameId === 'okey101') {
      return `
        <h4><span>101 Puan (Düşük Kazanır)</span><span>${view.round}/${view.options.totalRounds}</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Durum / Ceza</th><th class="num">Puan</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.opened ? 'Açtı' : `${p.tileCount} taş`}${p.penaltyPts ? ` <small style="color:#fca5a5">(+${p.penaltyPts}c)</small>` : ''}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'blackjack') {
      return `
        <h4><span>Blackjack Kasa</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Bahis</th><th class="num">Çip</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.hands?.length ? p.hands.reduce((s, h) => s + h.bet, 0) : (p.hasBet ? p.pendingBet : '-')}</td>
              <td class="num"><strong>${p.chips}₺</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'poker') {
      return `
        <h4><span>Hold'em Çipleri</span><span>Pot: ${view.pot}</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Bahis</th><th class="num">Çip</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}${p.folded ? ' (Pas)' : ''}</td>
              <td class="num">${p.totalBet}</td>
              <td class="num"><strong>${p.chips}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'satranc') {
      return `
        <h4><span>Satranç Skor</span><span>${view.round}. Parti</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Taş</th><th class="num">Skor</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.color === 'w' ? '♔ Beyaz' : '♚ Siyah'}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'tavla') {
      return `
        <h4><span>Tavla (Hedef ${view.options.targetScore})</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Toplanan</th><th class="num">Skor</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)} (${p.color === 'w' ? '⚪' : '⚫'})</td>
              <td class="num">${p.borneOff}/15</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'uno') {
      return `
        <h4><span>UNO (Hedef ${view.options.targetScore})</span><span>${view.round}. El</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Kart</th><th class="num">Puan</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${escapeHtml(p.name)}</td>
              <td class="num">${p.cardCount}</td>
              <td class="num"><strong>${p.score}</strong></td>
            </tr>`).join('')}
        </table>`;
    }
    if (view.gameId === 'monopoly') {
      return `
        <h4><span>Monopoly Varlık</span><span>Nakit / Net</span></h4>
        <table class="score-table">
          <tr><th>Oyuncu</th><th class="num">Nakit</th><th class="num">Servet</th></tr>
          ${view.players.map((p) => `
            <tr>
              <td>${p.token} ${escapeHtml(p.name)}</td>
              <td class="num">${p.bankrupt ? 'İflas' : `${p.money}₺`}</td>
              <td class="num"><strong>${p.score}₺</strong></td>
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

  function getOpponentPositions(count) {
    if (count === 1) return ['pos-top'];
    if (count === 2) return ['pos-top-right', 'pos-top-left'];
    if (count === 3) return ['pos-right', 'pos-top', 'pos-left'];
    if (count === 4) return ['pos-right', 'pos-top-right', 'pos-top-left', 'pos-left'];
    return ['pos-right', 'pos-top-right', 'pos-top', 'pos-top-left', 'pos-left'];
  }

  function renderSeatBadge(p, metaText, isTurn, extraCls = '', isBottomMe = false) {
    const avatar = p.isBot ? '🤖' : escapeHtml((p.name || '?')[0].toUpperCase());
    const seatAttr = isBottomMe && p && typeof p.seat === 'number' ? `data-seat-idx="${p.seat}"` : '';
    return `
      <div class="seat-badge ${isTurn ? 'turn' : ''} ${extraCls}" ${seatAttr}>
        <div class="seat-badge-avatar">${avatar}</div>
        <div class="seat-badge-info">
          <span class="pod-name">${escapeHtml(p.name)}</span>
          <span class="pod-meta">${metaText}</span>
        </div>
      </div>`;
  }

  function getMoveTagForSeat() {
    return '';
  }

  function renderUnoCardHtml(card, opts = {}) {
    if (!card || opts.faceDown) {
      return `<div class="uno-card uno-back ${opts.extraClass || ''}"><span class="uno-oval">UNO</span></div>`;
    }
    const symMap = { skip: '⊘', reverse: '⇄', draw2: '+2', wild: '🎨', wild4: '+4' };
    const display = symMap[card.value] || card.value;
    const cls = [
      'uno-card',
      `uno-${card.color}`,
      opts.hand ? 'uno-hand-card' : '',
      opts.playable ? 'playable' : '',
      opts.disabled ? 'disabled' : '',
      opts.extraClass || ''
    ].filter(Boolean).join(' ');
    return `
      <div class="${cls}" ${opts.dataAttr || ''} title="${escapeHtml(card.value)}">
        <span class="uno-corner top">${escapeHtml(display)}</span>
        <span class="uno-oval">${escapeHtml(display)}</span>
        <span class="uno-corner bot">${escapeHtml(display)}</span>
      </div>`;
  }

  function renderOkeyCornerAndOpps(view, others, me, positions, isMyTurn, activeGame, drawAction, finishAction) {
    let html = others.map((p, idx) => {
      const pos = positions[idx] || 'pos-top';
      const isTurn = activeGame && p.id === view.turnPlayerId;
      const isVert = pos === 'pos-left' || pos === 'pos-right';
      const rackStrip = isVert
        ? `<div class="opp-istaka-v" title="${escapeHtml(p.name)} ıstakası"></div>`
        : `<div class="opp-istaka-h" title="${escapeHtml(p.name)} ıstakası"></div>`;
      const extraStatus = view.gameId === 'okey101'
        ? (p.opened ? `<span class="pod-badge" style="color:#86efac">${p.openedMode === 'pairs' ? 'Çift' : 'Açtı'}</span>` : '')
        : '';
      return `
        <div class="seat-slot ${pos}" data-seat-idx="${p.seat}">
          ${rackStrip}
          ${renderSeatBadge(p, `<span class="pod-badge">${p.score}p</span><span>${p.tileCount} taş</span>${extraStatus}`, isTurn)}
        </div>`;
    }).join('');

    const rightP = others[0];
    const topP = others[1];
    const leftP = others[2];
    const canDrawLeft = isMyTurn && view.phase === 'draw' && !!leftP?.topDiscard;
    const canDropMine = isMyTurn && view.phase === 'discard';

    html += `
      <div class="corner-discard tl" data-corner-seat="${topP?.seat ?? ''}" title="${escapeHtml(topP?.name || '')} attığı taş">
        ${topP?.topDiscard ? renderOkeyTileHtml(topP.topDiscard, view.okeySpec) : `<span class="corner-label">${escapeHtml(topP?.name || '')}</span>`}
      </div>
      <div class="corner-discard tr" data-corner-seat="${rightP?.seat ?? ''}" title="${escapeHtml(rightP?.name || '')} attığı taş">
        ${rightP?.topDiscard ? renderOkeyTileHtml(rightP.topDiscard, view.okeySpec) : `<span class="corner-label">${escapeHtml(rightP?.name || '')}</span>`}
      </div>
      <div class="corner-discard bl ${canDrawLeft ? 'draw-ready' : ''}" data-corner-seat="${leftP?.seat ?? ''}"
           ${canDrawLeft ? `data-action="${drawAction}" title="Soldan taş al"` : ''}>
        ${leftP?.topDiscard ? renderOkeyTileHtml(leftP.topDiscard, view.okeySpec) : '<span class="corner-label">Sol Taş</span>'}
        ${canDrawLeft ? '<span class="corner-label" style="color:#86efac">AL</span>' : ''}
      </div>
      <div class="corner-discard br ${canDropMine ? 'drop-ready' : ''}" data-corner-seat="${me?.seat ?? ''}"
           ${canDropMine ? 'data-drop-discard="1" data-action="okey-discard-zone" title="Taşı buraya sürükle veya tıkla at"' : ''}>
        ${me.topDiscard ? renderOkeyTileHtml(me.topDiscard, view.okeySpec) : '<span class="corner-label">Atılan</span>'}
        ${canDropMine ? '<span class="corner-label" style="color:var(--gold)">BURAYA AT</span>' : ''}
      </div>`;
    return html;
  }

  function analyzeRackGroupsFor101(rackSlots, tileById, okeySpec) {
    const engine = root.KM?.Games?.okey101;
    const validSeries = [];
    const validPairs = [];
    const invalidNotes = [];
    if (!engine) return { validSeries, validPairs, invalidNotes, seriesTotal: 0, pairCount: 0 };

    const scanRow = (start, end) => {
      let cur = [];
      for (let i = start; i <= end; i++) {
        const tid = rackSlots[i];
        const t = tid ? tileById.get(tid) : null;
        if (t) {
          cur.push(t);
        } else if (cur.length > 0) {
          classify(cur);
          cur = [];
        }
      }
      if (cur.length > 0) classify(cur);
    };

    const classify = (tiles) => {
      if (tiles.length === 1) return;
      if (tiles.length === 2) {
        const vp = engine.validateMeldGroup(tiles, okeySpec, 'pairs');
        if (vp.valid) validPairs.push({ tiles, ids: tiles.map((x) => x.id), points: vp.points });
        return;
      }
      const vs = engine.validateMeldGroup(tiles, okeySpec, 'series');
      if (vs.valid) {
        validSeries.push({ tiles, ids: tiles.map((x) => x.id), points: vs.points });
      } else {
        const split = engine.autoSplitSelectedTiles(tiles, okeySpec, 'mixed');
        if (split) {
          split.groups.forEach((g) => {
            const targetList = g.kind === 'pair' ? validPairs : validSeries;
            targetList.push({ tiles: g.slots, ids: g.slots.map((x) => x.id), points: g.points });
          });
        } else {
          invalidNotes.push({ label: tiles.map((x) => x.isFake ? '★' : x.number).join('-'), reason: vs.reason });
        }
      }
    };

    scanRow(0, 13);
    scanRow(14, 27);

    const seriesTotal = validSeries.reduce((s, g) => s + g.points, 0);
    return { validSeries, validPairs, invalidNotes, seriesTotal, pairCount: validPairs.length };
  }

  function renderOkey101Parts(view, uiState, me, others, positions, isMyTurn, activeGame, animateDeal) {
    const opponentsHtml = renderOkeyCornerAndOpps(view, others, me, positions, isMyTurn, activeGame, 'okey-draw-discard', 'okey-finish');
    const engine = root.KM?.Games?.okey101;
    const rackSlots = uiState.okeyRackSlots || new Array(28).fill(null);
    const tileById = new Map((me.hand || []).map((t) => [t.id, t]));
    const selTile = uiState.selectedOkeyTileId ? tileById.get(uiState.selectedOkeyTileId) : null;
    const openBar = view.currentOpenBar || view.options.openThreshold || 101;
    const pairBar = view.minPairBar || 5;

    const canDraw = isMyTurn && view.phase === 'draw';
    const canFinish = isMyTurn && view.phase === 'discard' && !!selTile && me.hand?.length === 1;
    const canInteractTable = isMyTurn && view.phase === 'discard' && me.opened && !!selTile;

    const isOkeyWild = (t) => !!(t && !t.isFake && t.color === view.okeySpec.color && t.number === view.okeySpec.number);

    const meldsHtml = view.tableMelds.length > 0
      ? `<div class="okey101-melds-board">
          ${view.tableMelds.map((m) => {
            const evalRes = canInteractTable && engine ? engine.evaluateTileOnMeld(m, selTile, view.okeySpec) : null;
            const canSteal = evalRes && evalRes.action === 'steal_okey';
            const canAdd = evalRes && evalRes.action === 'extend' && (me.hand?.length || 0) > 1;
            const hasWildInside = m.tiles.some((t) => isOkeyWild(t));
            const cls = [
              'okey101-meld-group',
              canSteal ? 'can-steal-okey' : (canAdd ? 'can-add' : ''),
              hasWildInside ? 'has-wild-okey' : ''
            ].filter(Boolean).join(' ');
            const actionAttr = (canSteal || canAdd)
              ? `data-action="okey101-add-meld" data-meld-id="${escapeHtml(m.id)}" title="${canSteal ? 'Elindeki gerçek taşı koyup masadaki Okey\'i ıstakana al!' : 'Seçili taşı bu pere işle'}"`
              : '';
            return `
              <div class="${cls}" ${actionAttr}>
                <span class="meld-owner-tag">
                  ${escapeHtml(m.ownerName)}
                  ${canSteal ? '<strong class="steal-pill">★ Okey Al</strong>' : (canAdd ? '<strong class="add-pill">+ İşle</strong>' : (hasWildInside ? '<small style="color:#fde047"> ★</small>' : ''))}
                </span>
                <div class="meld-tiles-row">
                  ${m.tiles.map((t) => renderOkeyTileHtml(t, view.okeySpec, { extraClass: 'meld-mini' })).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>`
      : `<div class="okey101-empty-melds">Henüz açılmış per yok (${openBar} puan seri/per veya ${pairBar} çift ile açılır).</div>`;

    const rackAnalysis = analyzeRackGroupsFor101(rackSlots, tileById, view.okeySpec);
    const totalHandTiles = (me.hand || []).length;
    const tableHasPairs = !!view.tableHasPairs;
    const allowSeriesRack = me.opened ? me.openedMode === 'series' : rackAnalysis.seriesTotal >= openBar;
    const allowPairsRack = me.opened ? (me.openedMode === 'pairs' || tableHasPairs) : rackAnalysis.pairCount >= pairBar;
    const rackChosenIds = new Set();
    const rackChosenSeries = [];
    const rackChosenPairs = [];
    if (allowSeriesRack) {
      for (const g of rackAnalysis.validSeries) {
        if (totalHandTiles - rackChosenIds.size - g.ids.length >= 1) {
          rackChosenSeries.push(g);
          g.ids.forEach((id) => rackChosenIds.add(id));
        }
      }
    }
    if (allowPairsRack) {
      for (const g of rackAnalysis.validPairs) {
        if (g.ids.every((id) => !rackChosenIds.has(id)) && totalHandTiles - rackChosenIds.size - g.ids.length >= 1) {
          rackChosenPairs.push(g);
          g.ids.forEach((id) => rackChosenIds.add(id));
        }
      }
    }
    const rackCanOpen = isMyTurn && view.phase === 'discard' && (rackChosenSeries.length > 0 || rackChosenPairs.length > 0);
    const rackOpenSeriesPts = rackChosenSeries.reduce((s, g) => s + g.points, 0);
    const rackOpenBtnLabel = rackChosenSeries.length > 0 && rackChosenPairs.length > 0
      ? `${rackOpenSeriesPts}p + ${rackChosenPairs.length} Çift`
      : (rackChosenPairs.length > 0 ? `${rackChosenPairs.length} Çift` : `${rackOpenSeriesPts}p`);

    // Selected-tiles builder calculation
    let stagedTrayHtml = '';
    if (uiState.okey101MeldMode) {
      const pickTiles = (uiState.okey101PickIds || []).map((id) => tileById.get(id)).filter(Boolean);
      const stagedTilesList = (uiState.okey101StagedGroups || []).map((grp) => grp.map((id) => tileById.get(id)).filter(Boolean)).filter((g) => g.length > 0);
      let liveTotalPts = 0;
      let stagedPairCount = 0;
      let stagedSeriesCount = 0;
      let allSelectedValid = true;
      const canSeriesPick = !me.opened || me.openedMode === 'series';
      const canPairsPick = !me.opened || me.openedMode === 'pairs' || tableHasPairs;
      const modeHint = me.opened
        ? (canSeriesPick && canPairsPick ? 'mixed' : (canPairsPick ? 'pairs' : 'series'))
        : (pickTiles.length === 2 && stagedTilesList.length === 0 ? 'pairs' : 'series');

      const inspectBatch = (batch) => {
        if (!engine || batch.length === 0) return;
        const split = engine.autoSplitSelectedTiles(batch, view.okeySpec, modeHint);
        const allowed = split && (!me.opened || split.groups.every((g) => (g.kind === 'pair' ? canPairsPick : canSeriesPick)));
        if (allowed) {
          liveTotalPts += split.points;
          stagedPairCount += split.groups.filter((g) => g.kind === 'pair').length;
          stagedSeriesCount += split.groups.filter((g) => g.kind !== 'pair').length;
        } else {
          allSelectedValid = false;
        }
      };
      stagedTilesList.forEach(inspectBatch);
      if (pickTiles.length > 0) inspectBatch(pickTiles);

      const usedPickCount = stagedTilesList.reduce((s, g) => s + g.length, 0) + pickTiles.length;
      const enoughLeft = totalHandTiles - usedPickCount >= 1;
      const meetsBar = me.opened
        ? (usedPickCount >= 2 && allSelectedValid && enoughLeft)
        : ((modeHint === 'pairs' ? stagedPairCount >= pairBar : liveTotalPts >= openBar) && allSelectedValid && enoughLeft);

      const sumText = (me.opened && stagedPairCount > 0 && stagedSeriesCount > 0)
        ? `${liveTotalPts}p + ${stagedPairCount} çift`
        : (stagedPairCount > 0 && stagedSeriesCount === 0
          ? `${stagedPairCount}${me.opened ? '' : `/${pairBar}`} çift`
          : `${liveTotalPts}${me.opened ? 'p' : `/${openBar} puan`}`);

      stagedTrayHtml = `
        <div class="okey101-builder-bar">
          <div class="builder-row">
            <span>Seçilen (${usedPickCount} taş · <strong style="color:${meetsBar ? '#86efac' : '#fde047'}">${sumText}</strong>):</span>
            <button class="btn-secondary btn-sm" data-action="okey101-stage-group" ${pickTiles.length >= 2 ? '' : 'disabled'}>➕ Ayrı Grup Yap</button>
            <button class="btn-gold btn-sm" data-action="okey101-commit-melds" ${meetsBar ? '' : 'disabled'}>🚀 Masaya Aç</button>
            <button class="btn-ghost btn-sm" data-action="okey101-clear-build">Temizle</button>
          </div>
          ${!allSelectedValid && usedPickCount > 0 ? `<small style="color:#fca5a5;">Seçtiğin bazı taşlar geçerli bir per/seri${canPairsPick ? ' veya çift' : ''} oluşturmuyor (12-13-1 geçersizdir).</small>` : ''}
          ${!enoughLeft && usedPickCount > 0 ? `<small style="color:#fca5a5;">Son 1 taşı atmak için elinde bırakmalısın.</small>` : ''}
        </div>`;
    }

    const showPairBadges = !me.opened || me.openedMode === 'pairs' || tableHasPairs;
    const rackPreviewBadges = (rackAnalysis.validSeries.length > 0 || (showPairBadges && rackAnalysis.validPairs.length > 0) || rackAnalysis.invalidNotes.length > 0)
      ? `<div class="rack-101-status">
          ${rackAnalysis.validSeries.map((g) => `<span class="rack-grp-ok">${g.tiles.map((t) => t.isFake ? '★' : t.number).join('-')} (${g.points}p)</span>`).join('')}
          ${showPairBadges ? rackAnalysis.validPairs.map((g) => `<span class="rack-grp-ok">${g.tiles.map((t) => t.isFake ? '★' : t.number).join('-')} (Çift)</span>`).join('') : ''}
          ${rackAnalysis.invalidNotes.map((inv) => `<span class="rack-grp-err" title="${escapeHtml(inv.reason)}">${escapeHtml(inv.label)} ✕</span>`).join('')}
          ${!me.opened && rackAnalysis.validSeries.length > 0 ? `<span class="rack-sum-pill ${rackAnalysis.seriesTotal >= openBar ? 'ok' : ''}">Istaka: ${rackAnalysis.seriesTotal}/${openBar}p</span>` : ''}
          ${!me.opened && rackAnalysis.validPairs.length > 0 ? `<span class="rack-sum-pill ${rackAnalysis.pairCount >= pairBar ? 'ok' : ''}">${rackAnalysis.pairCount}/${pairBar} Çift</span>` : ''}
        </div>`
      : '';

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="okey-center-board compact-101">
        <div class="okey-pile-box">
          ${renderOkeyTileHtml(view.gosterge, view.okeySpec)}
          <small style="color:var(--gold);font-weight:700;">Gösterge (Okey: ${view.okeySpec.number})</small>
        </div>
        <div class="okey-pile-box">
          <div class="okey-deck-wrap" data-okey-deck="1" ${canDraw ? 'data-action="okey-draw-deck" title="Ortadan taş çek"' : ''}>
            ${renderOkeyTileHtml({ id: 'deck', number: 0 }, view.okeySpec, { faceDown: true, extraClass: canDraw ? 'selected' : '' })}
            <span class="okey-deck-count">${view.deckCount}</span>
          </div>
          <small>${canDraw ? '👉 Çek' : 'Orta'}</small>
        </div>
        <div class="okey-pile-box">
          <div class="okey-finish-zone" data-action="okey-finish" data-drop-finish="1"
               style="${canFinish ? 'border-color:var(--gold);background:rgba(234,179,84,0.2)' : ''}">
            <span style="font-size:1.2rem">🏁</span>
            <small style="color:var(--gold);font-weight:700;">BİT</small>
          </div>
          <small>Son Taş</small>
        </div>
      </div>
      ${meldsHtml}
      ${rackPreviewBadges}
      ${stagedTrayHtml}`;

    const pickSet = new Set(uiState.okey101PickIds || []);
    const stagedSet = new Set((uiState.okey101StagedGroups || []).flat());
    const renderRow = (offset) => {
      let cells = '';
      for (let i = 0; i < 14; i++) {
        const slotIdx = offset + i;
        const tid = rackSlots[slotIdx];
        const tile = tid ? tileById.get(tid) : null;
        const extra = [
          tile && animateDeal ? 'anim-deal' : '',
          tile && pickSet.has(tile.id) ? 'picked-101' : '',
          tile && stagedSet.has(tile.id) ? 'staged-101' : ''
        ].filter(Boolean).join(' ');
        cells += `
          <div class="istaka-slot" data-rack-slot="${slotIdx}">
            ${tile ? renderOkeyTileHtml(tile, view.okeySpec, {
              selected: !uiState.okey101MeldMode && uiState.selectedOkeyTileId === tile.id,
              draggable: !uiState.okey101MeldMode,
              extraClass: extra,
              style: tile && animateDeal ? `--deal-delay:${Math.min(slotIdx % 14, 8) * 10}ms` : ''
            }) : ''}
          </div>`;
      }
      return `<div class="istaka-row">${cells}</div>`;
    };

    const readyHint = !me.opened
      ? `Oto Max: ${view.myBestOpenPoints}/${openBar}p`
      : (me.openedMode === 'pairs' ? 'Çift Açık' : (tableHasPairs ? 'Seri + Çift Açık' : 'Seri Açık'));

    const autoBtnLabel = !me.opened
      ? (view.myPairCount >= pairBar && view.myBestOpenPoints < openBar
          ? `⚡ Oto Aç (${view.myPairCount} Çift)`
          : `⚡ Oto Aç (${view.myBestOpenPoints}p)`)
      : (me.openedMode === 'pairs'
          ? `⚡ Oto Aç (${view.myPairCount} Çift)`
          : (tableHasPairs && view.myPairCount > 0
              ? (view.myBestOpenPoints > 0 ? `⚡ Oto Aç (${view.myBestOpenPoints}p + ${view.myPairCount} Çift)` : `⚡ Oto Aç (${view.myPairCount} Çift)`)
              : `⚡ Oto Aç (${view.myBestOpenPoints}p)`));

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left">
          <button class="btn-secondary btn-sm" data-action="okey-sort-sets">🀙🀙 Per/Çift</button>
          <button class="btn-secondary btn-sm" data-action="okey-sort-runs">1·2·3 Seri</button>
          ${isMyTurn && view.phase === 'discard' ? `
            ${rackCanOpen ? `
              <button class="btn-primary btn-sm" data-action="okey101-open-rack">
                🚀 Istakadan Aç (${rackOpenBtnLabel})
              </button>` : ''}
            <button class="btn-gold btn-sm" data-action="okey101-auto-open">${autoBtnLabel}</button>
            <button class="btn-secondary btn-sm ${uiState.okey101MeldMode ? 'active-pill' : ''}" data-action="okey101-toggle-build">
              ${uiState.okey101MeldMode ? '✓ Seçimi Kapat' : '🧩 Seçerek Aç'}
            </button>
            ${view.canReturnLeftDiscard ? `<button class="btn-danger btn-sm" data-action="okey101-return-left" title="Soldan aldığını geri koy (+101 ceza)">↩️ Geri Koy</button>` : ''}
          ` : ''}
        </div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.score}p</span><span>${readyHint}</span>`, isMyTurn && activeGame, '', true)}
        <div class="controls-right">
          ${isMyTurn && view.phase === 'discard' ? `
            <button class="btn-primary btn-sm" data-action="okey-discard" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>Taşı At</button>
            <button class="btn-gold btn-sm" data-action="okey-finish" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>🏁 Bit!</button>
          ` : ''}
        </div>
      </div>
      <div class="istaka" id="okey-istaka">
        ${renderRow(0)}
        ${renderRow(14)}
      </div>`;

    return { opponentsHtml, centerHtml, playerHtml };
  }

  function renderBlackjackParts(view, me, others, positions, isMyTurn, activeGame, animateDeal) {
    const opponentsHtml = others.map((p, idx) => {
      const pos = positions[idx] || 'pos-top';
      const isTurn = view.phase === 'playing' && p.id === view.turnPlayerId;
      const cardsWrap = (p.hands || []).map((h) => `
        <div class="bj-mini-hand">
          <div class="bj-mini-cards">${h.cards.map((c) => renderCardHtml(c, { extraClass: 'bj-card-sm' })).join('')}</div>
          <span class="pod-badge">${h.busted ? 'Yandı' : (h.blackjack ? 'BJ!' : h.eval.total)} (${h.bet}₺)</span>
        </div>`).join('');
      const meta = `<span class="pod-badge">${p.chips}₺</span><span>${p.hasBet ? `${p.pendingBet}₺` : 'Bahis...'}</span>`;
      return `
        <div class="seat-slot ${pos}" data-seat-idx="${p.seat}" style="flex-direction:column;">
          ${renderSeatBadge(p, meta, isTurn)}
          ${cardsWrap}
        </div>`;
    }).join('');

    const dealerCardsHtml = (view.dealerCards || []).map((c, idx) =>
      renderCardHtml(c, {
        faceDown: c === null,
        extraClass: animateDeal ? 'anim-deal' : '',
        style: animateDeal ? `--deal-delay:${idx * 70}ms` : ''
      })
    ).join('');

    const betBar = view.phase === 'betting' && !me.hasBet
      ? `<div class="bid-panel" style="margin-top:8px;">
          <strong style="width:100%;text-align:center;color:var(--gold);font-size:0.86rem;">Bahis Çipini Seç (Mevcut: ${me.chips}₺)</strong>
          ${[25, 50, 100, 250].filter((v) => v <= me.chips).map((v) => `<button class="btn-gold btn-sm" data-bj-bet="${v}">${v}₺</button>`).join('')}
          <button class="btn-primary btn-sm" data-bj-bet="allin">Rest (${me.chips}₺)</button>
        </div>`
      : '';

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="bj-dealer-zone">
        <div class="bj-dealer-head">
          <span>🎩 KRUPİYE (KASA)</span>
          <span class="pod-badge">Skor: ${escapeHtml(view.dealerTotalText)}</span>
        </div>
        <div class="bj-cards-row">${dealerCardsHtml || '<small style="color:var(--text-muted)">Bahisler bekleniyor...</small>'}</div>
        <div class="bj-felt-arc">BLACKJACK 3:2 ÖDER · KRUPİYE 17'DE KALIR</div>
      </div>
      ${betBar}`;

    const myHandsHtml = (me.hands || []).map((h, hIdx) => {
      const isActiveHand = view.phase === 'playing' && isMyTurn && hIdx === me.activeHandIdx;
      const badge = h.busted ? `YANDI (${h.eval.total})` : (h.blackjack ? 'BLACKJACK!' : `${h.eval.total}${h.eval.isSoft ? ' (Yumuşak)' : ''}`);
      return `
        <div class="bj-player-hand ${isActiveHand ? 'active' : ''}">
          <div class="bj-cards-row">
            ${h.cards.map((c, cIdx) => renderCardHtml(c, {
              hand: true,
              extraClass: animateDeal ? 'anim-deal' : '',
              style: animateDeal ? `--deal-delay:${cIdx * 65}ms` : ''
            })).join('')}
          </div>
          <div class="bj-hand-meta">
            <span class="pod-badge">${badge}</span>
            <small>Bahis: ${h.bet}₺</small>
          </div>
        </div>`;
    }).join('');

    const curH = me.hands?.[me.activeHandIdx];
    const canAct = view.phase === 'playing' && isMyTurn && !!curH;
    const canDouble = canAct && curH.cards.length === 2 && me.chips >= curH.bet;
    const valFn = (c) => (c.rank === 'A' ? 11 : (['K', 'Q', 'J', '10'].includes(c.rank) ? 10 : Number(c.rank)));
    const canSplit = canAct && me.hands.length === 1 && curH.cards.length === 2 && valFn(curH.cards[0]) === valFn(curH.cards[1]) && me.chips >= curH.bet;

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left">
          ${canAct ? `
            <button class="btn-primary btn-sm" data-action="bj-hit">🃏 Kart Çek</button>
            <button class="btn-secondary btn-sm" data-action="bj-stand">✋ Kal</button>
          ` : ''}
        </div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.chips}₺</span><span>${view.phase === 'betting' ? (me.hasBet ? `Bahis: ${me.pendingBet}₺` : 'Bahis Bekliyor') : (isMyTurn ? 'Sıra Sende' : 'Bekliyor')}</span>`, isMyTurn && activeGame, '', true)}
        <div class="controls-right">
          ${canDouble ? `<button class="btn-gold btn-sm" data-action="bj-double">2x Katla</button>` : ''}
          ${canSplit ? `<button class="btn-gold btn-sm" data-action="bj-split">✂ Böl</button>` : ''}
        </div>
      </div>
      <div class="cards-hand-wrap"><div class="bj-my-hands-wrap">${myHandsHtml || '<span class="hint-text">Bahis onayı sonrasında kartlar dağıtılacak.</span>'}</div></div>`;

    return { opponentsHtml, centerHtml, playerHtml };
  }

  function renderPokerParts(view, me, others, positions, isMyTurn, activeGame, animateDeal) {
    const opponentsHtml = others.map((p, idx) => {
      const pos = positions[idx] || 'pos-top';
      const isTurn = activeGame && p.id === view.turnPlayerId;
      const isDealer = p.seat === view.dealerSeat;
      const holeHtml = p.eliminated ? '' : `
        <div class="poker-mini-hole">
          ${p.hand
            ? p.hand.map((c) => renderCardHtml(c, { extraClass: 'bj-card-sm' })).join('')
            : Array.from({ length: p.cardCount || 0 }, () => '<div class="card-visual back bj-card-sm"></div>').join('')}
        </div>`;
      const meta = `<span class="pod-badge">${p.chips}</span>${isDealer ? '<span class="dealer-btn-pill">D</span>' : ''}${p.bet > 0 ? `<span>Bahis: ${p.bet}</span>` : ''}${p.lastLabel ? `<span>· ${escapeHtml(p.lastLabel)}</span>` : ''}`;
      return `
        <div class="seat-slot ${pos}" data-seat-idx="${p.seat}" style="flex-direction:column;">
          ${renderSeatBadge(p, meta, isTurn, p.folded || p.eliminated ? 'eliminated' : '')}
          ${holeHtml}
        </div>`;
    }).join('');

    const streetMap = { preflop: 'PRE-FLOP', flop: 'FLOP', turn: 'TURN', river: 'RIVER', round_over: 'SHOWDOWN', match_over: 'MAÇ SONU' };
    const boardSlots = Array.from({ length: 5 }, (_, i) => {
      const c = view.communityCards[i];
      return c
        ? renderCardHtml(c, { extraClass: 'poker-comm-card' })
        : `<div class="poker-comm-placeholder"></div>`;
    }).join('');

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="poker-center-felt">
        <div class="poker-pot-row">
          <span class="poker-pot-badge">🏆 POT: ${view.pot}</span>
          <span class="pod-badge">${streetMap[view.phase] || ''}</span>
        </div>
        <div class="poker-community-row">${boardSlots}</div>
      </div>`;

    const owed = Math.max(0, view.currentBet - me.bet);
    const maxStreet = me.bet + me.chips;
    const minRaiseTarget = Math.min(maxStreet, view.currentBet + view.minRaise);
    const potRaiseTarget = Math.min(maxStreet, Math.max(minRaiseTarget, view.currentBet + Math.max(view.minRaise, view.pot)));
    const canRaise = isMyTurn && activeGame && !me.folded && me.chips > owed && maxStreet > view.currentBet;

    const myCardsHtml = (me.hand || []).map((c, idx) =>
      renderCardHtml(c, {
        hand: true,
        extraClass: [me.folded ? 'disabled' : '', animateDeal ? 'anim-deal' : ''].filter(Boolean).join(' '),
        style: animateDeal ? `--deal-delay:${idx * 70}ms` : ''
      })
    ).join('');

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left">
          ${isMyTurn && activeGame && !me.folded ? `
            <button class="btn-danger btn-sm" data-action="poker-fold">Pas Geç</button>
            ${owed === 0
              ? `<button class="btn-secondary btn-sm" data-action="poker-check">✓ Çek (Check)</button>`
              : `<button class="btn-primary btn-sm" data-action="poker-call">Gör (${Math.min(me.chips, owed)})</button>`}
          ` : ''}
          ${view.myBestHand ? `<span class="pod-badge">El: ${escapeHtml(view.myBestHand)}</span>` : ''}
        </div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.chips} Çip</span>${me.seat === view.dealerSeat ? '<span class="dealer-btn-pill">D</span>' : ''}<span>${me.bet > 0 ? `Masada: ${me.bet}` : (isMyTurn ? 'Sıra Sende' : 'Bekliyor')}</span>`, isMyTurn && activeGame, me.folded ? 'eliminated' : '', true)}
        <div class="controls-right">
          ${canRaise ? `
            <button class="btn-gold btn-sm" data-poker-raise="${minRaiseTarget}">Artır ${minRaiseTarget}</button>
            ${potRaiseTarget > minRaiseTarget && potRaiseTarget < maxStreet ? `<button class="btn-gold btn-sm" data-poker-raise="${potRaiseTarget}">Pot ${potRaiseTarget}</button>` : ''}
            <button class="btn-primary btn-sm" data-poker-raise="allin">Rest (${maxStreet})</button>
          ` : ''}
        </div>
      </div>
      <div class="cards-hand-wrap"><div class="cards-hand">${myCardsHtml || '<span class="hint-text">Bu elde elindesin veya izlemedesin.</span>'}</div></div>`;

    return { opponentsHtml, centerHtml, playerHtml };
  }

  function renderSatrancParts(view, uiState, me, others, isMyTurn) {
    const CHESS_GLYPHS = {
      wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
      bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
    };
    const opp = others[0] || view.players.find((p) => p.id !== me.id) || view.players[0];
    const flipped = uiState.chessFlipped !== null ? uiState.chessFlipped : (me.color === 'b');
    const rowOrder = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
    const colOrder = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
    const sel = uiState.chessSelected;
    const legalFromSel = sel
      ? (view.legalMoves || []).filter((m) => m.fromR === sel.r && m.fromC === sel.c)
      : [];
    const legalMap = new Map(legalFromSel.map((m) => [`${m.toR},${m.toC}`, m]));

    const oppCaptured = (opp.color === 'w' ? view.capturedByW : view.capturedByB).map((t) => CHESS_GLYPHS[(opp.color === 'w' ? 'b' : 'w') + t]).join('');
    const myCaptured = (me.color === 'w' ? view.capturedByW : view.capturedByB).map((t) => CHESS_GLYPHS[(me.color === 'w' ? 'b' : 'w') + t]).join('');

    let squaresHtml = '';
    for (const r of rowOrder) {
      for (const c of colOrder) {
        const piece = view.board[r][c];
        const isDark = (r + c) % 2 === 1;
        const isSel = sel && sel.r === r && sel.c === c;
        const isLast = view.lastMove && ((view.lastMove.fromR === r && view.lastMove.fromC === c) || (view.lastMove.toR === r && view.lastMove.toC === c));
        const isCheck = view.inCheck && view.inCheck.r === r && view.inCheck.c === c;
        const legalMove = legalMap.get(`${r},${c}`);
        const cls = [
          'chess-sq',
          isDark ? 'dark' : 'light',
          isSel ? 'selected' : '',
          isLast ? 'last-move' : '',
          isCheck ? 'in-check' : '',
          legalMove ? (piece || legalMove.enPassantCapture ? 'legal-capture' : 'legal-move') : ''
        ].filter(Boolean).join(' ');

        const pieceHtml = piece
          ? `<span class="chess-piece ${piece.color === 'w' ? 'white' : 'black'}">${CHESS_GLYPHS[piece.color + piece.type]}</span>`
          : '';
        const coord = `${r === rowOrder[7] ? `<span class="sq-file">${'abcdefgh'[c]}</span>` : ''}${c === colOrder[0] ? `<span class="sq-rank">${8 - r}</span>` : ''}`;
        squaresHtml += `<div class="${cls}" data-chess-sq="${r},${c}">${coord}${pieceHtml}</div>`;
      }
    }

    const promoBar = uiState.chessPromoPending
      ? `<div class="chess-promo-bar">
          <strong>Piyon Terfisi Seç:</strong>
          ${['Q', 'R', 'B', 'N'].map((pt) => `<button class="btn-gold btn-sm" data-chess-promo="${pt}">${CHESS_GLYPHS[me.color + pt]}</button>`).join('')}
          <button class="btn-ghost btn-sm" data-action="chess-promo-cancel">İptal</button>
        </div>`
      : '';

    const movesFormatted = [];
    for (let i = 0; i < view.moveHistory.length; i += 2) {
      movesFormatted.push(`${i / 2 + 1}. ${view.moveHistory[i]}${view.moveHistory[i + 1] ? ' ' + view.moveHistory[i + 1] : ''}`);
    }

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="chess-arena">
        <div class="chess-opp-strip">
          ${renderSeatBadge(opp, `<span class="pod-badge">${opp.color === 'w' ? '♔ Beyaz' : '♚ Siyah'}</span><span>Skor: ${opp.score}</span><span class="chess-caps">${oppCaptured}</span>`, view.phase === 'playing' && opp.id === view.turnPlayerId)}
          <div style="display:flex;gap:6px;">
            <button class="btn-secondary btn-sm" data-action="chess-flip">🔄 Çevir</button>
            ${view.phase === 'playing' ? `<button class="btn-danger btn-sm" data-action="chess-resign">🏳️ Pes</button>` : ''}
          </div>
        </div>
        ${promoBar}
        <div class="chess-board-wrap">
          <div class="chess-board">${squaresHtml}</div>
          <div class="chess-moves-panel">
            <strong>Hamleler</strong>
            <div class="chess-moves-list">${movesFormatted.slice(-14).map((m) => `<span>${escapeHtml(m)}</span>`).join('') || '<small>Henüz hamle yok</small>'}</div>
          </div>
        </div>
      </div>`;

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left"><span class="chess-caps">${myCaptured ? `Alınan: ${myCaptured}` : ''}</span></div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.color === 'w' ? '♔ Beyaz' : '♚ Siyah'}</span><span>${isMyTurn && view.phase === 'playing' ? 'Sıra Sende' : 'Bekliyor'}</span>`, isMyTurn && view.phase === 'playing', '', true)}
        <div class="controls-right"><span class="hint-text">Skor: ${me.score}</span></div>
      </div>`;

    return { opponentsHtml: '', centerHtml, playerHtml };
  }

  const DIE_PIP_MAP = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  function renderDicePips(val) {
    const active = new Set(DIE_PIP_MAP[val] || [4]);
    let dots = '';
    for (let i = 0; i < 9; i++) {
      dots += `<span class="mdie-pip ${active.has(i) ? (val === 1 ? 'on red' : 'on') : ''}"></span>`;
    }
    return dots;
  }

  function renderTavlaParts(view, uiState, me, others, isMyTurn) {
    const opp = others[0] || view.players.find((p) => p.id !== me.id) || view.players[0];
    const bottomColor = me.color || 'w';
    const topLeftPts = bottomColor === 'w' ? [13, 14, 15, 16, 17, 18] : [12, 11, 10, 9, 8, 7];
    const topRightPts = bottomColor === 'w' ? [19, 20, 21, 22, 23, 24] : [6, 5, 4, 3, 2, 1];
    const botLeftPts = bottomColor === 'w' ? [12, 11, 10, 9, 8, 7] : [13, 14, 15, 16, 17, 18];
    const botRightPts = bottomColor === 'w' ? [6, 5, 4, 3, 2, 1] : [19, 20, 21, 22, 23, 24];

    const selFrom = uiState.tavlaSelectedFrom;
    const autoGate = !!uiState.tavlaAutoGate;
    const legal = view.legalMoves || [];
    const movableFromSet = new Set(legal.map((m) => String(m.from)));
    const targetsFromSel = selFrom !== null
      ? legal.filter((m) => String(m.from) === String(selFrom))
      : [];
    const targetByTo = new Map();
    for (const m of targetsFromSel) {
      if (!targetByTo.has(String(m.to))) targetByTo.set(String(m.to), m);
    }
    const gateByPt = new Map();
    if (autoGate && isMyTurn && view.phase === 'move' && selFrom === null) {
      for (const g of (view.gateTargets || [])) {
        gateByPt.set(g.to, g);
      }
    }

    const renderPoint = (pt, isTop) => {
      const val = view.board.points[pt];
      const count = Math.abs(val);
      const checkerColor = val > 0 ? 'w' : 'b';
      const isSelected = String(selFrom) === String(pt);
      const targetMove = targetByTo.get(String(pt));
      const gatePlan = gateByPt.get(pt);
      const canSelect = selFrom === null && isMyTurn && view.phase === 'move' && movableFromSet.has(String(pt));
      const darkTri = pt % 2 === 1;
      const cls = [
        'tavla-pt',
        isTop ? 'top' : 'bottom',
        darkTri ? 'tri-dark' : 'tri-light',
        isSelected ? 'selected' : '',
        canSelect ? 'movable' : '',
        targetMove ? 'target' : '',
        gatePlan ? 'gate-ready' : ''
      ].filter(Boolean).join(' ');

      const shown = Math.min(count, 5);
      const checkers = Array.from({ length: shown }, (_, i) => {
        const label = (i === shown - 1 && count > 5) ? String(count) : '';
        return `<div class="tavla-checker ${checkerColor}">${label}</div>`;
      }).join('');

      return `
        <div class="${cls}" data-tavla-point="${pt}">
          <div class="tavla-pt-num">${pt}</div>
          <div class="tavla-stack">${checkers}</div>
          ${targetMove ? `<span class="tavla-die-hint">${targetMove.die}</span>` : ''}
          ${gatePlan ? `<button class="tavla-gate-pill" data-tavla-gate="${pt}" title="Zarlarla (${gatePlan.dice.join('+')}) tek tıkla kapı al">🏰 ${gatePlan.dice.join('+')}</button>` : ''}
        </div>`;
    };

    const canSelectBar = isMyTurn && view.phase === 'move' && movableFromSet.has('bar');
    const barSelected = selFrom === 'bar';
    const canBearOffTarget = targetByTo.has('off');
    const rawDice = view.dice.length > 0 ? view.dice : (view.lastRolledDice || []);
    const diceShown = rawDice.length === 2 && rawDice[0] === rawDice[1]
      ? [rawDice[0], rawDice[0], rawDice[0], rawDice[0]]
      : rawDice;
    const remCounts = new Map();
    for (const d of (view.remainingDice || [])) {
      remCounts.set(d, (remCounts.get(d) || 0) + 1);
    }

    const renderDie = (d) => {
      const left = remCounts.get(d) || 0;
      const used = view.dice.length > 0 && left <= 0;
      if (!used && view.dice.length > 0) remCounts.set(d, left - 1);
      return `<div class="tavla-die ${used ? 'used' : ''}" title="Zar: ${d}">${renderDicePips(d)}</div>`;
    };

    const renderOffSlices = (count, color) => {
      const shown = Math.min(15, count);
      return Array.from({ length: shown }, () => `<span class="tavla-off-slice ${color}"></span>`).join('');
    };

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="tavla-arena">
        <div class="tavla-header-strip">
          ${renderSeatBadge(opp, `<span class="pod-badge">${opp.color === 'w' ? '⚪ Beyaz' : '⚫ Siyah'}</span><span>Toplanan: ${opp.borneOff}/15</span><span>Skor: ${opp.score}</span>`, view.phase !== 'round_over' && opp.id === view.turnPlayerId)}
          <div class="tavla-dice-bar">
            <div class="tavla-dice-group">
              ${diceShown.map((d) => renderDie(d)).join('')}
            </div>
            ${isMyTurn && view.phase === 'roll'
              ? `<button class="btn-primary btn-sm" data-action="tavla-roll">🎲 Zar At</button>`
              : ''}
            ${view.canUndo
              ? `<button class="btn-gold btn-sm" data-action="tavla-undo" title="Son hamleyi geri al">↩️ Geri Al</button>`
              : ''}
            ${view.canCommit
              ? `<button class="btn-primary btn-sm" data-action="tavla-commit">✅ Onayla</button>`
              : ''}
            ${view.remainingDice.length > 0 ? `<small class="tavla-rem-label">Kalan: ${view.remainingDice.join('-')}</small>` : ''}
            <button class="tavla-auto-toggle ${autoGate ? 'on' : ''}" data-action="tavla-toggle-auto-gate" title="Açıkken zar attığında güvenli kapıyı otomatik alır; tahtadaki 🏰 işaretli üçgenlerden tek tıkla da kapı alabilirsin">
              <span>${autoGate ? '☑' : '☐'}</span> 🏰 Otomatik Kapı Al
            </button>
          </div>
        </div>
        <div class="tavla-board">
          <div class="tavla-half">
            <div class="tavla-row">${topLeftPts.map((pt) => renderPoint(pt, true)).join('')}</div>
            <div class="tavla-row">${botLeftPts.map((pt) => renderPoint(pt, false)).join('')}</div>
          </div>
          <div class="tavla-bar ${barSelected ? 'selected' : ''} ${canSelectBar ? 'movable' : ''}" data-tavla-point="bar" title="Kırık Pullar">
            <div class="tavla-bar-group">
              ${Array.from({ length: view.board.bar[opp.color] }, () => `<div class="tavla-checker ${opp.color}"></div>`).join('')}
            </div>
            <span class="tavla-bar-label">BAR</span>
            <div class="tavla-bar-group">
              ${Array.from({ length: view.board.bar[me.color] }, () => `<div class="tavla-checker ${me.color}"></div>`).join('')}
            </div>
          </div>
          <div class="tavla-half">
            <div class="tavla-row">${topRightPts.map((pt) => renderPoint(pt, true)).join('')}</div>
            <div class="tavla-row">${botRightPts.map((pt) => renderPoint(pt, false)).join('')}</div>
          </div>
          <div class="tavla-off-tray ${canBearOffTarget ? 'target' : ''}" data-tavla-point="off" title="Pul Toplama Alanı">
            <div class="tavla-off-stack">${renderOffSlices(opp.borneOff || 0, opp.color)}</div>
            <div class="tavla-off-mid">
              <small>Topla</small>
              <span class="pod-badge">${view.board.borneOff[me.color]}/15</span>
            </div>
            <div class="tavla-off-stack">${renderOffSlices(view.board.borneOff[me.color] || 0, me.color)}</div>
            ${canBearOffTarget ? `<span class="tavla-die-hint">${targetByTo.get('off').die}</span>` : ''}
          </div>
        </div>
      </div>`;

    const hintMsg = isMyTurn && view.phase === 'confirm'
      ? 'Hamlelerini kontrol et: ✅ Onayla veya ↩️ Geri Al'
      : (isMyTurn && view.phase === 'move'
        ? (selFrom ? 'Hedef üçgene veya Topla alanına tıkla' : (autoGate && (view.gateTargets?.length || 0) > 0 ? 'Kendi puluna tıkla ya da 🏰 Kapı Al noktasına bas' : 'Kendi puluna tıkla (ya da bar)'))
        : '');

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left"><span class="hint-text">${hintMsg}</span></div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.color === 'w' ? '⚪ Beyaz' : '⚫ Siyah'}</span><span>Toplanan: ${me.borneOff}/15 · Skor: ${me.score}</span>`, isMyTurn && view.phase !== 'round_over', '', true)}
        <div class="controls-right">
          ${view.canUndo ? `<button class="btn-gold btn-sm" data-action="tavla-undo">↩️ Geri Al</button>` : ''}
          ${view.canCommit ? `<button class="btn-primary btn-sm" data-action="tavla-commit">✅ Sırayı Ver</button>` : ''}
        </div>
      </div>`;

    return { opponentsHtml: '', centerHtml, playerHtml };
  }

  function renderUnoParts(view, uiState, me, others, positions, isMyTurn, activeGame, animateDeal) {
    const opponentsHtml = others.map((p, idx) => {
      const pos = positions[idx] || 'pos-top';
      const isTurn = activeGame && p.id === view.turnPlayerId;
      const miniCount = Math.min(p.cardCount, 7);
      const backs = Array.from({ length: miniCount }, () => '<div class="uno-mini-back"></div>').join('');
      const unoTag = p.cardCount === 1
        ? (p.saidUno
          ? `<span class="pod-badge" style="background:#dc2626;color:#fff;">🔥 UNO!</span>`
          : `<button class="btn-danger btn-sm" style="padding:2px 8px;font-size:0.7rem;" data-uno-catch="${escapeHtml(p.id)}">🚨 Yakala!</button>`)
        : '';
      return `
        <div class="seat-slot ${pos}" data-seat-idx="${p.seat}" style="flex-direction:column;">
          ${renderSeatBadge(p, `<span class="pod-badge">${p.score}p</span><span>${p.cardCount} kart</span>${unoTag}`, isTurn)}
          <div class="mini-fan">${backs}</div>
        </div>`;
    }).join('');

    const colorNames = { red: 'Kırmızı', blue: 'Mavi', green: 'Yeşil', yellow: 'Sarı' };
    const colorHex = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308' };
    const canDraw = isMyTurn && view.phase === 'playing' && !view.drawnPlayableCardId;
    const playableSet = new Set(view.playableIds || []);

    const wildPicker = uiState.unoPendingWildCardId
      ? `<div class="uno-color-picker">
          <strong>Yeni Renk Seç:</strong>
          <div class="uno-color-btns">
            ${['red', 'blue', 'green', 'yellow'].map((col) => `
              <button class="uno-color-dot" style="background:${colorHex[col]}" data-uno-wild-color="${col}">${colorNames[col]}</button>
            `).join('')}
            <button class="btn-ghost btn-sm" data-action="uno-cancel-wild">İptal</button>
          </div>
        </div>`
      : '';

    const centerHtml = `
      <div class="status-banner">${escapeHtml(view.lastActionText)}</div>
      <div class="uno-center-info">
        <span class="uno-active-color" style="border-color:${colorHex[view.activeColor]};color:${colorHex[view.activeColor]};">● ${colorNames[view.activeColor] || ''}</span>
        <span class="pod-badge">${view.direction === 1 ? '↻ Saat Yönü' : '↺ Ters Yön'}</span>
      </div>
      <div class="center-row">
        <div class="okey-pile-box" data-card-deck="1" ${canDraw ? 'data-action="uno-draw" title="Kart Çek"' : ''}>
          <span>Deste (${view.deckCount})</span>
          ${renderUnoCardHtml(null, { faceDown: true, extraClass: canDraw ? 'playable' : '' })}
        </div>
        <div class="okey-pile-box" data-uno-pile="1">
          <span>Açık Kart</span>
          ${renderUnoCardHtml(view.topCard)}
        </div>
      </div>
      ${wildPicker}`;

    const myCardsHtml = (me.hand || []).map((c, idx) => {
      const canPlay = isMyTurn && view.phase === 'playing' && playableSet.has(c.id);
      return renderUnoCardHtml(c, {
        hand: true,
        playable: canPlay,
        disabled: isMyTurn && view.phase === 'playing' && !canPlay,
        extraClass: animateDeal ? 'anim-deal' : '',
        style: animateDeal ? `--deal-delay:${idx * 40}ms` : '',
        dataAttr: canPlay ? `data-uno-play="${escapeHtml(c.id)}"` : ''
      });
    }).join('');

    const playerHtml = `
      <div class="player-controls-bar">
        <div class="controls-left">
          ${me.hand?.length <= 2 && !me.saidUno && view.phase === 'playing'
            ? `<button class="btn-danger btn-sm" data-action="uno-call">🔥 UNO! DİYE BAĞIR</button>`
            : ''}
          ${isMyTurn && view.drawnPlayableCardId
            ? `<button class="btn-secondary btn-sm" data-action="uno-pass">Çektiğimi Tut & Sıra Geç</button>`
            : ''}
        </div>
        ${renderSeatBadge(me, `<span class="pod-badge">${me.score}p</span><span>${me.saidUno ? '🔥 UNO!' : `${me.cardCount} kart`}</span>`, isMyTurn && activeGame, '', true)}
        <div class="controls-right"></div>
      </div>
      <div class="cards-hand-wrap"><div class="cards-hand">${myCardsHtml}</div></div>`;

    return { opponentsHtml, centerHtml, playerHtml };
  }

  function decomposeMonopolyBills(amount) {
    let rem = Math.max(0, Math.floor(amount || 0));
    if (rem === 0) return [];
    const denoms = [500, 100, 50, 20, 10, 5, 1];
    const counts = { 500: 0, 100: 0, 50: 0, 20: 0, 10: 0, 5: 0, 1: 0 };

    if (rem >= 1000) { counts[500] += 1; rem -= 500; }
    if (rem >= 400)  { counts[100] += 2; rem -= 200; }
    if (rem >= 150)  { counts[50]  += 1; rem -= 50;  }
    if (rem >= 60)   { counts[20]  += 1; rem -= 20;  }
    if (rem >= 30)   { counts[10]  += 1; rem -= 10;  }

    for (const d of denoms) {
      const q = Math.floor(rem / d);
      if (q > 0) {
        counts[d] += q;
        rem -= q * d;
      }
    }
    return denoms.filter((d) => counts[d] > 0).map((d) => ({ denom: d, count: counts[d] }));
  }

  function renderMonoBillHtml(denom, count = 1, extraClass = '') {
    return `
      <div class="mono-bill bill-${denom} ${extraClass}" title="${count} × ${denom}₺">
        <span class="mbill-val tl">${denom}</span>
        <span class="mbill-center">${denom}₺</span>
        <span class="mbill-val br">${denom}</span>
        ${count > 1 ? `<span class="mbill-qty">×${count}</span>` : ''}
      </div>`;
  }

  function renderMonoDiceFace(val) {
    return `<div class="mono-die-cube">${renderDicePips(val)}</div>`;
  }

  function renderMonoSvgIcon(space) {
    if (space.type === 'rail') {
      return `<svg class="mono-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1e293b" d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h12v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-6H6V6h5v5zm5.5 6c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6h-5V6h5v5z"/></svg>`;
    }
    if (space.id === 12) {
      return `<svg class="mono-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#d97706" d="M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.2 3-3.3 3-5.7 0-3.9-3.1-7-7-7z"/></svg>`;
    }
    if (space.id === 28) {
      return `<svg class="mono-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0284c7" d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    }
    if (space.type === 'chance') {
      return `<span class="mono-q-mark">?</span>`;
    }
    if (space.type === 'chest') {
      return `<svg class="mono-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0369a1" d="M5 7h14l1 4H4l1-4zm-1 5h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8zm6 2v2h4v-2h-4z"/><path fill="#eab308" d="M7 4h10l2 3H5l2-3z"/></svg>`;
    }
    if (space.type === 'tax') {
      return `<span class="mono-tax-gem">◆</span>`;
    }
    return '';
  }

  function renderMonopolyParts(view, uiState, me, isMyTurn) {
    const playerById = new Map(view.players.map((p) => [p.id, p]));
    const MONO_COLORS = {
      brown: '#8b4513',
      lightblue: '#87cefa',
      pink: '#d93a96',
      orange: '#f7941d',
      red: '#e11d24',
      yellow: '#facc15',
      green: '#16a34a',
      darkblue: '#0056b3',
      rail: '#334155',
      util: '#475569'
    };

    const gridPos = (id) => {
      if (id <= 10) return `grid-row:11;grid-column:${11 - id};`;
      if (id <= 19) return `grid-row:${21 - id};grid-column:1;`;
      if (id <= 30) return `grid-row:1;grid-column:${id - 19};`;
      return `grid-row:${id - 29};grid-column:11;`;
    };

    const sideClass = (id) => {
      if (id === 0 || id === 10 || id === 20 || id === 30) return 'corner';
      if (id < 10) return 'side-bot';
      if (id < 20) return 'side-left';
      if (id < 30) return 'side-top';
      return 'side-right';
    };

    const curPlayer = view.players.find((p) => p.id === view.turnPlayerId) || view.players[0];
    const selSpaceId = uiState.monopolySelectedSpaceId !== null && uiState.monopolySelectedSpaceId !== undefined
      ? uiState.monopolySelectedSpaceId
      : curPlayer.pos;
    const selSpace = view.spaces[selSpaceId] || view.spaces[0];
    const selPs = view.propState[selSpace.id];
    const selOwner = selPs?.ownerId ? playerById.get(selPs.ownerId) : null;

    const spacesHtml = view.spaces.map((s) => {
      const ps = view.propState[s.id];
      const owner = ps?.ownerId ? playerById.get(ps.ownerId) : null;
      const occupants = view.players.filter((p) => !p.bankrupt && p.pos === s.id);
      const isSelected = s.id === selSpace.id;
      const isCurPos = s.id === curPlayer.pos;
      const sCls = sideClass(s.id);
      const bandColor = s.group ? (MONO_COLORS[s.group] || s.color) : null;

      let buildingsHtml = '';
      if (ps?.houses > 0) {
        buildingsHtml = ps.houses === 5
          ? `<span class="mono-hotel-chip" title="Otel"></span>`
          : `<span class="mono-houses-row" title="${ps.houses} Ev">${Array.from({ length: ps.houses }, () => '<i class="mono-h-chip"></i>').join('')}</span>`;
      }

      const tokensHtml = occupants.length > 0
        ? `<div class="mono-tokens">${occupants.map((p) => `<span class="mono-tok" data-mono-token="${escapeHtml(p.id)}" style="background:${p.tokenColor}" title="${escapeHtml(p.name)}">${p.token}</span>`).join('')}</div>`
        : '';

      if (sCls === 'corner') {
        let cornerInner = '';
        if (s.type === 'go') {
          cornerInner = `<div class="mc-go"><small>GEÇİNCE +200₺ AL</small><strong>BAŞLA</strong><span class="mc-go-arrow">←</span></div>`;
        } else if (s.type === 'jail') {
          cornerInner = `<div class="mc-jail"><div class="mc-jail-bars"><span>KODES</span></div><small class="mc-jail-visit">ZİYARET</small></div>`;
        } else if (s.type === 'parking') {
          cornerInner = `<div class="mc-park"><small>ÜCRETSİZ</small><span class="mc-park-p">P</span><small>OTOPARK</small></div>`;
        } else if (s.type === 'gotojail') {
          cornerInner = `<div class="mc-gotojail"><span>🚔</span><strong>KODESE GİT!</strong></div>`;
        }
        return `
          <div class="mono-cell corner ${isSelected ? 'selected' : ''} ${isCurPos ? 'active-pos' : ''}"
               style="${gridPos(s.id)}" data-mono-space="${s.id}">
            ${cornerInner}
            ${tokensHtml}
          </div>`;
      }

      const showBand = s.type === 'prop' && bandColor;
      const bandHtml = showBand
        ? `<div class="mono-color-bar" style="background:${bandColor}">${buildingsHtml}</div>`
        : '';
      const iconHtml = !showBand ? renderMonoSvgIcon(s) : '';
      const priceText = s.price ? (ps?.mortgaged ? 'İPOTEK' : `${s.price}₺`) : (s.amount ? `-${s.amount}₺` : '');
      const ownerRibbon = owner ? `<span class="mono-owner-tag" style="background:${owner.tokenColor}" title="Sahip: ${escapeHtml(owner.name)}"></span>` : '';

      return `
        <div class="mono-cell ${sCls} ${isSelected ? 'selected' : ''} ${isCurPos ? 'active-pos' : ''} ${ps?.mortgaged ? 'mortgaged' : ''}"
             style="${gridPos(s.id)}" data-mono-space="${s.id}">
          ${bandHtml}
          <div class="mono-cell-body">
            ${iconHtml}
            <div class="mono-cell-name">${escapeHtml(s.short || s.name)}</div>
            ${priceText ? `<div class="mono-cell-price">${priceText}</div>` : ''}
          </div>
          ${ownerRibbon}
          ${tokensHtml}
        </div>`;
    }).join('');

    const curSpace = view.spaces[me.pos];
    const canBuy = isMyTurn && view.turnPhase === 'buy_or_pass';
    const canEnd = isMyTurn && view.turnPhase === 'end_turn';
    const canManageSelected = selPs && selPs.ownerId === me.id && isMyTurn;
    const isPropType = selSpace.type === 'prop';
    const selBandColor = selSpace.group ? (MONO_COLORS[selSpace.group] || selSpace.color || '#334155') : '#334155';
    const isDarkTextBanner = selSpace.group === 'yellow' || selSpace.group === 'lightblue';
    const myProps = view.spaces.filter((s) => view.propState[s.id]?.ownerId === me.id);

    const diceVisual = view.lastDice.length === 2
      ? `<div class="mono-dice-pair">${renderMonoDiceFace(view.lastDice[0])}${renderMonoDiceFace(view.lastDice[1])}</div>`
      : '';

    let deedBodyHtml = '';
    if (selSpace.type === 'prop') {
      deedBodyHtml = `
        <table class="deed-rent-table">
          <tr><td>Kira (Arsa)</td><td class="num">${selSpace.rent[0]}₺</td></tr>
          <tr><td>Tam Renk Seti</td><td class="num">${selSpace.rent[0] * 2}₺</td></tr>
          <tr><td>🏠 1 Ev ile</td><td class="num">${selSpace.rent[1]}₺</td></tr>
          <tr><td>🏠 2 Ev ile</td><td class="num">${selSpace.rent[2]}₺</td></tr>
          <tr><td>🏠 3 Ev ile</td><td class="num">${selSpace.rent[3]}₺</td></tr>
          <tr><td>🏠 4 Ev ile</td><td class="num">${selSpace.rent[4]}₺</td></tr>
          <tr><td><strong>🏨 OTEL ile</strong></td><td class="num"><strong>${selSpace.rent[5]}₺</strong></td></tr>
        </table>
        <div class="deed-foot-meta">
          <span>Ev Maliyeti: <strong>${selSpace.houseCost}₺</strong></span>
          <span>İpotek: <strong>${Math.floor(selSpace.price / 2)}₺</strong></span>
        </div>`;
    } else if (selSpace.type === 'rail') {
      deedBodyHtml = `
        <table class="deed-rent-table">
          <tr><td>1 İstasyon</td><td class="num">25₺</td></tr>
          <tr><td>2 İstasyon</td><td class="num">50₺</td></tr>
          <tr><td>3 İstasyon</td><td class="num">100₺</td></tr>
          <tr><td>4 İstasyon</td><td class="num">200₺</td></tr>
        </table>
        <div class="deed-foot-meta"><span>Fiyat: <strong>200₺</strong></span><span>İpotek: <strong>100₺</strong></span></div>`;
    } else if (selSpace.type === 'util') {
      deedBodyHtml = `
        <table class="deed-rent-table">
          <tr><td>Tek İdare</td><td class="num">Zar × 4₺</td></tr>
          <tr><td>İki İdare Birden</td><td class="num">Zar × 10₺</td></tr>
        </table>
        <div class="deed-foot-meta"><span>Fiyat: <strong>150₺</strong></span><span>İpotek: <strong>75₺</strong></span></div>`;
    } else {
      deedBodyHtml = `<div style="padding:8px 0;font-size:0.78rem;color:#475569;text-align:center;">${selSpace.amount ? `Vergi Tutarı: ${selSpace.amount}₺` : 'Özel Tahta Karesi'}</div>`;
    }

    const rivals = view.players.filter((p) => p.id !== me.id && !p.bankrupt);
    const groupHasHouses = (space) => {
      if (!space || space.type !== 'prop' || !space.group) return false;
      return view.spaces.some((sp) => sp.group === space.group && (view.propState[sp.id]?.houses || 0) > 0);
    };
    const wouldCompleteColorGroup = (ownerId, candidateSpace, selectedReqIds = []) => {
      if (!candidateSpace || candidateSpace.type !== 'prop' || !candidateSpace.group) return false;
      const grp = view.spaces.filter((sp) => sp.group === candidateSpace.group);
      const alreadyAll = grp.every((sp) => view.propState[sp.id]?.ownerId === ownerId);
      if (alreadyAll) return false;
      return grp.every((sp) => (
        sp.id === candidateSpace.id ||
        view.propState[sp.id]?.ownerId === ownerId ||
        selectedReqIds.includes(sp.id)
      ));
    };

    const walletsRailHtml = view.players.map((p) => {
      const bills = decomposeMonopolyBills(p.bankrupt ? 0 : p.money);
      const isCur = p.id === view.turnPlayerId;
      const ownedCount = view.spaces.filter((s) => view.propState[s.id]?.ownerId === p.id).length;
      const canOfferTo = p.id !== me.id && !p.bankrupt && !me.bankrupt && view.phase === 'playing' && !view.pendingTrade;
      return `
        <div class="mono-wallet-card ${isCur ? 'turn' : ''} ${p.bankrupt ? 'bankrupt' : ''}"
             data-mono-wallet="${escapeHtml(p.id)}" style="border-left:5px solid ${p.tokenColor}">
          <div class="mwc-head">
            <div class="mbc-left">
              <span class="mbc-tok" style="background:${p.tokenColor}">${p.token}</span>
              <div>
                <div class="mbc-name">${escapeHtml(p.name)}${p.id === me.id ? ' (Sen)' : ''} ${p.inJail ? '🔒' : ''}</div>
                <small class="mbc-pos">${escapeHtml(view.spaces[p.pos]?.name || view.spaces[p.pos]?.short || '')} · ${ownedCount} tapu</small>
              </div>
            </div>
            <div class="mwc-right">
              <strong class="mbc-cash">${p.bankrupt ? 'İFLAS' : `${p.money}₺`}</strong>
              ${canOfferTo ? `<button class="btn-trade-pill" data-mono-trade-open="${escapeHtml(p.id)}" title="${escapeHtml(p.name)} ile takas / satın alma teklifi yap">🤝 Takas</button>` : ''}
            </div>
          </div>
          <div class="mwc-bills-fan">
            ${bills.length > 0
              ? bills.map((b) => renderMonoBillHtml(b.denom, b.count)).join('')
              : `<span class="mwc-empty">${p.bankrupt ? 'İflas Etti' : 'Nakit Yok (0₺)'}</span>`}
          </div>
        </div>`;
    }).join('');

    // Build incoming / outgoing pending trade panel OR trade draft modal HTML
    let tradeOverlayHtml = '';
    let pendingBannerHtml = '';
    const renderTradePropChip = (sid) => {
      const s = view.spaces[sid];
      if (!s) return '';
      const ps = view.propState[sid] || {};
      const col = MONO_COLORS[s.group] || s.color || '#64748b';
      return `<span class="mt-deal-chip"><i style="background:${col}"></i>${escapeHtml(s.name)}${ps.mortgaged ? ' <small>(İPOT)</small>' : ''}</span>`;
    };

    if (view.pendingTrade) {
      const tr = view.pendingTrade;
      const fromP = playerById.get(tr.fromId);
      const toP = playerById.get(tr.toId);
      const leftChips = [...tr.offerPropIds.map(renderTradePropChip), ...(tr.offerCash > 0 ? [`<span class="mt-deal-cash">+${tr.offerCash}₺</span>`] : [])].join('');
      const rightChips = [...tr.requestPropIds.map(renderTradePropChip), ...(tr.requestCash > 0 ? [`<span class="mt-deal-cash">+${tr.requestCash}₺</span>`] : [])].join('');

      if (tr.toId === me.id && fromP) {
        tradeOverlayHtml = `
          <div class="mono-trade-overlay" role="dialog" aria-label="Gelen Takas Teklifi">
            <div class="mono-trade-modal incoming">
              <div class="mt-head">
                <div>
                  <span class="mt-kicker">GELEN TAKAS TEKLİFİ</span>
                  <h3>${fromP.token} ${escapeHtml(fromP.name)} sana teklif gönderdi</h3>
                </div>
              </div>
              <div class="mt-incoming-grid">
                <div class="mt-incoming-side gain">
                  <h4>Alacakların (${escapeHtml(fromP.name)} verir)</h4>
                  <div class="mt-deal-list">${leftChips || '<em>Yok</em>'}</div>
                </div>
                <div class="mt-swap-arrow">⇄</div>
                <div class="mt-incoming-side give">
                  <h4>Vereceklerin (Sen verirsin)</h4>
                  <div class="mt-deal-list">${rightChips || '<em>Yok</em>'}</div>
                </div>
              </div>
              <div class="mt-footer-actions">
                <button class="btn-primary" data-action="mono-trade-accept">✅ Takası Kabul Et</button>
                <button class="btn-danger" data-action="mono-trade-reject">❌ Reddet</button>
              </div>
            </div>
          </div>`;
      } else {
        const summaryNames = [
          ...tr.offerPropIds.map((id) => view.spaces[id]?.name),
          ...(tr.offerCash > 0 ? [`${tr.offerCash}₺`] : [])
        ].filter(Boolean).join(' + ') || '—';
        const reqNames = [
          ...tr.requestPropIds.map((id) => view.spaces[id]?.name),
          ...(tr.requestCash > 0 ? [`${tr.requestCash}₺`] : [])
        ].filter(Boolean).join(' + ') || '—';
        pendingBannerHtml = `
          <div class="mono-pending-trade-bar">
            <span>⏳ <strong>${escapeHtml(fromP?.name || '')} → ${escapeHtml(toP?.name || '')}</strong>: ${escapeHtml(summaryNames)} ⇄ ${escapeHtml(reqNames)}</span>
            ${tr.fromId === me.id ? `<button class="btn-danger btn-sm" data-action="mono-trade-cancel">Geri Çek</button>` : ''}
          </div>`;
      }
    } else if (uiState.monoTradeDraft?.open && view.phase === 'playing' && !me.bankrupt && rivals.length > 0) {
      const draft = uiState.monoTradeDraft;
      const partner = rivals.find((r) => r.id === draft.targetId) || rivals[0];
      const partnerProps = view.spaces.filter((s) => view.propState[s.id]?.ownerId === partner.id);
      const myMaxCash = Math.max(0, me.money);
      const partnerMaxCash = Math.max(0, partner.money);
      const offerCash = Math.min(myMaxCash, Math.max(0, Number(draft.offerCash) || 0));
      const requestCash = Math.min(partnerMaxCash, Math.max(0, Number(draft.requestCash) || 0));

      const offerPropNames = draft.offerPropIds.map((id) => view.spaces[id]?.name).filter(Boolean);
      const reqPropNames = draft.requestPropIds.map((id) => view.spaces[id]?.name).filter(Boolean);
      const summaryLeft = [...offerPropNames, ...(offerCash > 0 ? [`${offerCash}₺`] : [])].join(' + ') || 'Seçim yok';
      const summaryRight = [...reqPropNames, ...(requestCash > 0 ? [`${requestCash}₺`] : [])].join(' + ') || 'Seçim yok';

      const renderSelectableProp = (s, side, selectedIds, ownerId) => {
        const ps = view.propState[s.id] || {};
        const col = MONO_COLORS[s.group] || s.color || '#64748b';
        const locked = groupHasHouses(s);
        const checked = selectedIds.includes(s.id);
        const completesMe = side === 'request' && wouldCompleteColorGroup(me.id, s, selectedIds);
        return `
          <button class="mt-prop-item ${checked ? 'selected' : ''} ${locked ? 'locked' : ''}"
                  ${locked ? 'disabled' : ''}
                  data-mono-trade-prop="${side}:${s.id}"
                  title="${locked ? 'Grupta ev/otel olduğu için takas edilemez' : escapeHtml(s.name)}">
            <span class="mt-prop-band" style="background:${col}"></span>
            <span class="mt-prop-info">
              <strong>${escapeHtml(s.name)}</strong>
              <small>${s.price}₺${ps.mortgaged ? ' · İpotekli' : ''}${locked ? ' · Ev var!' : ''}</small>
            </span>
            ${completesMe ? '<span class="mt-set-badge">★ Set Tamamlar!</span>' : ''}
            <span class="mt-check-box">${locked ? '🔒' : (checked ? '✓' : '+')}</span>
          </button>`;
      };

      tradeOverlayHtml = `
        <div class="mono-trade-overlay" role="dialog" aria-label="Takas ve Satın Alma Teklifi">
          <div class="mono-trade-modal">
            <div class="mt-head">
              <div>
                <span class="mt-kicker">MONOPOLY MÜLKİYET TAKASI</span>
                <h3>🤝 Takas veya Satın Alma Teklifi Oluştur</h3>
              </div>
              <button class="btn-icon" data-action="mono-trade-close" title="Kapat">✕</button>
            </div>

            <div class="mt-partner-tabs">
              ${rivals.map((r) => {
                const cnt = view.spaces.filter((s) => view.propState[s.id]?.ownerId === r.id).length;
                return `
                  <button class="mt-partner-tab ${r.id === partner.id ? 'active' : ''}"
                          data-mono-trade-partner="${escapeHtml(r.id)}"
                          style="border-bottom-color:${r.tokenColor}">
                    <span>${r.token} <strong>${escapeHtml(r.name)}</strong></span>
                    <small>${r.money}₺ · ${cnt} tapu</small>
                  </button>`;
              }).join('')}
            </div>

            <div class="mt-columns">
              <div class="mt-col offer-col">
                <div class="mt-col-head">
                  <span>${me.token} <strong>Senin Verdiklerin</strong></span>
                  <small>Bakiye: ${me.money}₺</small>
                </div>
                <div class="mt-cash-box">
                  <label>Nakit Teklif Et (₺)</label>
                  <div class="mt-cash-row">
                    <input type="number" class="mt-cash-input" data-mono-trade-cash="offer" min="0" max="${myMaxCash}" step="10" value="${offerCash}" />
                    <button class="mt-chip-btn" data-mono-cash-add="offer:50">+50</button>
                    <button class="mt-chip-btn" data-mono-cash-add="offer:100">+100</button>
                    <button class="mt-chip-btn" data-mono-cash-add="offer:250">+250</button>
                    <button class="mt-chip-btn reset" data-mono-cash-add="offer:0">0₺</button>
                  </div>
                </div>
                <div class="mt-props-list">
                  ${myProps.length > 0
                    ? myProps.map((s) => renderSelectableProp(s, 'offer', draft.offerPropIds, me.id)).join('')
                    : '<div class="mt-empty-props">Verebileceğin tapun yok (sadece nakitle de teklif yapabilirsin).</div>'}
                </div>
              </div>

              <div class="mt-col req-col">
                <div class="mt-col-head">
                  <span>${partner.token} <strong>${escapeHtml(partner.name)}'den İstediklerin</strong></span>
                  <small>Bakiye: ${partner.money}₺</small>
                </div>
                <div class="mt-cash-box">
                  <label>Nakit İste (₺)</label>
                  <div class="mt-cash-row">
                    <input type="number" class="mt-cash-input" data-mono-trade-cash="request" min="0" max="${partnerMaxCash}" step="10" value="${requestCash}" />
                    <button class="mt-chip-btn" data-mono-cash-add="request:50">+50</button>
                    <button class="mt-chip-btn" data-mono-cash-add="request:100">+100</button>
                    <button class="mt-chip-btn" data-mono-cash-add="request:250">+250</button>
                    <button class="mt-chip-btn reset" data-mono-cash-add="request:0">0₺</button>
                  </div>
                </div>
                <div class="mt-props-list">
                  ${partnerProps.length > 0
                    ? partnerProps.map((s) => renderSelectableProp(s, 'request', draft.requestPropIds, partner.id)).join('')
                    : `<div class="mt-empty-props">${escapeHtml(partner.name)} henüz hiç tapuya sahip değil.</div>`}
                </div>
              </div>
            </div>

            <div class="mt-summary-bar">
              <div class="mt-summary-text" id="mono-trade-live-summary">
                <strong>Özet:</strong> <span class="sum-left">${escapeHtml(summaryLeft)}</span> ⇄ <span class="sum-right">${escapeHtml(summaryRight)}</span>
              </div>
              <div class="mt-tip">💡 ${partner.isBot ? 'Botlar, renk setini tamamlayacak kritik arsalar için liste fiyatının üzerinde (~1.5x+) teklif bekler.' : 'Kabul edildiğinde tapular ve nakit anında el değiştirir.'}</div>
            </div>

            <div class="mt-footer-actions">
              <button class="btn-primary" data-action="mono-trade-send">📨 Teklifi Gönder</button>
              <button class="btn-secondary" data-action="mono-trade-close">Vazgeç</button>
            </div>
          </div>
        </div>`;
    }

    const canOpenTradeBtn = view.phase === 'playing' && !me.bankrupt && rivals.length > 0 && !view.pendingTrade;
    const canOfferSelectedOwner = selOwner && selOwner.id !== me.id && !selOwner.bankrupt && canOpenTradeBtn;

    const centerHtml = `
      <div class="mono-stage">
        <div class="mono-wallets-rail">${walletsRailHtml}</div>

        <div class="mono-board">
          ${spacesHtml}
          <div class="mono-center-classic">
            <div class="mono-deck-slot chest-slot">
              <div class="mono-deck-card chest">
                <span>💰</span>
                <small>KAMU FONU</small>
              </div>
            </div>

            <div class="mono-brand-center" data-mono-bank="1">
              <div class="mono-classic-logo">MONOPOLY</div>
              ${diceVisual}
              ${view.lastCardText ? `<div class="mono-drawn-card-toast">${escapeHtml(view.lastCardText)}</div>` : ''}
            </div>

            <div class="mono-deck-slot chance-slot">
              <div class="mono-deck-card chance">
                <span>?</span>
                <small>ŞANS</small>
              </div>
            </div>
          </div>
        </div>

        <div class="mono-console">
          <div class="mono-status-box">
            <div class="mono-action-banner">${escapeHtml(view.lastActionText)}</div>
            ${pendingBannerHtml}
            <div class="mono-controls-row">
              ${isMyTurn && view.turnPhase === 'roll' ? `
                ${me.inJail && me.money >= 50 ? `<button class="btn-secondary btn-sm" data-action="mono-pay-jail">💳 50₺ Çık</button>` : ''}
                ${me.inJail && me.jailCards > 0 ? `<button class="btn-gold btn-sm" data-action="mono-jail-card">🎫 Kart Kullan</button>` : ''}
                <button class="btn-primary btn-sm" data-action="mono-roll">🎲 Zar At</button>
              ` : ''}
              ${canBuy ? `
                <button class="btn-primary btn-sm" data-action="mono-buy" ${me.money >= curSpace.price ? '' : 'disabled'}>🏡 Satın Al (${curSpace.price}₺)</button>
                <button class="btn-secondary btn-sm" data-action="mono-pass-buy">Alma</button>
              ` : ''}
              ${canEnd ? `
                ${me.money >= 0
                  ? `<button class="btn-primary btn-sm" data-action="mono-end-turn">✅ Sırayı Bitir</button>`
                  : `<button class="btn-danger btn-sm" data-action="mono-bankrupt">🏳️ İflas Et (${me.money}₺)</button>`}
              ` : ''}
              ${canOpenTradeBtn ? `<button class="btn-secondary btn-sm" data-action="mono-open-trade">🤝 Takas</button>` : ''}
            </div>
          </div>

          <div class="mono-title-deed">
            <div class="deed-banner" style="background:${selBandColor};color:${isDarkTextBanner ? '#111827' : '#ffffff'}">
              <small>TAPU SENEDİ</small>
              <strong>${escapeHtml(selSpace.name)}</strong>
            </div>
            <div class="deed-body">
              <div class="deed-owner-line">
                ${selOwner
                  ? `<span style="color:${selOwner.tokenColor};font-weight:800;">● Sahip: ${selOwner.token} ${escapeHtml(selOwner.name)}${selPs.mortgaged ? ' (İPOT)' : ''}</span>`
                  : (selSpace.price ? `<span>Sahipsiz · Fiyat: <strong>${selSpace.price}₺</strong></span>` : '<span>Tapusuz Alan</span>')}
              </div>
              ${deedBodyHtml}
              ${canManageSelected ? `
                <div class="mono-insp-actions">
                  ${isPropType ? `<button class="btn-gold btn-sm" data-mono-act="BUILD_HOUSE" data-space-id="${selSpace.id}">🏠 Ev Kur</button>` : ''}
                  ${isPropType && selPs.houses > 0 ? `<button class="btn-secondary btn-sm" data-mono-act="SELL_HOUSE" data-space-id="${selSpace.id}">🔨 Ev Sat</button>` : ''}
                  ${!selPs.mortgaged ? `<button class="btn-secondary btn-sm" data-mono-act="MORTGAGE" data-space-id="${selSpace.id}">🏦 İpotek</button>` : `<button class="btn-gold btn-sm" data-mono-act="UNMORTGAGE" data-space-id="${selSpace.id}">✅ Kaldır</button>`}
                </div>` : ''}
              ${canOfferSelectedOwner ? `
                <div class="mono-insp-actions">
                  <button class="btn-gold btn-sm" data-mono-trade-open="${escapeHtml(selOwner.id)}" data-trade-space="${selSpace.id}">🤝 ${escapeHtml(selOwner.name)}'e Satın Alma / Takas Teklif Et</button>
                </div>` : ''}
            </div>
          </div>

          ${myProps.length > 0 ? `
            <div class="mono-my-deeds-wrap">
              <div class="mono-deeds-heading">📜 Tapularım (${myProps.length})</div>
              <div class="mono-my-deeds">
                ${myProps.map((s) => {
                  const ps = view.propState[s.id] || {};
                  const col = MONO_COLORS[s.group] || s.color || '#64748b';
                  const isLight = s.group === 'yellow' || s.group === 'lightblue' || s.group === 'util';
                  const bandTag = s.type === 'rail' ? '🚂 GAR' : (s.type === 'util' ? '💡 İDARE' : 'TAPU');
                  let statusText = '';
                  if (ps.mortgaged) {
                    statusText = 'İPOTEK';
                  } else if (s.type === 'prop') {
                    const h = ps.houses || 0;
                    const rentVal = (s.rent && s.rent[h]) || 0;
                    statusText = h >= 5 ? `🏨 ${rentVal}₺` : (h > 0 ? `🏠×${h} · ${rentVal}₺` : `Kira ${rentVal}₺`);
                  } else if (s.type === 'rail') {
                    const railsOwned = view.spaces.filter((sp) => sp.type === 'rail' && view.propState[sp.id]?.ownerId === me.id && !view.propState[sp.id]?.mortgaged).length;
                    statusText = `Kira ${25 * Math.pow(2, Math.max(0, railsOwned - 1))}₺`;
                  } else {
                    const utilsOwned = view.spaces.filter((sp) => sp.type === 'util' && view.propState[sp.id]?.ownerId === me.id && !view.propState[sp.id]?.mortgaged).length;
                    statusText = utilsOwned >= 2 ? 'Zar×10₺' : 'Zar×4₺';
                  }
                  return `
                    <button class="deed-card-mini ${s.id === selSpace.id ? 'active' : ''} ${ps.mortgaged ? 'mortgaged' : ''}" data-mono-space="${s.id}" title="${escapeHtml(s.name)}">
                      <span class="dcm-band" style="background:${col};color:${isLight ? '#111827' : '#ffffff'}">${bandTag}</span>
                      <span class="dcm-body">
                        <strong class="dcm-name">${escapeHtml(s.name)}</strong>
                        <small class="dcm-foot">${statusText}</small>
                      </span>
                    </button>`;
                }).join('')}
              </div>
            </div>` : ''}
        </div>
        ${tradeOverlayHtml}
      </div>`;

    return { opponentsHtml: '', centerHtml, playerHtml: '' };
  }

  function getSeatDirectionForPlayer(playersCount, meSeat, targetSeat) {
    if (targetSeat === meSeat) return 'bottom';
    const rel = (targetSeat - meSeat + playersCount) % playersCount;
    if (playersCount === 2) return 'top';
    if (playersCount === 4) {
      if (rel === 1) return 'right';
      if (rel === 2) return 'top';
      if (rel === 3) return 'left';
    }
    return rel <= playersCount / 2 ? 'right' : 'left';
  }

  function renderGameView(view, uiState, isHost) {
    const { me, others } = orderOpponentsRelativeToMe(view.players, uiState.selfId);
    const isMyTurn = view.turnPlayerId === uiState.selfId;
    const activeGame = view.phase !== 'round_over' && view.phase !== 'match_over';
    const positions = getOpponentPositions(others.length);
    const animateMove = !!uiState.animateMove;
    const animateDeal = !!uiState.animateDeal;

    // Dispatch dedicated renderers for the 7 expanded games
    const customRenderers = {
      okey101: () => renderOkey101Parts(view, uiState, me, others, positions, isMyTurn, activeGame, animateDeal),
      blackjack: () => renderBlackjackParts(view, me, others, positions, isMyTurn, activeGame, animateDeal),
      poker: () => renderPokerParts(view, me, others, positions, isMyTurn, activeGame, animateDeal),
      satranc: () => renderSatrancParts(view, uiState, me, others, isMyTurn),
      tavla: () => renderTavlaParts(view, uiState, me, others, isMyTurn),
      uno: () => renderUnoParts(view, uiState, me, others, positions, isMyTurn, activeGame, animateDeal),
      monopoly: () => renderMonopolyParts(view, uiState, me, isMyTurn)
    };

    let opponentsHtml = '';
    let centerHtml = '';
    let playerHtml = '';

    if (customRenderers[view.gameId]) {
      const custom = customRenderers[view.gameId]();
      opponentsHtml = custom.opponentsHtml;
      centerHtml = custom.centerHtml;
      playerHtml = custom.playerHtml;
    } else {
    // 1) Spatial Opponents HTML (existing 5 classic games)
    if (view.gameId === 'okey') {
      opponentsHtml = others.map((p, idx) => {
        const pos = positions[idx] || 'pos-top';
        const isTurn = activeGame && p.id === view.turnPlayerId;
        const isVert = pos === 'pos-left' || pos === 'pos-right';
        const rackStrip = isVert
          ? `<div class="opp-istaka-v" title="${escapeHtml(p.name)} ıstakası"></div>`
          : `<div class="opp-istaka-h" title="${escapeHtml(p.name)} ıstakası"></div>`;
        return `
          <div class="seat-slot ${pos}" data-seat-idx="${p.seat}">
            ${rackStrip}
            ${renderSeatBadge(p, `<span class="pod-badge">${p.score}p</span><span>${p.tileCount} taş</span>`, isTurn)}
          </div>`;
      }).join('');

      // 4 Corner Discard Zones (Turkish Okey counter-clockwise: Left throws BL -> You -> BR -> Right -> TR -> Top -> TL -> Left)
      const rightP = others[0];
      const topP = others[1];
      const leftP = others[2];
      const canDrawLeft = isMyTurn && view.phase === 'draw' && !!leftP?.topDiscard;
      const canDropMine = isMyTurn && view.phase === 'discard';

      opponentsHtml += `
        <div class="corner-discard tl" data-corner-seat="${topP?.seat ?? ''}" title="${escapeHtml(topP?.name || '')} attığı taş">
          ${topP?.topDiscard ? renderOkeyTileHtml(topP.topDiscard, view.okeySpec) : `<span class="corner-label">${escapeHtml(topP?.name || '')}</span>`}
        </div>
        <div class="corner-discard tr" data-corner-seat="${rightP?.seat ?? ''}" title="${escapeHtml(rightP?.name || '')} attığı taş">
          ${rightP?.topDiscard ? renderOkeyTileHtml(rightP.topDiscard, view.okeySpec) : `<span class="corner-label">${escapeHtml(rightP?.name || '')}</span>`}
        </div>
        <div class="corner-discard bl ${canDrawLeft ? 'draw-ready' : ''}" data-corner-seat="${leftP?.seat ?? ''}"
             ${canDrawLeft ? 'data-action="okey-draw-discard" title="Soldan taş al"' : ''}>
          ${leftP?.topDiscard ? renderOkeyTileHtml(leftP.topDiscard, view.okeySpec) : '<span class="corner-label">Sol Taş</span>'}
          ${canDrawLeft ? '<span class="corner-label" style="color:#86efac">AL</span>' : ''}
        </div>
        <div class="corner-discard br ${canDropMine ? 'drop-ready' : ''}" data-corner-seat="${me?.seat ?? ''}"
             ${canDropMine ? 'data-drop-discard="1" data-action="okey-discard-zone" title="Taşı buraya sürükle veya tıkla at"' : ''}>
          ${me.topDiscard ? renderOkeyTileHtml(me.topDiscard, view.okeySpec) : '<span class="corner-label">Atılan</span>'}
          ${canDropMine ? '<span class="corner-label" style="color:var(--gold)">BURAYA AT</span>' : ''}
        </div>`;
    } else if (view.gameId === 'papaz') {
      opponentsHtml = others.map((p, idx) => {
        const pos = positions[idx] || 'pos-top';
        const isTarget = p.id === view.targetPlayerId && view.phase === 'playing';
        const isTurn = view.phase === 'playing' && p.id === view.turnPlayerId;
        const canDraw = isMyTurn && isTarget;
        const backs = Array.from({ length: p.cardCount }, (_, cIdx) =>
          `<div class="mini-card-back ${canDraw ? 'selectable' : ''}" ${canDraw ? `data-papaz-draw="${cIdx}" title="Bu kartı çek"` : ''}></div>`
        ).join('');
        return `
          <div class="seat-slot ${pos}" data-seat-idx="${p.seat}" style="flex-direction:column;">
            ${renderSeatBadge(
              p,
              p.safe ? '<span class="pod-badge">✓ Kurtuldu</span>' : `<span>${p.cardCount} kart</span>${canDraw ? '<span class="pod-badge">Seç!</span>' : ''}`,
              isTurn,
              p.safe ? 'eliminated' : ''
            )}
            <div class="mini-fan">${backs}</div>
          </div>`;
      }).join('');
    } else {
      opponentsHtml = others.map((p, idx) => {
        const pos = positions[idx] || 'pos-top';
        const isTurn = activeGame && p.id === view.turnPlayerId;
        let meta = `<span>${p.cardCount} kart</span>`;
        if (view.gameId === 'batak') meta = `<span class="pod-badge">${p.tricksWon}/${p.bid ?? '-'} el</span><span>${p.score}p</span>`;
        if (view.gameId === 'pisti') meta = `<span class="pod-badge">${p.liveTotal ?? p.score}p</span><span>${p.cardCount} el</span><span title="Toplanan kart">🂠 ${p.capturedCount}</span>`;
        if (view.gameId === 'blof') meta = p.passed ? `<span class="pod-badge">PAS</span><span>${p.cardCount} kart</span>` : `<span>${p.cardCount} kart</span>`;
        const miniCount = Math.min(p.cardCount, 7);
        const miniBacks = Array.from({ length: miniCount }, () => '<div class="mini-card-back"></div>').join('');
        let pistiStrip = '';
        if (view.gameId === 'pisti' && p.pistiCards && p.pistiCards.length > 0) {
          pistiStrip = `<div class="opp-pisti-strip">
            ${p.pistiCards.map((pc) => `<span class="opp-pisti-pill ${pc.card.red ? 'red' : ''}" title="${pc.isVale ? 'Vale Pişti (+20)' : 'Pişti (+10)'}">${escapeHtml(pc.card.rank)}${Cards.SUIT_SYMBOLS[pc.card.suit]} <small>${pc.isVale ? '+20' : '+10'}</small></span>`).join('')}
          </div>`;
        }
        return `
          <div class="seat-slot ${pos}" data-seat-idx="${p.seat}" style="flex-direction:column;">
            ${renderSeatBadge(p, meta, isTurn)}
            <div class="mini-fan">${miniBacks}</div>
            ${pistiStrip}
          </div>`;
      }).join('');
    }

    // 2) Center HTML
    centerHtml = `<div class="status-banner">${escapeHtml(view.lastActionText)}</div>`;

    if (view.gameId === 'okey') {
      const canDraw = isMyTurn && view.phase === 'draw';
      const canFinish = isMyTurn && view.phase === 'discard' && uiState.selectedOkeyTileId;

      centerHtml += `
        <div class="okey-center-board">
          <div class="okey-pile-box">
            ${renderOkeyTileHtml(view.gosterge, view.okeySpec)}
            <small style="color:var(--gold);font-weight:700;">Gösterge (Okey: ${view.okeySpec.number})</small>
          </div>

          <div class="okey-pile-box">
            <div class="okey-deck-wrap" data-okey-deck="1" ${canDraw ? 'data-action="okey-draw-deck" title="Ortadan taş çek"' : ''}>
              ${renderOkeyTileHtml({ id: 'deck', number: 0 }, view.okeySpec, {
                faceDown: true,
                extraClass: canDraw ? 'selected' : ''
              })}
              <span class="okey-deck-count">${view.deckCount}</span>
            </div>
            <small>${canDraw ? '👉 Çek' : 'Orta'}</small>
          </div>

          <div class="okey-pile-box">
            <div class="okey-finish-zone" data-action="okey-finish" data-drop-finish="1"
                 style="${canFinish ? 'border-color:var(--gold);background:rgba(234,179,84,0.2)' : ''}">
              <span style="font-size:1.3rem">🏁</span>
              <small style="color:var(--gold);font-weight:700;">BİT</small>
            </div>
            <small>15. Taşla</small>
          </div>
        </div>`;
    } else if (view.gameId === 'pisti') {
      const eventBadge = view.lastEvent?.type === 'pisti'
        ? `<div class="pod-badge pisti-burst">🔥 PİŞTİ!</div>`
        : (view.lastEvent?.capturedCount
          ? `<div class="pod-badge pisti-burst">✨ ${escapeHtml(view.lastEvent.playerName)} +${view.lastEvent.capturedCount} kart topladı</div>`
          : '');
      const stack = view.visiblePile && view.visiblePile.length > 0
        ? view.visiblePile
        : (view.topCard ? [{ faceDown: false, card: view.topCard }] : []);
      const stepX = 28;
      const stackWidth = Math.max(76, 72 + (stack.length - 1) * stepX);
      const stackHtml = stack.length > 0
        ? `<div class="pisti-pile-stack" data-pisti-pile="1" style="width:${stackWidth}px;">
            ${stack.map((item, idx) => {
              const isTop = idx === stack.length - 1;
              return renderCardHtml(item.faceDown ? null : item.card, {
                faceDown: item.faceDown,
                specialTag: !item.faceDown ? getSpecialTag('pisti', item.card) : '',
                extraClass: isTop ? 'pisti-top-card' : '',
                style: `left:${idx * stepX}px;top:${idx * 2}px;z-index:${idx + 1};`
              });
            }).join('')}
          </div>`
        : '<div class="trick-slot" data-pisti-pile="1" style="min-height:102px;justify-content:center;"><small>Boş</small></div>';

      centerHtml += `
        ${eventBadge}
        <div class="center-row">
          <div class="okey-pile-box" data-card-deck="1">
            <span>Deste (${view.deckCount})</span>
            ${view.deckCount > 0 ? renderCardHtml(null, { faceDown: true, extraClass: animateDeal ? 'deck-draw-pulse' : '' }) : '<div class="trick-slot" style="min-height:102px;justify-content:center;"><small>Bitti</small></div>'}
          </div>
          <div class="okey-pile-box">
            <span>Yer (${view.pileCount} Kart)</span>
            ${stackHtml}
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
        const diamondOrder = [
          { player: me, area: 'area-bottom', dir: 'bottom' },
          { player: others[0], area: 'area-right', dir: 'right' },
          { player: others[1], area: 'area-top', dir: 'top' },
          { player: others[2], area: 'area-left', dir: 'left' }
        ].filter((x) => x.player);
        const latestSeat = animateMove && view.lastMove?.type === 'play' ? view.lastMove.playerIndex : -1;

        const slots = diamondOrder.map(({ player, area, dir }) => {
          const entry = view.currentTrick.find((t) => t.playerIndex === player.seat);
          return `
            <div class="trick-slot ${area}" data-trick-seat="${player.seat}">
              <small>${escapeHtml(player.name)}</small>
              ${entry ? renderCardHtml(entry.card) : ''}
            </div>`;
        }).join('');
        centerHtml += `<div class="trick-diamond">${slots}</div>`;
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
              ${r.cards.map((c) => renderCardHtml(c, { extraClass: 'anim-deal' })).join('')}
            </div>
          </div>`;
      }

      centerHtml += `
        <div class="center-row">
          <div class="okey-pile-box" data-blof-pile="1">
            <span>Ortadaki Yığın (${view.pileCount})</span>
            ${view.pileCount > 0 ? renderCardHtml(null, { faceDown: true }) : '<div class="trick-slot" style="min-height:102px;justify-content:center;"><small>Boş</small></div>'}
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
          <div style="font-size:2.4rem;">👑</div>
          <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px;">
            Masaya İnen Çift Kart: <strong>${view.discardCount}</strong>
          </div>
          ${isMyTurn && target
            ? `<div style="margin-top:8px;color:var(--gold);font-weight:700;">${escapeHtml(target.name)} koltuğundaki kapalı kartlardan birine tıkla!</div>`
            : ''}
        </div>`;
    }

    // 3) Bottom Local Player Hand / Rack HTML
    playerHtml = '';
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
          let extra = '';
          let style = '';
          if (tile && animateDeal) {
            extra = 'anim-deal';
            style = `--deal-delay:${Math.min(slotIdx % 14, 8) * 10}ms`;
          }
          cells += `
            <div class="istaka-slot" data-rack-slot="${slotIdx}">
              ${tile ? renderOkeyTileHtml(tile, view.okeySpec, {
                selected: uiState.selectedOkeyTileId === tile.id,
                draggable: true,
                extraClass: extra,
                style
              }) : ''}
            </div>`;
        }
        return `<div class="istaka-row">${cells}</div>`;
      };

      const turnHint = isMyTurn
        ? (view.phase === 'draw' ? '<span style="color:#86efac">Taş Çek</span>' : '<span style="color:var(--gold)">Taş At</span>')
        : '<span>Bekliyor</span>';

      playerHtml = `
        <div class="player-controls-bar">
          <div class="controls-left">
            <button class="btn-secondary btn-sm" data-action="okey-sort-sets">🀙🀙 Çift / Per Diz</button>
            ${canShowInd ? `<button class="btn-gold btn-sm" data-action="okey-indicator">★ Gösterge (-1)</button>` : ''}
            ${isMyTurn && view.phase === 'discard' ? `
              <button class="btn-primary btn-sm" data-action="okey-discard" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>Taşı At</button>
            ` : ''}
          </div>
          ${renderSeatBadge(me, `<span class="pod-badge">${me.score}p</span>${turnHint}`, isMyTurn && activeGame, '', true)}
          <div class="controls-right">
            <button class="btn-secondary btn-sm" data-action="okey-sort-runs">1·2·3 Seri Diz</button>
            ${isMyTurn && view.phase === 'discard' ? `
              <button class="btn-gold btn-sm" data-action="okey-finish" ${uiState.selectedOkeyTileId ? '' : 'disabled'}>🏁 Bit!</button>
            ` : ''}
          </div>
        </div>
        <div class="istaka" id="okey-istaka">
          ${renderRow(0)}
          ${renderRow(14)}
        </div>`;
    } else if (view.gameId === 'pisti') {
      const cardsHtml = (me.hand || []).map((c, idx) =>
        renderCardHtml(c, {
          hand: true,
          disabled: !isMyTurn || view.phase !== 'playing',
          specialTag: getSpecialTag('pisti', c),
          extraClass: (uiState.animatePistiDeal || animateDeal) ? 'anim-deal' : '',
          style: (uiState.animatePistiDeal || animateDeal) ? `--deal-delay:${idx * 65}ms` : '',
          dataAttr: `data-play-card="${escapeHtml(c.id)}"`
        })
      ).join('');

      const closedCapturedCount = Math.max(0, me.capturedCount - me.pistiCount * 2);
      const closedLayers = Math.min(3, closedCapturedCount);
      const closedStackHtml = closedCapturedCount > 0
        ? `<div class="captured-closed-stack">
            ${Array.from({ length: closedLayers }, (_, idx) =>
              `<div class="card-visual back mini" style="left:${idx * 4}px;top:${idx * 2}px;z-index:${idx + 1};"></div>`
            ).join('')}
            <span class="captured-count-badge">${closedCapturedCount}</span>
          </div>`
        : `<div class="captured-closed-empty">0</div>`;

      const openPistisHtml = (me.pistiCards && me.pistiCards.length > 0)
        ? `<div class="pisti-open-list">
            ${me.pistiCards.map((pc) => renderCardHtml(pc.card, {
              extraClass: 'mini-pisti',
              specialTag: pc.isVale ? '+20' : '+10'
            })).join('')}
          </div>`
        : `<div class="captured-closed-empty" style="width:52px;">Yok</div>`;

      playerHtml = `
        <div class="player-controls-bar">
          <div class="controls-left">
            <span class="pod-badge">Toplam Kart: ${me.capturedCount} · Bu El: +${me.roundPts || 0}p</span>
          </div>
          ${renderSeatBadge(me, `<span class="pod-badge">${me.liveTotal ?? me.score}p</span><span>${isMyTurn ? 'Sıra Sende' : 'Bekliyor'}</span>`, isMyTurn && activeGame, '', true)}
          <div class="controls-right"></div>
        </div>
        <div class="cards-hand-wrap">
          <div class="pisti-hand-layout">
            <div class="cards-hand">${cardsHtml}</div>
            <div class="pisti-side-tray">
              <div class="pisti-tray-block">
                ${closedStackHtml}
                <small>Alınan (Kapalı)</small>
              </div>
              <div class="pisti-tray-block">
                ${openPistisHtml}
                <small>Piştiler (Açık · ${me.pistiCount})</small>
              </div>
            </div>
          </div>
        </div>`;
    } else if (view.gameId === 'batak') {
      const legalSet = new Set(view.legalCardIds || []);
      const canPlay = isMyTurn && view.phase === 'playing';
      const cardsHtml = (me.hand || []).map((c, idx) => {
        const legal = canPlay && legalSet.has(c.id);
        return renderCardHtml(c, {
          hand: true,
          disabled: canPlay && !legal,
          extraClass: animateDeal ? 'anim-deal' : '',
          style: animateDeal ? `--deal-delay:${idx * 35}ms` : '',
          title: canPlay && !legal ? 'Yere uyma / yükseltme kuralı nedeniyle oynanamaz' : '',
          dataAttr: legal ? `data-play-card="${escapeHtml(c.id)}"` : ''
        });
      }).join('');

      playerHtml = `
        <div class="player-controls-bar">
          <div class="controls-left">
            ${view.trumpSuit ? `<span class="pod-badge">Koz: ${Cards.SUIT_SYMBOLS[view.trumpSuit]} ${Cards.SUIT_NAMES_TR[view.trumpSuit]}</span>` : ''}
          </div>
          ${renderSeatBadge(me, `<span class="pod-badge">${me.tricksWon}/${me.bid ?? '-'} el</span><span>${me.score}p</span>`, isMyTurn && activeGame, '', true)}
          <div class="controls-right">
            <span style="font-size:0.8rem;color:var(--text-muted)">${canPlay ? 'Oynanabilir kartı seç' : ''}</span>
          </div>
        </div>
        <div class="cards-hand-wrap"><div class="cards-hand">${cardsHtml}</div></div>`;
    } else if (view.gameId === 'blof') {
      const selectedIds = new Set(uiState.selectedBlofIds || []);
      const canAct = isMyTurn && view.phase === 'playing';
      const cardsHtml = (me.hand || []).map((c, idx) =>
        renderCardHtml(c, {
          hand: true,
          selected: selectedIds.has(c.id),
          extraClass: animateDeal ? 'anim-deal' : '',
          style: animateDeal ? `--deal-delay:${idx * 35}ms` : '',
          dataAttr: `data-toggle-blof="${escapeHtml(c.id)}"`
        })
      ).join('');

      const rankSelect = !view.declaredRank
        ? `<select id="blof-rank-select" style="background:#061410;color:#fff;border:1px solid var(--gold);padding:6px 10px;border-radius:8px;">
            ${Cards.RANKS.map((r) => `<option value="${r}" ${uiState.blofRank === r ? 'selected' : ''}>${Cards.RANK_LABELS_TR[r]}</option>`).join('')}
           </select>`
        : `<span class="pod-badge" style="font-size:0.82rem;padding:5px 10px;">Masadaki Değer: ${Cards.RANK_LABELS_TR[view.declaredRank]}</span>`;

      playerHtml = `
        <div class="player-controls-bar">
          <div class="controls-left">${rankSelect}</div>
          ${renderSeatBadge(me, `<span>${me.cardCount} kart · ${me.score} galibiyet</span>`, isMyTurn && activeGame, '', true)}
          <div class="controls-right">
            ${canAct ? `
              <button class="btn-primary btn-sm" data-action="blof-play" ${selectedIds.size >= 1 && selectedIds.size <= 4 ? '' : 'disabled'}>
                Kapalı At (${selectedIds.size})
              </button>
              ${view.declaredRank ? `<button class="btn-secondary btn-sm" data-action="blof-pass">Pas Geç</button>` : ''}
            ` : ''}
          </div>
        </div>
        <div class="cards-hand-wrap"><div class="cards-hand">${cardsHtml}</div></div>`;
    } else if (view.gameId === 'papaz') {
      const cardsHtml = (me.hand || []).map((c, idx) => {
        let extra = '';
        let style = '';
        if (animateDeal) {
          extra = 'anim-deal';
          style = `--deal-delay:${idx * 45}ms`;
        } else if (animateMove && view.myDrawnCardId === c.id) {
          extra = 'anim-draw-in';
        }
        return renderCardHtml(c, {
          hand: true,
          specialTag: getSpecialTag('papaz', c),
          extraClass: extra,
          style
        });
      }).join('');

      playerHtml = `
        <div class="player-controls-bar">
          <div class="controls-left"></div>
          ${renderSeatBadge(me, me.safe ? '<span class="pod-badge">✓ Kurtuldun!</span>' : `<span>${me.cardCount} kart</span>`, isMyTurn && activeGame, '', true)}
          <div class="controls-right">
            ${me.cardCount >= 2 && view.phase === 'playing'
              ? `<button class="btn-secondary btn-sm" data-action="papaz-shuffle">🔀 Kartlarımı Karıştır</button>`
              : ''}
          </div>
        </div>
        <div class="cards-hand-wrap"><div class="cards-hand">${cardsHtml || '<span style="color:#34d399;font-weight:700">Elindeki tüm çiftler bitti, güvendesin!</span>'}</div></div>`;
    }
    } // end classic renderers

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

      let winnerIstakaHtml = '';
      if (view.gameId === 'okey' && info.winningGroups && info.winningGroups.length > 0) {
        const isSpecialFinish = info.discardedOkey || info.finishKind === 'cifte';
        winnerIstakaHtml = `
          <div class="winner-finish-badge ${isSpecialFinish ? 'special' : ''}">
            ${isSpecialFinish ? '★ ' : '✓ '}${escapeHtml(info.finishType || 'Normal Bitti')}
          </div>
          <div class="winner-istaka-showcase">
            <div class="winner-melds-row">
              ${info.winningGroups.map((grp) => `
                <div class="winner-meld">
                  ${grp.map((t) => renderOkeyTileHtml(t, view.okeySpec)).join('')}
                </div>`).join('')}
              ${info.finalTile ? `
                <div class="winner-final-box">
                  <small>Bitiş Taşı</small>
                  ${renderOkeyTileHtml(info.finalTile, view.okeySpec)}
                </div>` : ''}
            </div>
          </div>
          <table class="score-table" style="margin-top:10px;text-align:left;">
            <tr><th>Oyuncu</th><th class="num">Kalan Puan</th></tr>
            ${view.players.map((p) => `
              <tr>
                <td>${escapeHtml(p.name)}${p.id === info.winnerId ? ' 🏆' : ''}</td>
                <td class="num"><strong>${p.score}</strong></td>
              </tr>`).join('')}
          </table>`;
      }

      const canMatchRematch = ['pisti', 'poker', 'tavla', 'uno', 'monopoly'].includes(view.gameId);
      overlayHtml = `
        <div class="overlay-card ${winnerIstakaHtml ? 'overlay-card-wide' : ''}">
          <h2>${escapeHtml(info.title || 'El Bitti')}</h2>
          <p>${escapeHtml(info.detail || '')}</p>
          ${winnerIstakaHtml}
          ${breakdownHtml}
          <div class="overlay-actions">
            ${isHost && view.phase === 'round_over'
              ? `<button class="btn-primary" data-action="next-round">▶ Yeni El Başlat</button>`
              : ''}
            ${isHost && view.phase === 'match_over' && canMatchRematch
              ? `<button class="btn-primary" data-action="next-round">${view.gameId === 'pisti' ? '➕ Skoru Koruyarak Yeni El' : '🔄 Yeniden Başlat'}</button>`
              : ''}
            ${isHost
              ? `<button class="btn-gold" data-action="back-to-lobby">🎲 Lobiye Dön (Oyun Değiştir)</button>`
              : `<span class="hint-text">Masa sahibinin devam etmesi bekleniyor...</span>`}
          </div>
        </div>`;
    }

    const showScoreHud = !['okey', 'okey101', 'satranc', 'tavla', 'monopoly'].includes(view.gameId);
    const boardMode = ['satranc', 'tavla', 'monopoly'].includes(view.gameId);
    const scoreHudHtml = showScoreHud ? renderScoreboard(view) : '';
    return { opponentsHtml, centerHtml, playerHtml, overlayHtml, showOverlay: !!overlayHtml, scoreHudHtml, showScoreHud, boardMode };
  }

  root.KM = root.KM || {};
  root.KM.UI = {
    GAME_META,
    RULES_HTML,
    escapeHtml,
    renderCardHtml,
    renderOkeyTileHtml,
    renderShowcase,
    renderLobbyOptions,
    renderScoreboard,
    renderGameView,
    decomposeMonopolyBills,
    renderMonoBillHtml,
    analyzeRackGroupsFor101
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
