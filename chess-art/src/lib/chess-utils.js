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
