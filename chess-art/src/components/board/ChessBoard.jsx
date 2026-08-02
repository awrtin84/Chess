"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
    createGame,
    getBoardMatrix,
    getLegalMovesFrom,
    tryMove,
    tryMoveUci,
    getGameStatus,
    squareName,
    isPromotionMove,
} from "@/lib/chess-utils";
import { getTheme } from "@/lib/themes";
import { useStockfish } from "@/hooks/useStockfish";
import Square from "./Square";
import PromotionModal from "./PromotionModal";
import AnimatedPiece from "./AnimatedPiece";

export default function ChessBoard({
    themeId = "classic",
    mode = "local",
    playerColor = "w",
    aiDepth = 12,
    onStatusChange,
}) {
    const [game, setGame] = useState(() => createGame());
    const [selected, setSelected] = useState(null);
    const [legalTargets, setLegalTargets] = useState([]);
    const [lastMove, setLastMove] = useState(null);
    const [pendingPromotion, setPendingPromotion] = useState(null);
    const [animatingMove, setAnimatingMove] = useState(null);
    const [isAiThinking, setIsAiThinking] = useState(false);
    const [, forceRender] = useState(0);

    const theme = getTheme(themeId);
    const board = useMemo(() => getBoardMatrix(game), [game, lastMove]);
    const status = useMemo(() => getGameStatus(game), [game, lastMove]);
    const { isReady: aiReady, requestMove } = useStockfish(10);

    const applyAnimatedMove = useCallback(
        (move, pieceColor) => {
            setLastMove({ from: move.from, to: move.to });
            setAnimatingMove({
                from: move.from,
                to: move.to,
                type: move.promotion || move.piece,
                color: pieceColor,
            });
            forceRender((n) => n + 1);
            onStatusChange?.(getGameStatus(game));
        },
        [game, onStatusChange],
    );

    const commitMove = useCallback(
        (from, to, promotion) => {
            const pieceBefore = game.get(from);
            const move = tryMove(game, from, to, promotion);
            if (move) applyAnimatedMove(move, pieceBefore.color);
            setSelected(null);
            setLegalTargets([]);
            setPendingPromotion(null);
        },
        [game, applyAnimatedMove],
    );

    useEffect(() => {
        if (mode !== "ai" || !aiReady) return;
        if (game.turn() === playerColor) return;
        if (
            status.type === "checkmate" ||
            status.type === "stalemate" ||
            status.type === "draw"
        )
            return;
        if (animatingMove || pendingPromotion) return;

        setIsAiThinking(true);
        requestMove(game.fen(), aiDepth).then((uciMove) => {
            setIsAiThinking(false);
            if (!uciMove) return;
            const pieceBefore = game.get(uciMove.slice(0, 2));
            const move = tryMoveUci(game, uciMove);
            if (move) applyAnimatedMove(move, pieceBefore.color);
        });
    }, [
        mode,
        aiReady,
        game,
        status.type,
        playerColor,
        aiDepth,
        animatingMove,
        pendingPromotion,
        requestMove,
        applyAnimatedMove,
    ]);

    const handleSquareTap = useCallback(
        (square) => {
            if (pendingPromotion || animatingMove || isAiThinking) return;
            if (mode === "ai" && game.turn() !== playerColor) return;

            const piece = game.get(square);

            if (!selected) {
                if (piece && piece.color === game.turn()) {
                    setSelected(square);
                    setLegalTargets(getLegalMovesFrom(game, square));
                }
                return;
            }

            if (square === selected) {
                setSelected(null);
                setLegalTargets([]);
                return;
            }

            if (piece && piece.color === game.turn()) {
                setSelected(square);
                setLegalTargets(getLegalMovesFrom(game, square));
                return;
            }

            if (!legalTargets.includes(square)) {
                setSelected(null);
                setLegalTargets([]);
                return;
            }

            if (isPromotionMove(game, selected, square)) {
                setPendingPromotion({
                    from: selected,
                    to: square,
                    color: game.turn(),
                });
                return;
            }

            commitMove(selected, square);
        },
        [
            game,
            selected,
            legalTargets,
            pendingPromotion,
            animatingMove,
            isAiThinking,
            mode,
            playerColor,
            commitMove,
        ],
    );

    return (
        <div
            className="w-full mx-auto touch-none select-none relative"
            style={{ maxWidth: "min(92vw, 640px)" }}
        >
            <div
                className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden shadow-lg relative"
                style={{ border: `3px solid ${theme.board.border}` }}
            >
                {board.map((row, rankIdx) =>
                    row.map((piece, fileIdx) => {
                        const sq = squareName(fileIdx, rankIdx);
                        const isDark = (fileIdx + rankIdx) % 2 === 1;
                        const isSelected = sq === selected;
                        const isLegalTarget = legalTargets.includes(sq);
                        const isLastMove =
                            lastMove &&
                            (sq === lastMove.from || sq === lastMove.to);
                        const hidePiece =
                            animatingMove && sq === animatingMove.to;

                        return (
                            <Square
                                key={sq}
                                square={sq}
                                piece={piece}
                                isDark={isDark}
                                isSelected={isSelected}
                                isLegalTarget={isLegalTarget}
                                isLastMove={isLastMove}
                                hidePiece={hidePiece}
                                theme={theme}
                                onTap={handleSquareTap}
                            />
                        );
                    }),
                )}

                {animatingMove && (
                    <AnimatedPiece
                        from={animatingMove.from}
                        to={animatingMove.to}
                        type={animatingMove.type}
                        color={animatingMove.color}
                        pieceSet={theme.pieceSet}
                        onDone={() => setAnimatingMove(null)}
                    />
                )}

                {pendingPromotion && (
                    <PromotionModal
                        color={pendingPromotion.color}
                        pieceSet={theme.pieceSet}
                        onSelect={(type) =>
                            commitMove(
                                pendingPromotion.from,
                                pendingPromotion.to,
                                type,
                            )
                        }
                    />
                )}
            </div>

            <div className="mt-3 text-center text-sm opacity-80">
                {isAiThinking && "AI is thinking..."}
                {!isAiThinking &&
                    status.type === "checkmate" &&
                    `Checkmate — winner: ${status.winner === "w" ? "White" : "Black"}`}
                {!isAiThinking && status.type === "check" && "Check!"}
                {!isAiThinking && status.type === "stalemate" && "Stalemate"}
                {!isAiThinking && status.type === "draw" && "Draw"}
                {!isAiThinking &&
                    status.type === "playing" &&
                    `Turn: ${game.turn() === "w" ? "White" : "Black"}`}
            </div>
        </div>
    );
}
