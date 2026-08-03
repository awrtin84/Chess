"use client";

const PIECES = ["q", "r", "b", "n"];
const PIECE_NAMES = { q: "queen", r: "rook", b: "bishop", n: "knight" };

export default function PromotionModal({ color, pieceSet, onSelect }) {
    return (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
            <div
                className="rounded-lg p-3 flex gap-2 shadow-xl"
                style={{ backgroundColor: "var(--panel)" }}
            >
                {PIECES.map((type) => (
                    <button
                        key={type}
                        type="button"
                        onClick={() => onSelect(type)}
                        className="w-14 h-14 flex items-center justify-center rounded-md hover:bg-white/10 transition-colors"
                    >
                        <img
                            src={`/pieces/${pieceSet}/${color === "w" ? "white" : "black"}-${PIECE_NAMES[type]}.svg`}
                            alt={PIECE_NAMES[type]}
                            className="w-10 h-10"
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}
