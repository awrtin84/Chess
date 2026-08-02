"use client";

import Piece from "./Piece";

export default function Square({
    square,
    piece,
    isDark,
    isSelected,
    isLegalTarget,
    isLastMove,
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
