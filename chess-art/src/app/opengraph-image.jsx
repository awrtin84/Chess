import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Chess — played your way";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
    return new ImageResponse(
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "80px",
                backgroundColor: "#15130F",
                backgroundImage:
                    "radial-gradient(circle at 75% 50%, rgba(184,147,90,0.18), transparent 60%)",
            }}
        >
            <div
                style={{
                    fontSize: 22,
                    letterSpacing: 4,
                    textTransform: "uppercase",
                    color: "#B8935A",
                    marginBottom: 24,
                    display: "flex",
                }}
            >
                Est. 1475 — Ruy Lopez Opening
            </div>

            <div
                style={{
                    fontSize: 96,
                    fontWeight: 600,
                    color: "#E8E1D3",
                    lineHeight: 1.05,
                    marginBottom: 32,
                    display: "flex",
                }}
            >
                Chess, played your way.
            </div>

            <div style={{ display: "flex", gap: 16 }}>
                {["Local", "AI Opponent", "Real-time Multiplayer"].map(
                    (label) => (
                        <div
                            key={label}
                            style={{
                                display: "flex",
                                fontSize: 26,
                                color: "#E8E1D3",
                                border: "1px solid #33291D",
                                borderRadius: 8,
                                padding: "12px 24px",
                                backgroundColor: "#1F1B16",
                            }}
                        >
                            {label}
                        </div>
                    ),
                )}
            </div>
        </div>,
        { ...size },
    );
}
