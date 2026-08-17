"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { createReconnectingConnection } from "@/lib/online-client";
import {
    createGame,
    getBoardMatrix,
    getLegalMovesFrom,
    isPromotionMove,
    squareName,
    getCapturedPieces,
    getKingSquareInCheck,
    PIECE_VALUES,
} from "@/lib/chess-utils";
import { getTheme } from "@/lib/themes";
import { playSound } from "@/lib/sound-manager";
import Square from "@/components/board/Square";
import PromotionModal from "@/components/board/PromotionModal";
import AnimatedPiece from "@/components/board/AnimatedPiece";
import MoveHistory from "@/components/board/MoveHistory";
import GameEndPanel from "@/components/board/GameEndPanel";
import CapturedTray from "@/components/board/CapturedTray";
import BackButton from "@/components/BackButton";
import CopyRoomLink from "@/components/CopyRoomLink";
import QuickReactions from "@/components/QuickReactions";
import ReactionToast from "@/components/ReactionToast";
import { Undo2 } from "lucide-react";

function materialValue(pieces) {
    return pieces.reduce((sum, type) => sum + PIECE_VALUES[type], 0);
}

export default function OnlineGamePage() {
    const { roomId } = useParams();
    const searchParams = useSearchParams();
    const role = searchParams.get("role") === "host" ? "host" : "guest";

    const [game, setGame] = useState(() => createGame());
    const [myColor, setMyColor] = useState(null);
    const [connectionState, setConnectionState] = useState("connecting");
    const [bothConnected, setBothConnected] = useState(false);
    const [selected, setSelected] = useState(null);
    const [legalTargets, setLegalTargets] = useState([]);
    const [lastMove, setLastMove] = useState(null);
    const [pendingPromotion, setPendingPromotion] = useState(null);
    const [animatingMove, setAnimatingMove] = useState(null);
    const [moveHistorySAN, setMoveHistorySAN] = useState([]);
    const [undoRequestIncoming, setUndoRequestIncoming] = useState(false);
    const [undoRequestSent, setUndoRequestSent] = useState(false);
    const [rematchRequestIncoming, setRematchRequestIncoming] = useState(false);
    const [rematchRequestSent, setRematchRequestSent] = useState(false);
    const [activeReaction, setActiveReaction] = useState(null);
    const [version, setVersion] = useState(0);

    const connRef = useRef(null);
    const theme = getTheme("classic");
    const board = useMemo(() => getBoardMatrix(game), [game, version]);
    const { capturedByWhite, capturedByBlack } = useMemo(
        () => getCapturedPieces(game),
        [game, version],
    );
    const checkSquare = useMemo(
        () => getKingSquareInCheck(game),
        [game, version],
    );
    const whiteMaterial = materialValue(capturedByWhite);
    const blackMaterial = materialValue(capturedByBlack);
    const flipped = myColor === "b";

    const movePairs = useMemo(() => {
        const pairs = [];
        for (let i = 0; i < moveHistorySAN.length; i += 2) {
            pairs.push({
                number: i / 2 + 1,
                white: moveHistorySAN[i],
                black: moveHistorySAN[i + 1] || null,
            });
        }
        return pairs;
    }, [moveHistorySAN]);

    const syncFromServer = useCallback(
        (fen, history) => {
            game.load(fen);
            setMoveHistorySAN(history);
            setLastMove(null);
            setVersion((v) => v + 1);
        },
        [game],
    );

    const showReaction = useCallback((emoji) => {
        setActiveReaction({ id: Date.now(), value: emoji });
        setTimeout(() => setActiveReaction(null), 1600);
    }, []);

    useEffect(() => {
        const conn = createReconnectingConnection(roomId, role, {
            onOpen: () => setConnectionState("connected"),
            onClose: () => setConnectionState("disconnected"),
            onReconnecting: () => setConnectionState("reconnecting"),
            onError: () => setConnectionState("error"),
            onMessage: (data) => {
                if (data.type === "init") {
                    setMyColor(data.color);
                    setBothConnected(data.bothConnected);
                    syncFromServer(data.fen, data.moveHistory);
                }

                if (data.type === "presence") {
                    setBothConnected(data.bothConnected);
                }

                if (data.type === "move") {
                    const piecesBefore = (
                        game
                            .fen()
                            .split(" ")[0]
                            .match(/[a-zA-Z]/g) || []
                    ).length;
                    const promotedOrPieceType = data.promotion || data.piece;

                    setLastMove({ from: data.from, to: data.to });
                    setAnimatingMove({
                        from: data.from,
                        to: data.to,
                        type: promotedOrPieceType,
                        color: data.color,
                    });
                    setMoveHistorySAN(data.moveHistory);
                    game.load(data.fen);
                    const piecesAfter = (
                        game
                            .fen()
                            .split(" ")[0]
                            .match(/[a-zA-Z]/g) || []
                    ).length;
                    setVersion((v) => v + 1);

                    if (
                        game.isCheckmate() ||
                        game.isStalemate() ||
                        game.isDraw()
                    ) {
                        playSound("gameover");
                    } else if (game.isCheck()) {
                        playSound("check");
                    } else if (piecesAfter < piecesBefore) {
                        playSound("capture");
                    } else {
                        playSound("move");
                    }
                }

                if (data.type === "undo_request") setUndoRequestIncoming(true);
                if (data.type === "undo_result") {
                    setUndoRequestIncoming(false);
                    setUndoRequestSent(false);
                    syncFromServer(data.fen, data.moveHistory);
                }

                if (data.type === "rematch_request")
                    setRematchRequestIncoming(true);
                if (data.type === "rematch_result") {
                    setRematchRequestIncoming(false);
                    setRematchRequestSent(false);
                    syncFromServer(data.fen, data.moveHistory);
                }

                if (data.type === "reaction") {
                    showReaction(data.emoji);
                }
            },
        });

        connRef.current = conn;
        return () => conn.close();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId, role]);

    const status = useMemo(() => {
        if (game.isCheckmate())
            return {
                type: "checkmate",
                winner: game.turn() === "w" ? "b" : "w",
            };
        if (game.isStalemate()) return { type: "stalemate" };
        if (game.isDraw()) return { type: "draw" };
        if (game.isCheck()) return { type: "check" };
        return { type: "playing" };
    }, [game, version]);

    const isOver =
        status.type === "checkmate" ||
        status.type === "stalemate" ||
        status.type === "draw";

    const handleSquareTap = useCallback(
        (square) => {
            if (!bothConnected || !myColor || isOver || animatingMove) return;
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
                setPendingPromotion({ from: selected, to: square });
                return;
            }

            connRef.current.send({
                type: "move",
                from: selected,
                to: square,
                promotion: null,
            });
            setSelected(null);
            setLegalTargets([]);
        },
        [
            game,
            selected,
            legalTargets,
            bothConnected,
            myColor,
            isOver,
            animatingMove,
        ],
    );

    const handlePromotionSelect = useCallback(
        (promotion) => {
            connRef.current.send({
                type: "move",
                from: pendingPromotion.from,
                to: pendingPromotion.to,
                promotion,
            });
            setPendingPromotion(null);
            setSelected(null);
            setLegalTargets([]);
        },
        [pendingPromotion],
    );

    const requestUndo = () => {
        setUndoRequestSent(true);
        connRef.current.send({ type: "undo_request" });
    };

    const respondUndo = (accept) => {
        setUndoRequestIncoming(false);
        connRef.current.send({ type: "undo_response", accept });
    };

    const requestRematch = () => {
        setRematchRequestSent(true);
        connRef.current.send({ type: "rematch_request" });
    };

    const respondRematch = (accept) => {
        setRematchRequestIncoming(false);
        connRef.current.send({ type: "rematch_response", accept });
    };

    const sendReaction = (emoji) => {
        connRef.current.send({ type: "reaction", emoji });
        showReaction(emoji);
    };

    const myLastMoveExists =
        moveHistorySAN.length > 0 && game.turn() === myColor;
    const renderRows = flipped ? [...board].reverse() : board;

    return (
        <main className="min-h-dvh flex items-center justify-center px-4 py-6">
            <BackButton href="/play/online" />

            <div className="w-full grid gap-8 items-start justify-center grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,640px)_minmax(0,1fr)]">
                <div className="hidden md:block" />

                <div className="flex flex-col items-center gap-4 w-full">
                    <div className="flex items-center gap-3">
                        <div
                            className="text-sm"
                            style={{
                                color: "var(--brass)",
                                fontFamily: "var(--font-mono)",
                            }}
                        >
                            ROOM: {roomId}
                        </div>
                        {role === "host" && !bothConnected && (
                            <CopyRoomLink roomId={roomId} />
                        )}
                    </div>

                    {connectionState === "connecting" && (
                        <div className="text-sm">Connecting...</div>
                    )}
                    {connectionState === "reconnecting" && (
                        <div
                            className="text-sm"
                            style={{ color: "var(--ember)" }}
                        >
                            Connection lost — reconnecting...
                        </div>
                    )}
                    {connectionState === "error" && (
                        <div
                            className="text-sm"
                            style={{ color: "var(--ember)" }}
                        >
                            Connection failed
                        </div>
                    )}
                    {connectionState === "connected" && !bothConnected && (
                        <div
                            className="text-sm"
                            style={{ color: "var(--ivory-dim)" }}
                        >
                            Waiting for opponent to join...
                        </div>
                    )}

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
                            style={{
                                border: `3px solid ${theme.board.border}`,
                            }}
                        >
                            {renderRows.map((row, displayRankIdx) => {
                                const actualRankIdx = flipped
                                    ? 7 - displayRankIdx
                                    : displayRankIdx;
                                const renderCols = flipped
                                    ? [...row].reverse()
                                    : row;

                                return renderCols.map(
                                    (piece, displayFileIdx) => {
                                        const actualFileIdx = flipped
                                            ? 7 - displayFileIdx
                                            : displayFileIdx;
                                        const sq = squareName(
                                            actualFileIdx,
                                            actualRankIdx,
                                        );
                                        const isDark =
                                            (actualFileIdx + actualRankIdx) %
                                                2 ===
                                            1;
                                        const hidePiece =
                                            animatingMove &&
                                            sq === animatingMove.to;

                                        return (
                                            <Square
                                                key={sq}
                                                square={sq}
                                                piece={piece}
                                                isDark={isDark}
                                                isSelected={sq === selected}
                                                isLegalTarget={legalTargets.includes(
                                                    sq,
                                                )}
                                                isLastMove={
                                                    lastMove &&
                                                    (sq === lastMove.from ||
                                                        sq === lastMove.to)
                                                }
                                                isCheck={sq === checkSquare}
                                                hidePiece={hidePiece}
                                                theme={theme}
                                                onTap={handleSquareTap}
                                            />
                                        );
                                    },
                                );
                            })}

                            {animatingMove && (
                                <AnimatedPiece
                                    from={animatingMove.from}
                                    to={animatingMove.to}
                                    type={animatingMove.type}
                                    color={animatingMove.color}
                                    pieceSet={theme.pieceSet}
                                    flipped={flipped}
                                    onDone={() => setAnimatingMove(null)}
                                />
                            )}

                            {pendingPromotion && (
                                <PromotionModal
                                    color={myColor}
                                    pieceSet={theme.pieceSet}
                                    onSelect={handlePromotionSelect}
                                />
                            )}

                            {isOver && (
                                <GameEndPanel
                                    status={status}
                                    onRematch={requestRematch}
                                    rematchLabel={
                                        rematchRequestSent
                                            ? "Waiting..."
                                            : "Request Rematch"
                                    }
                                    disabled={rematchRequestSent}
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
                        {status.type === "check" && "Check! "}
                        {myColor &&
                            `You are ${myColor === "w" ? "White" : "Black"} — Turn: ${game.turn() === "w" ? "White" : "Black"}`}
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <button
                            type="button"
                            onClick={requestUndo}
                            disabled={
                                !myLastMoveExists || undoRequestSent || isOver
                            }
                            className="min-h-[44px] px-4 rounded-md text-sm font-medium disabled:opacity-40 flex items-center gap-2"
                            style={{
                                border: "1px solid var(--panel-border)",
                                color: "var(--ivory)",
                            }}
                        >
                            <Undo2 size={16} />
                            {undoRequestSent
                                ? "Undo requested..."
                                : "Request Undo"}
                        </button>

                        {bothConnected && (
                            <QuickReactions onSend={sendReaction} />
                        )}
                    </div>
                </div>

                <div
                    className="w-full flex justify-center md:justify-start"
                    style={{ maxWidth: "280px" }}
                >
                    <MoveHistory movePairs={movePairs} />
                </div>
            </div>

            <ReactionToast emoji={activeReaction} />

            {undoRequestIncoming && (
                <div
                    className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-md p-4 flex items-center gap-4"
                    style={{
                        backgroundColor: "var(--panel)",
                        border: "1px solid var(--brass)",
                    }}
                >
                    <span className="text-sm">
                        Opponent wants to undo their last move
                    </span>
                    <button
                        type="button"
                        onClick={() => respondUndo(true)}
                        className="px-3 py-2 rounded-md text-sm"
                        style={{
                            backgroundColor: "var(--brass)",
                            color: "var(--charcoal)",
                        }}
                    >
                        Accept
                    </button>
                    <button
                        type="button"
                        onClick={() => respondUndo(false)}
                        className="px-3 py-2 rounded-md text-sm"
                        style={{ border: "1px solid var(--panel-border)" }}
                    >
                        Decline
                    </button>
                </div>
            )}

            {rematchRequestIncoming && (
                <div
                    className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-md p-4 flex items-center gap-4"
                    style={{
                        backgroundColor: "var(--panel)",
                        border: "1px solid var(--brass)",
                    }}
                >
                    <span className="text-sm">Opponent wants a rematch</span>
                    <button
                        type="button"
                        onClick={() => respondRematch(true)}
                        className="px-3 py-2 rounded-md text-sm"
                        style={{
                            backgroundColor: "var(--brass)",
                            color: "var(--charcoal)",
                        }}
                    >
                        Accept
                    </button>
                    <button
                        type="button"
                        onClick={() => respondRematch(false)}
                        className="px-3 py-2 rounded-md text-sm"
                        style={{ border: "1px solid var(--panel-border)" }}
                    >
                        Decline
                    </button>
                </div>
            )}
        </main>
    );
}
