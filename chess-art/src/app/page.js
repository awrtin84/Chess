"use client";

import Link from "next/link";

export default function HomePage() {
    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-4 py-6 gap-4">
            <h1 className="text-2xl font-bold mb-2">Chess</h1>

            <div className="flex flex-col gap-3 w-full max-w-xs">
                <Link
                    href="/play/local"
                    className="min-h-[48px] flex items-center justify-center rounded-md bg-primary text-primary-foreground font-medium"
                >
                    Local Game
                </Link>
                <Link
                    href="/play/ai"
                    className="min-h-[48px] flex items-center justify-center rounded-md bg-primary text-primary-foreground font-medium"
                >
                    Play vs AI
                </Link>
                <Link
                    href="/play/online"
                    className="min-h-[48px] flex items-center justify-center rounded-md bg-primary text-primary-foreground font-medium"
                >
                    Play Online
                </Link>
            </div>
        </main>
    );
}
