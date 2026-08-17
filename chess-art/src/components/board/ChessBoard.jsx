"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
    createGame,
    getBoardMatrix,
    getLegalMovesFrom,
    tryMove,
    tryMoveUci,
    undoMove,
    getGameStatus,
    isGameOver,
    squareName,
    isPromotionMove,
    getMovePairs,
    getCapturedPieces,
    PIECE_VALUES,
} from "@/lib/chess-utils";
import { getTheme } from "@/lib/themes";
import { useStockfish } from "@/hooks/useStockfish";
import { playSound } from "@/lib/sound-manager";
import Square from "./Square";
import PromotionModal from "./PromotionModal";
import AnimatedPiece from "./AnimatedPiece";
import MoveHistory from "./MoveHistory";
import GameEndPanel from "./GameEndPanel";
import GameControls from "./GameControls";
import ThemeSelect from "@/components/ThemeSelect";
import CapturedTray from "./CapturedTray";
import BoardFlipButton from "./BoardFlipButton";

function materialValue(pieces) {
    return pieces.reduce((sum, type) => sum + PIECE_VALUES[type], 0);
}

function soundForMove(move, gameAfterMove) {
    if (
        gameAfterMove.isCheckmate() ||
        gameAfterMove.isStalemate() ||
        gameAfterMove.isDraw()
    )
        return "gameover";
    if (gameAfterMove.isCheck()) return "check";
    if (move.captured) return "capture";
    return "move";
}

export default function ChessBoard({
    mode = "local",
    playerColor = "w",
    aiDepth = 12,
    aiSkillLevel = 10,
}) {
    const [themeId, setThemeId] = useState("classic");
    const [game, setGame] = useState(() => createGame());
    const [selected, setSelected] = useState(null);
    const [legalTargets, setLegalTargets] = useState([]);
    const [lastMove, setLastMove] = useState(null);
    const [pendingPromotion, setPendingPromotion] = useState(null);
    const [animatingMove, setAnimatingMove] = useState(null);
    const [isAiThinking, setIsAiThinking] = useState(false);
    const [flipped, setFlipped] = useState(false);
    const [version, setVersion] = useState(0);

    const theme = getTheme(themeId);
    const board = useMemo(() => getBoardMatrix(game), [game, version]);
    const status = useMemo(() => getGameStatus(game), [game, version]);
    const movePairs = useMemo(() => getMovePairs(game), [game, version]);
    const { capturedByWhite, capturedByBlack } = useMemo(
        () => getCapturedPieces(game),
        [game, version],
    );
    const { isReady: aiReady, requestMove } = useStockfish(aiSkillLevel);

    const whiteMaterial = materialValue(capturedByWhite);
    const blackMaterial = materialValue(capturedByBlack);

    const applyAnimatedMove = useCallback(
        (move, pieceColor) => {
            setLastMove({ from: move.from, to: move.to });
            setAnimatingMove({
                from: move.from,
                to: move.to,
                type: move.promotion || move.piece,
                color: pieceColor,
            });
            setVersion((v) => v + 1);
            playSound(soundForMove(move, game));
        },
        [game],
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
        if (isGameOver(status)) return;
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
        status,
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
            if (isGameOver(status)) return;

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
            status,
            commitMove,
        ],
    );

    const handleUndo = useCallback(() => {
        if (animatingMove || pendingPromotion || isAiThinking) return;
        if (game.history().length === 0) return;
        undoMove(game);
        if (mode === "ai" && game.history().length > 0) undoMove(game);
        setSelected(null);
        setLegalTargets([]);
        setLastMove(null);
        setVersion((v) => v + 1);
    }, [game, mode, animatingMove, pendingPromotion, isAiThinking]);

    const handleRematch = useCallback(() => {
        setGame(createGame());
        setSelected(null);
        setLegalTargets([]);
        setLastMove(null);
        setAnimatingMove(null);
        setPendingPromotion(null);
        setVersion((v) => v + 1);
    }, []);

    const undoDisabled =
        game.history().length === 0 ||
        !!animatingMove ||
        !!pendingPromotion ||
        isAiThinking;
    const renderRows = flipped ? [...board].reverse() : board;

    return (
        <div className="w-full grid gap-8 items-start justify-center grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,640px)_minmax(0,1fr)]">
            <div className="hidden md:block" />

            <div className="flex flex-col items-center gap-4 w-full">
                <div className="w-full flex justify-between px-1">
                    <CapturedTray
                        pieces={flipped ? capturedByWhite : capturedByBlack}
                        color={flipped ? "w" : "b"}
                        pieceSet={theme.pieceSet}
                        materialDiff={
                            flipped
                                ? whiteMaterial - blackMaterial > 0
                                    ? whiteMaterial - blackMaterial
                                    : 0
                                : blackMaterial - whiteMaterial > 0
                                  ? blackMaterial - whiteMaterial
                                  : 0
                        }
                    />
                </div>

                <div className="w-full touch-none select-none relative">
                    <div
                        className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden shadow-lg relative"
                        style={{ border: `3px solid ${theme.board.border}` }}
                    >
                        {renderRows.map((row, displayRankIdx) => {
                            const actualRankIdx = flipped
                                ? 7 - displayRankIdx
                                : displayRankIdx;
                            const renderCols = flipped
                                ? [...row].reverse()
                                : row;

                            return renderCols.map((piece, displayFileIdx) => {
                                const actualFileIdx = flipped
                                    ? 7 - displayFileIdx
                                    : displayFileIdx;
                                const sq = squareName(
                                    actualFileIdx,
                                    actualRankIdx,
                                );
                                const isDark =
                                    (actualFileIdx + actualRankIdx) % 2 === 1;
                                const isSelected = sq === selected;
                                const isLegalTarget = legalTargets.includes(sq);
                                const isLastMove =
                                    lastMove &&
                                    (sq === lastMove.from ||
                                        sq === lastMove.to);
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
                            });
                        })}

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

                        {isGameOver(status) && (
                            <GameEndPanel
                                status={status}
                                onRematch={handleRematch}
                            />
                        )}
                    </div>
                </div>

                <div className="w-full flex justify-between px-1">
                    <CapturedTray
                        pieces={flipped ? capturedByBlack : capturedByWhite}
                        color={flipped ? "b" : "w"}
                        pieceSet={theme.pieceSet}
                        materialDiff={
                            flipped
                                ? blackMaterial - whiteMaterial > 0
                                    ? blackMaterial - whiteMaterial
                                    : 0
                                : whiteMaterial - blackMaterial > 0
                                  ? whiteMaterial - blackMaterial
                                  : 0
                        }
                    />
                </div>

                <div
                    className="rounded-md px-4 py-2 text-sm font-medium flex items-center gap-2"
                    style={{
                        border: "1px solid var(--panel-border)",
                        backgroundColor: "var(--panel)",
                    }}
                >
                    <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{
                            backgroundColor:
                                game.turn() === "w"
                                    ? "var(--ivory)"
                                    : "var(--brass)",
                        }}
                    />
                    {isAiThinking
                        ? "AI is thinking..."
                        : status.type === "check"
                          ? "Check!"
                          : `Turn: ${game.turn() === "w" ? "White" : "Black"}`}
                </div>

                <div className="flex items-center gap-2 w-full justify-center">
                    <ThemeSelect themeId={themeId} onChange={setThemeId} />
                    <GameControls
                        onUndo={handleUndo}
                        undoDisabled={undoDisabled}
                    />
                    <BoardFlipButton onFlip={() => setFlipped((f) => !f)} />
                </div>
            </div>

            <div
                className="w-full flex justify-center md:justify-start"
                style={{ maxWidth: "280px" }}
            >
                <MoveHistory movePairs={movePairs} />
            </div>
        </div>
    );
}
