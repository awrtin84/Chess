"use client";

import Piece from "./Piece";

export default function Square({
    square,
    piece,
    isDark,
    isSelected,
    isLegalTarget,
    isLastMove,
    isCheck,
    hidePiece,
    theme,
    onTap,
}) {
    const bg = isDark ? theme.board.dark : theme.board.light;

    const handlePointerUp = (e) => {
        e.preventDefault();
        onTap(square);
    };

    return (
        <button
            type="button"
            onPointerUp={handlePointerUp}
            className="relative flex items-center justify-center w-full h-full min-w-0 min-h-0"
            style={{ backgroundColor: bg }}
            aria-label={`Square ${square}`}
        >
            {isLastMove && (
                <div
                    className="absolute inset-0"
                    style={{ backgroundColor: theme.highlight.lastMove }}
                />
            )}
            {isSelected && (
                <div
                    className="absolute inset-0"
                    style={{ backgroundColor: theme.highlight.selected }}
                />
            )}
            {isCheck && (
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(220,60,60,0.85) 0%, rgba(220,60,60,0.35) 70%, transparent 100%)",
                    }}
                />
            )}

            {piece && !hidePiece && (
                <Piece
                    type={piece.type}
                    color={piece.color}
                    pieceSet={theme.pieceSet}
                />
            )}

            {isLegalTarget && !piece && (
                <div
                    className="absolute rounded-full"
                    style={{
                        width: "28%",
                        height: "28%",
                        backgroundColor: theme.highlight.legalMove,
                    }}
                />
            )}
            {isLegalTarget && piece && (
                <div
                    className="absolute inset-[6%] rounded-full border-4 pointer-events-none"
                    style={{ borderColor: theme.highlight.legalMove }}
                />
            )}
        </button>
    );
}
