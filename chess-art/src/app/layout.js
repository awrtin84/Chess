import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
    subsets: ["latin"],
    variable: "--font-display",
    weight: ["500", "600", "700"],
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-body",
});

const plexMono = IBM_Plex_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
    weight: ["400", "500"],
});

export const metadata = {
    metadataBase: new URL("https://chess.rartin331.workers.dev"),
    title: "Chess",
    description:
        "Play chess locally, against Stockfish, or online in real time.",
    openGraph: {
        title: "Chess",
        description:
            "Play chess locally, against Stockfish, or online in real time.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Chess",
        description:
            "Play chess locally, against Stockfish, or online in real time.",
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body
                className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}
                style={{ fontFamily: "var(--font-body)" }}
            >
                {children}
            </body>
        </html>
    );
}
