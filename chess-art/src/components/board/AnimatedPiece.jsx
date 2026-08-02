"use client";

import { useState, useEffect } from "react";
import { squareToIndices } from "@/lib/chess-utils";
import Piece from "./Piece";

export default function AnimatedPiece({
    from,
    to,
    type,
    color,
    pieceSet,
    onDone,
}) {
    const fromPos = squareToIndices(from);
    const toPos = squareToIndices(to);
    const [pos, setPos] = useState(fromPos);

    useEffect(() => {
        const raf = requestAnimationFrame(() => setPos(toPos));
        return () => cancelAnimationFrame(raf);
    }, [from, to]);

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
