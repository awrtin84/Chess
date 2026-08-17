import { Chess } from "chess.js";

export function createGame(fen) {
    return fen ? new Chess(fen) : new Chess();
}

export function getBoardMatrix(game) {
    return game.board();
}

export function getLegalMovesFrom(game, square) {
    return game.moves({ square, verbose: true }).map((m) => m.to);
}

export function tryMove(game, from, to, promotion = "q") {
    try {
        return game.move({ from, to, promotion });
    } catch (e) {
        return null;
    }
}

export function tryMoveUci(game, uciMove) {
    const from = uciMove.slice(0, 2);
    const to = uciMove.slice(2, 4);
    const promotion = uciMove.slice(4, 5) || "q";
    return tryMove(game, from, to, promotion);
}

export function undoMove(game) {
    return game.undo();
}

export function getGameStatus(game) {
    if (game.isCheckmate())
        return { type: "checkmate", winner: game.turn() === "w" ? "b" : "w" };
    if (game.isStalemate()) return { type: "stalemate" };
    if (game.isDraw()) return { type: "draw" };
    if (game.isCheck()) return { type: "check", side: game.turn() };
    return { type: "playing" };
}

export function isGameOver(status) {
    return (
        status.type === "checkmate" ||
        status.type === "stalemate" ||
        status.type === "draw"
    );
}

export function squareName(fileIndex, rankIndexFromTop) {
    const files = "abcdefgh";
    const rank = 8 - rankIndexFromTop;
    return `${files[fileIndex]}${rank}`;
}

export function squareToIndices(square) {
    const files = "abcdefgh";
    const fileIndex = files.indexOf(square[0]);
    const rankIndexFromTop = 8 - parseInt(square[1], 10);
    return { fileIndex, rankIndexFromTop };
}

export function isPromotionMove(game, from, to) {
    const piece = game.get(from);
    if (!piece || piece.type !== "p") return false;
    const targetRank = to[1];
    return (
        (piece.color === "w" && targetRank === "8") ||
        (piece.color === "b" && targetRank === "1")
    );
}

export function getMovePairs(game) {
    const history = game.history();
    const pairs = [];
    for (let i = 0; i < history.length; i += 2) {
        pairs.push({
            number: i / 2 + 1,
            white: history[i],
            black: history[i + 1] || null,
        });
    }
    return pairs;
}

export const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9 };

export function getCapturedPieces(game) {
    const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const onBoard = {
        w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
        b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    };

    for (const row of game.board()) {
        for (const square of row) {
            if (square && square.type !== "k") {
                onBoard[square.color][square.type] += 1;
            }
        }
    }

    const capturedByWhite = [];
    const capturedByBlack = [];

    for (const type of ["q", "r", "b", "n", "p"]) {
        const blackMissing = startCounts[type] - onBoard.b[type];
        const whiteMissing = startCounts[type] - onBoard.w[type];
        for (let i = 0; i < blackMissing; i++) capturedByWhite.push(type);
        for (let i = 0; i < whiteMissing; i++) capturedByBlack.push(type);
    }

    return { capturedByWhite, capturedByBlack };
}

export function getKingSquareInCheck(game) {
    if (!game.isCheck()) return null;
    const turnColor = game.turn();
    const board = game.board();

    for (let rankIdx = 0; rankIdx < 8; rankIdx++) {
        for (let fileIdx = 0; fileIdx < 8; fileIdx++) {
            const piece = board[rankIdx][fileIdx];
            if (piece && piece.type === "k" && piece.color === turnColor) {
                return squareName(fileIdx, rankIdx);
            }
        }
    }
    return null;
}
