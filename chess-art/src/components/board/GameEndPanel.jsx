"use client";

export default function GameEndPanel({
    status,
    onRematch,
    rematchLabel = "Rematch",
    disabled = false,
}) {
    const message = {
        checkmate: `Checkmate — ${status.winner === "w" ? "White" : "Black"} wins`,
        stalemate: "Stalemate",
        draw: "Draw",
    }[status.type];

    return (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60">
            <div
                className="rounded-md p-6 flex flex-col items-center gap-4"
                style={{
                    backgroundColor: "var(--panel)",
                    border: "1px solid var(--brass)",
                }}
            >
                <p
                    style={{
                        fontFamily: "var(--font-display)",
                        color: "var(--ivory)",
                    }}
                    className="text-lg"
                >
                    {message}
                </p>
                <button
                    type="button"
                    onClick={onRematch}
                    disabled={disabled}
                    className="min-h-[44px] px-6 rounded-md font-medium disabled:opacity-50"
                    style={{
                        backgroundColor: "var(--brass)",
                        color: "var(--charcoal)",
                    }}
                >
                    {rematchLabel}
                </button>
            </div>
        </div>
    );
}
