(function (root) {
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_VALUES = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };

  // Piece-square bonus tables from White perspective (row 0 = rank 8, row 7 = rank 1)
  const PST_PAWN = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 22, 22,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
  ];
  const PST_CENTER = [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-10,  5, 10, 15, 15, 10,  5,-10],
    [-10,  0, 15, 20, 20, 15,  0,-10],
    [-10,  5, 15, 20, 20, 15,  5,-10],
    [-10,  0, 10, 15, 15, 10,  0,-10],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20]
  ];

  function createInitialBoard() {
    const empty = () => Array.from({ length: 8 }, () => new Array(8).fill(null));
    const b = empty();
    const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    for (let c = 0; c < 8; c++) {
      b[0][c] = { color: 'b', type: back[c] };
      b[1][c] = { color: 'b', type: 'P' };
      b[6][c] = { color: 'w', type: 'P' };
      b[7][c] = { color: 'w', type: back[c] };
    }
    return b;
  }

  function cloneBoard(board) {
    return board.map((row) => row.map((p) => (p ? { ...p } : null)));
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function isSquareAttacked(board, r, c, byColor) {
    // Pawns
    const pawnDir = byColor === 'w' ? 1 : -1; // attacking pawn stands at r + pawnDir
    for (const dc of [-1, 1]) {
      const pr = r + pawnDir;
      const pc = c + dc;
      if (inBounds(pr, pc) && board[pr][pc]?.color === byColor && board[pr][pc]?.type === 'P') return true;
    }
    // Knights
    const kJumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of kJumps) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.color === byColor && board[nr][nc]?.type === 'N') return true;
    }
    // King
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = r + dr, kc = c + dc;
        if (inBounds(kr, kc) && board[kr][kc]?.color === byColor && board[kr][kc]?.type === 'K') return true;
      }
    }
    // Ortho rays (Rook / Queen)
    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'R' || p.type === 'Q')) return true;
          break;
        }
        nr += dr; nc += dc;
      }
    }
    // Diag rays (Bishop / Queen)
    for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p) {
          if (p.color === byColor && (p.type === 'B' || p.type === 'Q')) return true;
          break;
        }
        nr += dr; nc += dc;
      }
    }
    return false;
  }

  function findKing(board, color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'K') return { r, c };
      }
    }
    return null;
  }

  function applyMoveToSnapshot(snap, move) {
    const b = cloneBoard(snap.board);
    const castling = { ...snap.castling };
    const piece = b[move.fromR][move.fromC];
    const target = b[move.toR][move.toC];
    let capturedPiece = target ? { ...target } : null;
    let nextEnPassant = null;

    b[move.fromR][move.fromC] = null;

    if (move.enPassantCapture) {
      capturedPiece = b[move.fromR][move.toC] ? { ...b[move.fromR][move.toC] } : null;
      b[move.fromR][move.toC] = null;
    }

    if (piece.type === 'P' && Math.abs(move.toR - move.fromR) === 2) {
      nextEnPassant = { r: (move.fromR + move.toR) / 2, c: move.fromC };
    }

    // Castling rook shift
    if (move.castle === 'K') {
      b[move.toR][5] = b[move.toR][7];
      b[move.toR][7] = null;
    } else if (move.castle === 'Q') {
      b[move.toR][3] = b[move.toR][0];
      b[move.toR][0] = null;
    }

    // Update castling rights
    if (piece.type === 'K') {
      if (piece.color === 'w') { castling.wK = false; castling.wQ = false; }
      else { castling.bK = false; castling.bQ = false; }
    }
    if (piece.type === 'R') {
      if (move.fromR === 7 && move.fromC === 0) castling.wQ = false;
      if (move.fromR === 7 && move.fromC === 7) castling.wK = false;
      if (move.fromR === 0 && move.fromC === 0) castling.bQ = false;
      if (move.fromR === 0 && move.fromC === 7) castling.bK = false;
    }
    if (target && target.type === 'R') {
      if (move.toR === 7 && move.toC === 0) castling.wQ = false;
      if (move.toR === 7 && move.toC === 7) castling.wK = false;
      if (move.toR === 0 && move.toC === 0) castling.bQ = false;
      if (move.toR === 0 && move.toC === 7) castling.bK = false;
    }

    const placedType = move.promotion || piece.type;
    b[move.toR][move.toC] = { color: piece.color, type: placedType };

    return {
      board: b,
      castling,
      enPassant: nextEnPassant,
      turn: snap.turn === 'w' ? 'b' : 'w',
      capturedPiece
    };
  }

  function generateLegalMoves(snap, color = snap.turn) {
    const b = snap.board;
    const opp = color === 'w' ? 'b' : 'w';
    const pseudo = [];

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p || p.color !== color) continue;

        if (p.type === 'P') {
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          const promoRow = color === 'w' ? 0 : 7;
          const r1 = r + dir;
          if (inBounds(r1, c) && !b[r1][c]) {
            if (r1 === promoRow) {
              for (const promo of ['Q', 'R', 'B', 'N']) {
                pseudo.push({ fromR: r, fromC: c, toR: r1, toC: c, promotion: promo });
              }
            } else {
              pseudo.push({ fromR: r, fromC: c, toR: r1, toC: c });
              const r2 = r + dir * 2;
              if (r === startRow && !b[r2][c]) {
                pseudo.push({ fromR: r, fromC: c, toR: r2, toC: c });
              }
            }
          }
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (!inBounds(r1, nc)) continue;
            if (b[r1][nc] && b[r1][nc].color === opp) {
              if (r1 === promoRow) {
                for (const promo of ['Q', 'R', 'B', 'N']) {
                  pseudo.push({ fromR: r, fromC: c, toR: r1, toC: nc, promotion: promo });
                }
              } else {
                pseudo.push({ fromR: r, fromC: c, toR: r1, toC: nc });
              }
            } else if (snap.enPassant && snap.enPassant.r === r1 && snap.enPassant.c === nc) {
              pseudo.push({ fromR: r, fromC: c, toR: r1, toC: nc, enPassantCapture: true });
            }
          }
        } else if (p.type === 'N') {
          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const nr = r + dr, nc = c + dc;
            if (inBounds(nr, nc) && b[nr][nc]?.color !== color) {
              pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
            }
          }
        } else if (p.type === 'B' || p.type === 'R' || p.type === 'Q') {
          const dirs = [];
          if (p.type === 'R' || p.type === 'Q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
          if (p.type === 'B' || p.type === 'Q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
          for (const [dr, dc] of dirs) {
            let nr = r + dr, nc = c + dc;
            while (inBounds(nr, nc)) {
              const t = b[nr][nc];
              if (!t) {
                pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              } else {
                if (t.color === opp) pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
                break;
              }
              nr += dr; nc += dc;
            }
          }
        } else if (p.type === 'K') {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr, nc = c + dc;
              if (inBounds(nr, nc) && b[nr][nc]?.color !== color) {
                pseudo.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              }
            }
          }
          // Castling
          const homeRow = color === 'w' ? 7 : 0;
          if (r === homeRow && c === 4 && !isSquareAttacked(b, homeRow, 4, opp)) {
            const canK = color === 'w' ? snap.castling.wK : snap.castling.bK;
            const canQ = color === 'w' ? snap.castling.wQ : snap.castling.bQ;
            if (canK && !b[homeRow][5] && !b[homeRow][6] && b[homeRow][7]?.type === 'R' && b[homeRow][7]?.color === color &&
                !isSquareAttacked(b, homeRow, 5, opp) && !isSquareAttacked(b, homeRow, 6, opp)) {
              pseudo.push({ fromR: homeRow, fromC: 4, toR: homeRow, toC: 6, castle: 'K' });
            }
            if (canQ && !b[homeRow][3] && !b[homeRow][2] && !b[homeRow][1] && b[homeRow][0]?.type === 'R' && b[homeRow][0]?.color === color &&
                !isSquareAttacked(b, homeRow, 3, opp) && !isSquareAttacked(b, homeRow, 2, opp)) {
              pseudo.push({ fromR: homeRow, fromC: 4, toR: homeRow, toC: 2, castle: 'Q' });
            }
          }
        }
      }
    }

    const legal = [];
    for (const m of pseudo) {
      const next = applyMoveToSnapshot(snap, m);
      const king = findKing(next.board, color);
      if (king && !isSquareAttacked(next.board, king.r, king.c, opp)) {
        legal.push(m);
      }
    }
    return legal;
  }

  function hasInsufficientMaterial(board) {
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type !== 'K') pieces.push({ ...p, sqColor: (r + c) % 2 });
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0].type === 'B' || pieces[0].type === 'N')) return true;
    if (pieces.length === 2 && pieces[0].type === 'B' && pieces[1].type === 'B' && pieces[0].sqColor === pieces[1].sqColor) return true;
    return false;
  }

  function boardSignature(snap) {
    let s = snap.turn + '|';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = snap.board[r][c];
        s += p ? (p.color + p.type) : '.';
      }
    }
    s += `|${snap.castling.wK ? 1 : 0}${snap.castling.wQ ? 1 : 0}${snap.castling.bK ? 1 : 0}${snap.castling.bQ ? 1 : 0}`;
    return s;
  }

  function toAlgebraic(piece, move, captured, checkFlag, mateFlag) {
    if (move.castle === 'K') return 'O-O' + (mateFlag ? '#' : (checkFlag ? '+' : ''));
    if (move.castle === 'Q') return 'O-O-O' + (mateFlag ? '#' : (checkFlag ? '+' : ''));
    const dest = FILES[move.toC] + (8 - move.toR);
    let prefix = '';
    if (piece.type === 'P') {
      prefix = captured ? FILES[move.fromC] + 'x' : '';
    } else {
      prefix = piece.type + (captured ? 'x' : '');
    }
    const promo = move.promotion ? '=' + move.promotion : '';
    const suffix = mateFlag ? '#' : (checkFlag ? '+' : '');
    return prefix + dest + promo + suffix;
  }

  function evaluateBoard(snap) {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = snap.board[r][c];
        if (!p) continue;
        let val = PIECE_VALUES[p.type];
        const pstRow = p.color === 'w' ? r : 7 - r;
        if (p.type === 'P') val += PST_PAWN[pstRow][c];
        else if (p.type !== 'K') val += PST_CENTER[pstRow][c];
        score += p.color === 'w' ? val : -val;
      }
    }
    return score;
  }

  function pickBestBotMove(snap, color, depth = 2) {
    const moves = generateLegalMoves(snap, color);
    if (moves.length === 0) return null;

    // Order captures / promotions first for stronger alpha-beta pruning
    moves.sort((a, b) => {
      const ca = snap.board[a.toR][a.toC] ? PIECE_VALUES[snap.board[a.toR][a.toC].type] : (a.promotion ? 800 : 0);
      const cb = snap.board[b.toR][b.toC] ? PIECE_VALUES[snap.board[b.toR][b.toC].type] : (b.promotion ? 800 : 0);
      return cb - ca;
    });

    function alphabeta(node, d, alpha, beta, maximizing) {
      if (d === 0) return evaluateBoard(node);
      const leg = generateLegalMoves(node, node.turn);
      if (leg.length === 0) {
        const king = findKing(node.board, node.turn);
        const opp = node.turn === 'w' ? 'b' : 'w';
        if (king && isSquareAttacked(node.board, king.r, king.c, opp)) {
          return maximizing ? -50000 - d : 50000 + d;
        }
        return 0;
      }

      leg.sort((a, b) => {
        const ca = node.board[a.toR][a.toC] ? PIECE_VALUES[node.board[a.toR][a.toC].type] : 0;
        const cb = node.board[b.toR][b.toC] ? PIECE_VALUES[node.board[b.toR][b.toC].type] : 0;
        return cb - ca;
      });

      if (maximizing) {
        let best = -Infinity;
        for (const m of leg) {
          const nxt = applyMoveToSnapshot(node, m);
          const v = alphabeta(nxt, d - 1, alpha, beta, false);
          if (v > best) best = v;
          if (v > alpha) alpha = v;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        let best = Infinity;
        for (const m of leg) {
          const nxt = applyMoveToSnapshot(node, m);
          const v = alphabeta(nxt, d - 1, alpha, beta, true);
          if (v < best) best = v;
          if (v < beta) beta = v;
          if (beta <= alpha) break;
        }
        return best;
      }
    }

    const maximizing = color === 'w';
    let bestScore = maximizing ? -Infinity : Infinity;
    let bestMoves = [];

    for (const m of moves) {
      const nxt = applyMoveToSnapshot(snap, m);
      const score = alphabeta(nxt, depth - 1, -Infinity, Infinity, !maximizing);
      if (maximizing) {
        if (score > bestScore) { bestScore = score; bestMoves = [m]; }
        else if (score === bestScore) bestMoves.push(m);
      } else {
        if (score < bestScore) { bestScore = score; bestMoves = [m]; }
        else if (score === bestScore) bestMoves.push(m);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
  }

  function createMatch(players) {
    const state = {
      gameId: 'satranc',
      options: {},
      players: players.slice(0, 2).map((p, i) => ({
        id: p.id,
        name: p.name,
        isBot: !!p.isBot,
        seat: i,
        color: i === 0 ? 'w' : 'b',
        score: 0
      })),
      round: 0,
      turnIndex: 0,
      phase: 'playing', // 'playing' | 'round_over'
      board: null,
      turn: 'w',
      castling: null,
      enPassant: null,
      halfmoveClock: 0,
      positionCounts: {},
      capturedByW: [],
      capturedByB: [],
      moveHistory: [],
      inCheck: null,
      lastMove: null,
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
    // Swap colors cleanly on rematch rounds after round 1
    if (state.round > 1) {
      state.players.forEach((p) => { p.color = p.color === 'w' ? 'b' : 'w'; });
    } else {
      state.players[0].color = 'w';
      state.players[1].color = 'b';
    }
    state.board = createInitialBoard();
    state.turn = 'w';
    state.turnIndex = state.players.findIndex((p) => p.color === 'w');
    state.castling = { wK: true, wQ: true, bK: true, bQ: true };
    state.enPassant = null;
    state.halfmoveClock = 0;
    state.capturedByW = [];
    state.capturedByB = [];
    state.moveHistory = [];
    state.inCheck = null;
    state.lastMove = null;
    state.phase = 'playing';
    state.winnerInfo = null;
    const sig = boardSignature(state);
    state.positionCounts = { [sig]: 1 };

    const wp = state.players[state.turnIndex];
    state.lastActionText = `${state.round}. Satranç Partisi başladı! Beyazlar (${wp.name}) oynar.`;
  }

  function finishChessRound(state, winnerColor, title, detail) {
    state.phase = 'round_over';
    if (winnerColor) {
      const winner = state.players.find((p) => p.color === winnerColor);
      if (winner) winner.score += 1;
    } else {
      state.players.forEach((p) => { p.score += 0.5; });
    }
    state.winnerInfo = {
      title,
      detail,
      breakdown: state.players.map((p) => ({
        name: `${p.name} (${p.color === 'w' ? 'Beyaz' : 'Siyah'})`,
        status: !winnerColor ? 'Berabere (+0.5)' : (p.color === winnerColor ? 'Kazandı (+1)' : 'Kaybetti'),
        roundPts: !winnerColor ? 0.5 : (p.color === winnerColor ? 1 : 0),
        totalPts: p.score
      }))
    };
    state.lastActionText = title;
  }

  function handleAction(state, playerId, action) {
    if (!action || !action.type) return { ok: false, error: 'Geçersiz hamle.' };

    if (action.type === 'NEXT_ROUND') {
      if (state.phase !== 'round_over') return { ok: false, error: 'Parti henüz bitmedi.' };
      startRound(state);
      return { ok: true, event: 'deal' };
    }

    if (state.phase !== 'playing') return { ok: false, error: 'Parti sona erdi.' };

    const pIdx = state.players.findIndex((p) => p.id === playerId);
    if (pIdx === -1) return { ok: false, error: 'Oyuncu bulunamadı.' };
    const actor = state.players[pIdx];

    if (action.type === 'RESIGN') {
      const oppColor = actor.color === 'w' ? 'b' : 'w';
      const opp = state.players.find((p) => p.color === oppColor);
      finishChessRound(state, oppColor, `🏳️ ${opp.name} Kazandı!`, `${actor.name} oyundan çekildi (Pes).`);
      return { ok: true, event: 'win' };
    }

    if (pIdx !== state.turnIndex) return { ok: false, error: 'Hamle sırası sende değil!' };
    if (action.type !== 'MOVE') return { ok: false, error: 'Bilinmeyen hamle.' };

    const legal = generateLegalMoves(state, actor.color);
    const chosen = legal.find((m) =>
      m.fromR === action.fromR &&
      m.fromC === action.fromC &&
      m.toR === action.toR &&
      m.toC === action.toC &&
      (m.promotion || null) === (action.promotion || (m.promotion ? 'Q' : null))
    );
    if (!chosen) return { ok: false, error: 'Kurallara uygun hamle değil.' };

    const movedPiece = state.board[chosen.fromR][chosen.fromC];
    const nxt = applyMoveToSnapshot(state, chosen);

    state.board = nxt.board;
    state.castling = nxt.castling;
    state.enPassant = nxt.enPassant;
    state.turn = nxt.turn;
    state.turnIndex = state.players.findIndex((p) => p.color === state.turn);
    state.playSeq += 1;
    state.lastMove = { fromR: chosen.fromR, fromC: chosen.fromC, toR: chosen.toR, toC: chosen.toC };

    if (nxt.capturedPiece) {
      if (actor.color === 'w') state.capturedByW.push(nxt.capturedPiece.type);
      else state.capturedByB.push(nxt.capturedPiece.type);
    }

    if (movedPiece.type === 'P' || nxt.capturedPiece) state.halfmoveClock = 0;
    else state.halfmoveClock += 1;

    const sig = boardSignature(state);
    state.positionCounts[sig] = (state.positionCounts[sig] || 0) + 1;

    const oppKing = findKing(state.board, state.turn);
    const isCheck = !!(oppKing && isSquareAttacked(state.board, oppKing.r, oppKing.c, actor.color));
    state.inCheck = isCheck ? oppKing : null;

    const oppMoves = generateLegalMoves(state, state.turn);
    const isMate = isCheck && oppMoves.length === 0;
    const isStale = !isCheck && oppMoves.length === 0;
    const notation = toAlgebraic(movedPiece, chosen, nxt.capturedPiece, isCheck, isMate);
    state.moveHistory.push(notation);

    if (isMate) {
      finishChessRound(state, actor.color, `♔ ŞAH MAT! ${actor.name} Kazandı!`, `${notation} hamlesiyle oyunu bitirdi.`);
      return { ok: true, event: 'win' };
    }
    if (isStale) {
      finishChessRound(state, null, '🤝 PAT (Berabere)!', 'Rakip şah tehdit altında değil ama oynayacak hamle kalmadı.');
      return { ok: true, event: 'round_over' };
    }
    if (hasInsufficientMaterial(state.board)) {
      finishChessRound(state, null, '🤝 Yetersiz Materyal (Berabere)', 'Hiçbir taraf mat yapabilecek taş gücüne sahip değil.');
      return { ok: true, event: 'round_over' };
    }
    if (state.halfmoveClock >= 100 || state.positionCounts[sig] >= 3) {
      finishChessRound(state, null, '🤝 Berabere', state.halfmoveClock >= 100 ? '50 hamle kuralı doldu.' : 'Aynı konum 3 kez tekrarlandı.');
      return { ok: true, event: 'round_over' };
    }

    const nextPlayer = state.players[state.turnIndex];
    state.lastActionText = `${actor.name}: ${notation}${isCheck ? ' (ŞAH!)' : ''} — Sıra ${nextPlayer.name}'de.`;
    return { ok: true, event: 'tile' };
  }

  function runBotTurn(state, botId) {
    if (state.phase !== 'playing') return { ok: false };
    const pIdx = state.players.findIndex((p) => p.id === botId);
    if (pIdx === -1 || pIdx !== state.turnIndex) return { ok: false };
    const bot = state.players[pIdx];
    const move = pickBestBotMove(state, bot.color, 2);
    if (!move) return { ok: false };
    return handleAction(state, botId, {
      type: 'MOVE',
      fromR: move.fromR,
      fromC: move.fromC,
      toR: move.toR,
      toC: move.toC,
      promotion: move.promotion || null
    });
  }

  function getView(state, viewerId) {
    const me = state.players.find((p) => p.id === viewerId);
    const myColor = me ? me.color : 'w';
    const isMyTurn = state.phase === 'playing' && state.players[state.turnIndex]?.id === viewerId;
    const legalMoves = isMyTurn ? generateLegalMoves(state, myColor) : [];

    return {
      gameId: 'satranc',
      options: state.options,
      round: state.round,
      phase: state.phase,
      turn: state.turn,
      turnPlayerId: state.players[state.turnIndex]?.id,
      board: state.board,
      inCheck: state.inCheck,
      lastMove: state.lastMove,
      capturedByW: state.capturedByW,
      capturedByB: state.capturedByB,
      moveHistory: state.moveHistory,
      legalMoves,
      dealSeq: state.dealSeq,
      playSeq: state.playSeq,
      lastActionText: state.lastActionText,
      winnerInfo: state.winnerInfo,
      players: state.players.map((p) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        seat: p.seat,
        color: p.color,
        score: p.score
      }))
    };
  }

  const Engine = {
    createMatch,
    handleAction,
    runBotTurn,
    getView,
    generateLegalMoves
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    root.KM = root.KM || {};
    root.KM.Games = root.KM.Games || {};
    root.KM.Games.satranc = Engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
