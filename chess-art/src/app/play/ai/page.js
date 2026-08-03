"use client";

import ChessBoard from "@/components/board/ChessBoard";
import BackButton from "@/components/BackButton";

export default function AiPlayPage() {
    return (
        <main className="min-h-dvh flex items-center justify-center px-4 py-6">
            <BackButton href="/" />
            <ChessBoard mode="ai" playerColor="w" aiDepth={12} />
        </main>
    );
}
