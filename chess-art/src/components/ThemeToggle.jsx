"use client";

import { THEMES } from "@/lib/themes";

export default function ThemeToggle({ themeId, onChange }) {
    return (
        <div className="flex gap-2 justify-center mb-4">
            {Object.values(THEMES).map((t) => (
                <button
                    key={t.id}
                    type="button"
                    onClick={() => onChange(t.id)}
                    className={`min-h-[44px] px-4 rounded-md text-sm font-medium transition-colors ${
                        themeId === t.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                    }`}
                >
                    {t.name}
                </button>
            ))}
        </div>
    );
}
