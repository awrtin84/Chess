"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateRoomCode } from "@/lib/room-code";
import BackButton from "@/components/BackButton";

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
            <BackButton href="/" />

            <h1
                className="text-2xl"
                style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--ivory)",
                }}
            >
                Play Online
            </h1>

            <div className="flex flex-col gap-3 w-full max-w-xs">
                <button
                    type="button"
                    onClick={handleCreate}
                    className="min-h-[48px] rounded-md font-medium transition-colors"
                    style={{
                        backgroundColor: "var(--brass)",
                        color: "var(--charcoal)",
                    }}
                >
                    Create Room
                </button>

                <div className="flex items-center gap-3 my-1">
                    <div
                        className="h-px flex-1"
                        style={{ backgroundColor: "var(--panel-border)" }}
                    />
                    <span
                        className="text-xs"
                        style={{ color: "var(--ivory-dim)" }}
                    >
                        or
                    </span>
                    <div
                        className="h-px flex-1"
                        style={{ backgroundColor: "var(--panel-border)" }}
                    />
                </div>

                <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Enter room code"
                    maxLength={6}
                    className="min-h-[48px] px-3 rounded-md text-center tracking-widest uppercase outline-none"
                    style={{
                        border: "1px solid var(--panel-border)",
                        backgroundColor: "var(--panel)",
                        color: "var(--ivory)",
                        fontFamily: "var(--font-mono)",
                    }}
                />
                <button
                    type="button"
                    onClick={handleJoin}
                    className="min-h-[48px] rounded-md font-medium transition-colors"
                    style={{
                        border: "1px solid var(--panel-border)",
                        color: "var(--ivory)",
                    }}
                >
                    Join Room
                </button>
            </div>
        </main>
    );
}
