"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { StockfishEngine } from "@/lib/stockfish-engine";

export function useStockfish(skillLevel = 10) {
    const engineRef = useRef(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const engine = new StockfishEngine();
        engineRef.current = engine;
        setIsReady(false);

        engine.init().then(() => {
            engine.setSkillLevel(skillLevel);
            setIsReady(true);
        });

        return () => {
            engine.destroy();
        };
    }, [skillLevel]);

    const requestMove = useCallback(
        (fen, depth = 12) => {
            if (!engineRef.current || !isReady) return Promise.resolve(null);
            return engineRef.current.getBestMove(fen, depth);
        },
        [isReady],
    );

    return { isReady, requestMove };
}
