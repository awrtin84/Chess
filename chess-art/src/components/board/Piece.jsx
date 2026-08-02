"use client";

import Image from "next/image";

const PIECE_NAMES = {
    p: "pawn",
    n: "knight",
    b: "bishop",
    r: "rook",
    q: "queen",
    k: "king",
};

export default function Piece({ type, color, pieceSet }) {
    const name = PIECE_NAMES[type];
    const colorPrefix = color === "w" ? "white" : "black";
    const src = `/pieces/${pieceSet}/${colorPrefix}-${name}.svg`;

    return (
        <div className="relative w-[80%] h-[80%] pointer-events-none">
            <Image
                src={src}
                alt={`${colorPrefix} ${name}`}
                fill
                sizes="(max-width: 640px) 12vw, 80px"
                draggable={false}
                priority={false}
            />
        </div>
    );
}
