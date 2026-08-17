"use client";

import { PIECE_VALUES } from "@/lib/chess-utils";

const PIECE_NAMES = {
    p: "pawn",
    n: "knight",
    b: "bishop",
    r: "rook",
    q: "queen",
};

export default function CapturedTray({
    pieces,
    color,
    pieceSet,
    materialDiff,
}) {
    return (
        <div className="flex items-center gap-1 min-h-6">
            {pieces.map((type, i) => (
                <img
                    key={`${type}-${i}`}
                    src={`/pieces/${pieceSet}/${color === "w" ? "black" : "white"}-${PIECE_NAMES[type]}.svg`}
                    alt={PIECE_NAMES[type]}
                    className="w-4 h-4 opacity-80"
                />
            ))}
            {materialDiff > 0 && (
                <span
                    className="text-xs ml-1"
                    style={{ color: "var(--brass)" }}
                >
                    +{materialDiff}
                </span>
            )}
        </div>
    );
}
