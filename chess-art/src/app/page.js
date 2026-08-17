import Link from "next/link";
import HeroBoard from "@/components/HeroBoard";
import TechBadge from "@/components/TechBadge";

export default function HomePage() {
    return (
        <main className="min-h-dvh relative flex items-center justify-center px-6 py-10 overflow-hidden">
            <div
                className="absolute inset-0 -z-20"
                style={{
                    backgroundImage: "url('/hero-bg.jpg')",
                    backgroundSize: "cover",
                    backgroundPosition: "center 45%",
                }}
            />

            <div
                className="absolute inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(100deg, rgba(21,19,15,0.92) 10%, rgba(21,19,15,0.55) 40%, rgba(21,19,15,0.25) 65%, rgba(21,19,15,0.15) 100%)",
                }}
            />

            <div
                className="absolute inset-0 -z-10"
                style={{
                    background:
                        "linear-gradient(180deg, rgba(21,19,15,0.5) 0%, rgba(21,19,15,0) 25%, rgba(21,19,15,0) 70%, rgba(21,19,15,0.85) 100%)",
                }}
            />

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

                <div
                    className="shrink-0"
                    style={{
                        filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.6))",
                    }}
                >
                    <HeroBoard />
                </div>
            </div>

            <TechBadge />
        </main>
    );
}

function ModeLink({ href, label }) {
    return (
        <Link
            href={href}
            className="min-h-12 flex items-center justify-center rounded-md font-medium transition-colors backdrop-blur-sm"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "rgba(31,27,22,0.85)",
                color: "var(--ivory)",
            }}
        >
            {label}
        </Link>
    );
}
