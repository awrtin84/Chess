"use client";

export default function MoveHistory({ movePairs }) {
    return (
        <div
            className="w-full rounded-md overflow-hidden"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "var(--panel)",
            }}
        >
            <div
                className="px-3 py-2 text-xs uppercase tracking-wider"
                style={{
                    borderBottom: "1px solid var(--panel-border)",
                    color: "var(--brass)",
                }}
            >
                Moves{" "}
                {movePairs.length > 0 &&
                    `(${movePairs.length * 2 - (movePairs[movePairs.length - 1].black ? 0 : 1)})`}
            </div>

            <div
                className="p-3 overflow-y-auto"
                style={{ maxHeight: "260px", fontFamily: "var(--font-mono)" }}
            >
                {movePairs.length === 0 && (
                    <p
                        className="text-xs text-center py-4"
                        style={{ color: "var(--ivory-dim)" }}
                    >
                        No moves yet
                    </p>
                )}
                {movePairs.map((pair) => (
                    <div key={pair.number} className="flex gap-3 text-sm py-1">
                        <span style={{ color: "var(--brass)", width: "22px" }}>
                            {pair.number}.
                        </span>
                        <span style={{ color: "var(--ivory)", width: "56px" }}>
                            {pair.white}
                        </span>
                        <span style={{ color: "var(--ivory)" }}>
                            {pair.black || ""}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
