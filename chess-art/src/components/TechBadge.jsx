"use client";

import { useState } from "react";
import { X, Info } from "lucide-react";

const TECHNOLOGIES = [
    { name: "Next.js", role: "App framework" },
    { name: "chess.js", role: "Game rules engine" },
    { name: "Stockfish (WASM)", role: "AI opponent" },
    { name: "Cloudflare Durable Objects", role: "Real-time multiplayer state" },
    { name: "WebSocket", role: "Live game sync" },
    { name: "Tailwind CSS", role: "Styling" },
];

export default function TechBadge() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="About this project"
                title="About this project"
                className="fixed bottom-4 right-4 z-30 min-h-11 min-w-11 flex items-center justify-center rounded-full"
                style={{
                    border: "1px solid var(--panel-border)",
                    backgroundColor: "var(--panel)",
                    color: "var(--brass)",
                }}
            >
                <Info size={18} />
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-40 flex items-center justify-center px-4"
                    style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="rounded-md p-6 max-w-sm w-full"
                        style={{
                            backgroundColor: "var(--panel)",
                            border: "1px solid var(--brass)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2
                                style={{
                                    fontFamily: "var(--font-display)",
                                    color: "var(--ivory)",
                                }}
                                className="text-lg"
                            >
                                Built with
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close"
                                style={{ color: "var(--ivory-dim)" }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <ul className="flex flex-col gap-3">
                            {TECHNOLOGIES.map((tech) => (
                                <li key={tech.name} className="flex flex-col">
                                    <span
                                        className="text-sm font-medium"
                                        style={{ color: "var(--ivory)" }}
                                    >
                                        {tech.name}
                                    </span>
                                    <span
                                        className="text-xs"
                                        style={{ color: "var(--ivory-dim)" }}
                                    >
                                        {tech.role}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </>
    );
}
