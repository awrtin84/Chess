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
        <Image
            src={src}
            alt={`${colorPrefix} ${name}`}
            width={80}
            height={80}
            draggable={false}
            priority={false}
            className="pointer-events-none"
            style={{ width: "80%", height: "80%", objectFit: "contain" }}
        />
    );
}
