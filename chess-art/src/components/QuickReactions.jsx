"use client";

const REACTIONS = ["👍", "😮", "♟️", "😅", "🔥"];

export default function QuickReactions({ onSend }) {
    return (
        <div className="flex items-center gap-1">
            {REACTIONS.map((emoji) => (
                <button
                    key={emoji}
                    type="button"
                    onClick={() => onSend(emoji)}
                    className="min-h-9 min-w-9 flex items-center justify-center rounded-md text-lg hover:opacity-70 transition-opacity"
                    style={{ border: "1px solid var(--panel-border)" }}
                >
                    {emoji}
                </button>
            ))}
        </div>
    );
}
