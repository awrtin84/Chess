"use client";

import { THEMES } from "@/lib/themes";

export default function ThemeSelect({ themeId, onChange }) {
    return (
        <select
            value={themeId}
            onChange={(e) => onChange(e.target.value)}
            className="min-h-[44px] px-3 rounded-md text-sm font-medium appearance-none cursor-pointer"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "var(--panel)",
                color: "var(--ivory)",
            }}
        >
            {Object.values(THEMES).map((t) => (
                <option
                    key={t.id}
                    value={t.id}
                    style={{ backgroundColor: "var(--panel)" }}
                >
                    {t.name}
                </option>
            ))}
        </select>
    );
}
