export const THEMES = {
    classic: {
        id: "classic",
        name: "Classic",
        board: {
            light: "#EBE0CE",
            dark: "#8B5E3C",
            border: "#5C3D24",
        },
        highlight: {
            selected: "rgba(246, 200, 90, 0.55)",
            lastMove: "rgba(246, 200, 90, 0.35)",
            legalMove: "rgba(60, 40, 20, 0.25)",
            check: "rgba(220, 60, 60, 0.55)",
        },
        pieceSet: "classic",
        font: "font-serif",
    },
    modern: {
        id: "modern",
        name: "Modern",
        board: {
            light: "#2A2E3A",
            dark: "#171A22",
            border: "#0D0F14",
        },
        highlight: {
            selected: "rgba(94, 234, 212, 0.35)",
            lastMove: "rgba(94, 234, 212, 0.20)",
            legalMove: "rgba(94, 234, 212, 0.45)",
            check: "rgba(248, 113, 113, 0.55)",
        },
        pieceSet: "modern",
        font: "font-sans",
    },
};

export function getTheme(id) {
    return THEMES[id] || THEMES.classic;
}
