"use client";

import { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import Piece from "./board/Piece";

const OPENING = ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"];

function buildFrames() {
    const game = new Chess();
    const frames = [game.board()];
    for (const move of OPENING) {
        game.move(move);
        frames.push(game.board());
    }
    return frames;
}

export default function HeroBoard() {
    const framesRef = useRef(buildFrames());
    const [frameIndex, setFrameIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrameIndex((i) => (i + 1) % framesRef.current.length);
        }, 1600);
        return () => clearInterval(interval);
    }, []);

    const board = framesRef.current[frameIndex];

    return (
        <div
            className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-md overflow-hidden"
            style={{ border: "2px solid var(--brass)", maxWidth: "280px" }}
        >
            {board.map((row, rankIdx) =>
                row.map((piece, fileIdx) => {
                    const isDark = (fileIdx + rankIdx) % 2 === 1;
                    return (
                        <div
                            key={`${rankIdx}-${fileIdx}`}
                            className="relative flex items-center justify-center transition-opacity duration-500"
                            style={{
                                backgroundColor: isDark ? "#2A2115" : "#3C3120",
                            }}
                        >
                            {piece && (
                                <div className="w-[80%] h-[80%]">
                                    <Piece
                                        type={piece.type}
                                        color={piece.color}
                                        pieceSet="classic"
                                    />
                                </div>
                            )}
                        </div>
                    );
                }),
            )}
        </div>
    );
}
