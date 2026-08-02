"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateRoomCode } from "@/lib/room-code";

export default function OnlineLobbyPage() {
    const router = useRouter();
    const [joinCode, setJoinCode] = useState("");

    const handleCreate = () => {
        const code = generateRoomCode();
        router.push(`/play/online/${code}?role=host`);
    };

    const handleJoin = () => {
        if (joinCode.trim().length < 4) return;
        router.push(`/play/online/${joinCode.trim().toUpperCase()}?role=guest`);
    };

    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-6 gap-6">
            <h1 className="text-xl font-bold">Play Online</h1>

            <button
                type="button"
                onClick={handleCreate}
                className="min-h-[48px] w-full max-w-xs rounded-md bg-primary text-primary-foreground font-medium"
            >
                Create Room
            </button>

            <div className="flex flex-col gap-2 w-full max-w-xs">
                <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Enter room code"
                    maxLength={6}
                    className="min-h-[48px] px-3 rounded-md border border-input bg-background text-center tracking-widest uppercase"
                />
                <button
                    type="button"
                    onClick={handleJoin}
                    className="min-h-[48px] rounded-md bg-secondary text-secondary-foreground font-medium"
                >
                    Join Room
                </button>
            </div>
        </main>
    );
}
