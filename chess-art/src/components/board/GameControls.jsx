"use client";

import { Undo2 } from "lucide-react";

export default function GameControls({ onUndo, undoDisabled }) {
    return (
        <button
            type="button"
            onClick={onUndo}
            disabled={undoDisabled}
            aria-label="Undo last move"
            title="Undo last move"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md disabled:opacity-40"
            style={{
                border: "1px solid var(--panel-border)",
                color: "var(--ivory)",
            }}
        >
            <Undo2 size={18} />
        </button>
    );
}
