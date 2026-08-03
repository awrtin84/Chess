import Link from "next/link";
import HeroBoard from "@/components/HeroBoard";

export default function HomePage() {
    return (
        <main className="min-h-dvh flex flex-col items-center justify-center px-6 py-10 gap-10">
            <div className="flex flex-col md:flex-row items-center gap-10 max-w-3xl w-full">
                <div className="flex-1 text-center md:text-left">
                    <p
                        className="text-xs tracking-[0.2em] uppercase mb-3"
                        style={{ color: "var(--brass)" }}
                    >
                        Est. 1475 — Ruy Lopez opening
                    </p>
                    <h1
                        className="text-4xl md:text-5xl leading-tight mb-4"
                        style={{
                            fontFamily: "var(--font-display)",
                            color: "var(--ivory)",
                        }}
                    >
                        Chess, played your way.
                    </h1>
                    <p
                        className="text-sm md:text-base mb-8"
                        style={{ color: "var(--ivory-dim)" }}
                    >
                        Face a friend on the same board, test yourself against
                        Stockfish, or play live online.
                    </p>

                    <div className="flex flex-col gap-3 max-w-xs mx-auto md:mx-0">
                        <ModeLink href="/play/local" label="Local Game" />
                        <ModeLink href="/play/ai" label="Play vs AI" />
                        <ModeLink href="/play/online" label="Play Online" />
                    </div>
                </div>

                <div className="flex-shrink-0">
                    <HeroBoard />
                </div>
            </div>
        </main>
    );
}

function ModeLink({ href, label }) {
    return (
        <Link
            href={href}
            className="min-h-[48px] flex items-center justify-center rounded-md font-medium transition-colors"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "var(--panel)",
                color: "var(--ivory)",
            }}
        >
            {label}
        </Link>
    );
}
