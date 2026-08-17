"use client";

import { AI_DIFFICULTIES } from "@/lib/ai-difficulty";

export default function DifficultySelect({ difficultyId, onChange }) {
    return (
        <select
            value={difficultyId}
            onChange={(e) => onChange(e.target.value)}
            className="min-h-[44px] px-3 rounded-md text-sm font-medium appearance-none cursor-pointer"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "var(--panel)",
                color: "var(--ivory)",
            }}
        >
            {Object.values(AI_DIFFICULTIES).map((d) => (
                <option
                    key={d.id}
                    value={d.id}
                    style={{ backgroundColor: "var(--panel)" }}
                >
                    {d.label}
                </option>
            ))}
        </select>
    );
}
