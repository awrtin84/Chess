"use client";

import { useState, useEffect } from "react";
import { squareToIndices } from "@/lib/chess-utils";
import Piece from "./Piece";

function toDisplayPosition(square, flipped) {
    const { fileIndex, rankIndexFromTop } = squareToIndices(square);
    if (!flipped) return { fileIndex, rankIndexFromTop };
    return { fileIndex: 7 - fileIndex, rankIndexFromTop: 7 - rankIndexFromTop };
}

export default function AnimatedPiece({
    from,
    to,
    type,
    color,
    pieceSet,
    flipped,
    onDone,
}) {
    const fromPos = toDisplayPosition(from, flipped);
    const toPos = toDisplayPosition(to, flipped);
    const [pos, setPos] = useState(fromPos);

    useEffect(() => {
        setPos(fromPos);
        const raf = requestAnimationFrame(() => setPos(toPos));
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [from, to, flipped]);

    return (
        <div
            className="absolute pointer-events-none"
            style={{
                width: "12.5%",
                height: "12.5%",
                left: `${pos.fileIndex * 12.5}%`,
                top: `${pos.rankIndexFromTop * 12.5}%`,
                transition: "left 180ms ease-out, top 180ms ease-out",
            }}
            onTransitionEnd={onDone}
        >
            <div className="w-full h-full flex items-center justify-center">
                <Piece type={type} color={color} pieceSet={pieceSet} />
            </div>
        </div>
    );
}
