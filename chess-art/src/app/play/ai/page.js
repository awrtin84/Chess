"use client";

import { useState } from "react";
import ChessBoard from "@/components/board/ChessBoard";
import BackButton from "@/components/BackButton";
import DifficultySelect from "@/components/DifficultySelect";
import { getDifficulty } from "@/lib/ai-difficulty";

export default function AiPlayPage() {
    const [difficultyId, setDifficultyId] = useState("medium");
    const difficulty = getDifficulty(difficultyId);

    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-6 gap-4">
            <BackButton href="/" />

            <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: "var(--ivory-dim)" }}>
                    Difficulty:
                </span>
                <DifficultySelect
                    difficultyId={difficultyId}
                    onChange={setDifficultyId}
                />
            </div>

            <ChessBoard
                key={difficultyId}
                mode="ai"
                playerColor="w"
                aiDepth={difficulty.depth}
                aiSkillLevel={difficulty.skillLevel}
            />
        </main>
    );
}
