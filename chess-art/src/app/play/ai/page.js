"use client";

import { useState } from "react";
import ChessBoard from "@/components/board/ChessBoard";
import ThemeToggle from "@/components/ThemeToggle";

export default function AiPlayPage() {
    const [themeId, setThemeId] = useState("classic");

    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-6">
            <ThemeToggle themeId={themeId} onChange={setThemeId} />
            <ChessBoard
                themeId={themeId}
                mode="ai"
                playerColor="w"
                aiDepth={12}
            />
        </main>
    );
}
