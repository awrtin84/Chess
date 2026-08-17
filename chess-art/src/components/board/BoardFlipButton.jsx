"use client";

import { FlipVertical2 } from "lucide-react";

export default function BoardFlipButton({ onFlip }) {
    return (
        <button
            type="button"
            onClick={onFlip}
            aria-label="Flip board"
            title="Flip board"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md"
            style={{
                border: "1px solid var(--panel-border)",
                color: "var(--ivory)",
            }}
        >
            <FlipVertical2 size={18} />
        </button>
    );
}
