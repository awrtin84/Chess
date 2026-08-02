"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { connectToRoom, sendMove } from "@/lib/online-client";
import {
    createGame,
    getBoardMatrix,
    getLegalMovesFrom,
    tryMove,
    getGameStatus,
    squareName,
    isPromotionMove,
} from "@/lib/chess-utils";
import { getTheme } from "@/lib/themes";
import Square from "@/components/board/Square";
import PromotionModal from "@/components/board/PromotionModal";
import AnimatedPiece from "@/components/board/AnimatedPiece";
import ThemeToggle from "@/components/ThemeToggle";

export default function OnlineGamePage() {
    const { roomId } = useParams();
    const searchParams = useSearchParams();
    const role = searchParams.get("role") === "host" ? "host" : "guest";

    const [themeId, setThemeId] = useState("classic");
    const [game, setGame] = useState(() => createGame());
    const [myColor, setMyColor] = useState(null);
    const [connectionState, setConnectionState] = useState("connecting");
    const [bothConnected, setBothConnected] = useState(false);
    const [selected, setSelected] = useState(null);
    const [legalTargets, setLegalTargets] = useState([]);
    const [lastMove, setLastMove] = useState(null);
    const [pendingPromotion, setPendingPromotion] = useState(null);
    const [animatingMove, setAnimatingMove] = useState(null);
    const [, forceRender] = useState(0);

    const wsRef = useRef(null);
    const theme = getTheme(themeId);
    const board = useMemo(() => getBoardMatrix(game), [game, lastMove]);
    const status = useMemo(() => getGameStatus(game), [game, lastMove]);

    useEffect(() => {
        const ws = connectToRoom(roomId, role, {
            onOpen: () => setConnectionState("connected"),
            onClose: () => setConnectionState("disconnected"),
            onError: () => setConnectionState("error"),
            onMessage: (data) => {
                if (data.type === "init") {
                    setMyColor(data.color);
                    setBothConnected(data.bothConnected);
                }
                if (data.type === "presence") {
                    setBothConnected(data.bothConnected);
                }
                if (data.type === "move") {
                    const pieceColor = data.color;
                    const move = tryMove(
                        game,
                        data.from,
                        data.to,
                        data.promotion || "q",
                    );
                    if (move) {
                        setLastMove({ from: move.from, to: move.to });
                        setAnimatingMove({
                            from: move.from,
                            to: move.to,
                            type: move.promotion || move.piece,
                            color: pieceColor,
                        });
                        forceRender((n) => n + 1);
                    }
                }
                if (data.type === "error") {
                    console.warn(data.message);
                }
            },
        });

        wsRef.current = ws;
        return () => ws.close();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId, role]);

    const commitLocalMove = useCallback(
        (from, to, promotion) => {
            const pieceBefore = game.get(from);
            const move = tryMove(game, from, to, promotion);
            if (move) {
                setLastMove({ from: move.from, to: move.to });
                setAnimatingMove({
                    from: move.from,
                    to: move.to,
                    type: move.promotion || pieceBefore.type,
                    color: pieceBefore.color,
                });
                forceRender((n) => n + 1);
                sendMove(
                    wsRef.current,
                    move.from,
                    move.to,
                    move.promotion || null,
                );
            }
            setSelected(null);
            setLegalTargets([]);
            setPendingPromotion(null);
        },
        [game],
    );

    const handleSquareTap = useCallback(
        (square) => {
            if (!bothConnected || !myColor) return;
            if (pendingPromotion || animatingMove) return;
            if (game.turn() !== myColor) return;

            const piece = game.get(square);

            if (!selected) {
                if (piece && piece.color === myColor) {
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

            if (piece && piece.color === myColor) {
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
                    color: myColor,
                });
                return;
            }

            commitLocalMove(selected, square);
        },
        [
            game,
            selected,
            legalTargets,
            pendingPromotion,
            animatingMove,
            bothConnected,
            myColor,
            commitLocalMove,
        ],
    );

    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-6">
            <ThemeToggle themeId={themeId} onChange={setThemeId} />

            <div className="mb-2 text-sm opacity-70">Room: {roomId}</div>

            {connectionState === "connecting" && (
                <div className="mb-4 text-sm">Connecting...</div>
            )}
            {connectionState === "error" && (
                <div className="mb-4 text-sm text-destructive">
                    Connection failed
                </div>
            )}
            {connectionState === "connected" && !bothConnected && (
                <div className="mb-4 text-sm">
                    Waiting for opponent to join...
                </div>
            )}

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
                                commitLocalMove(
                                    pendingPromotion.from,
                                    pendingPromotion.to,
                                    type,
                                )
                            }
                        />
                    )}
                </div>

                <div className="mt-3 text-center text-sm opacity-80">
                    {status.type === "checkmate" &&
                        `Checkmate — winner: ${status.winner === "w" ? "White" : "Black"}`}
                    {status.type === "check" && "Check!"}
                    {status.type === "stalemate" && "Stalemate"}
                    {status.type === "draw" && "Draw"}
                    {status.type === "playing" &&
                        myColor &&
                        `You are ${myColor === "w" ? "White" : "Black"} — Turn: ${game.turn() === "w" ? "White" : "Black"}`}
                </div>
            </div>
        </main>
    );
}
