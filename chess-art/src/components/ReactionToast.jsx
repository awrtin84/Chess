"use client";

export default function ReactionToast({ emoji }) {
    if (!emoji) return null;

    return (
        <div
            key={emoji.id}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 text-4xl animate-bounce"
            style={{ animationDuration: "1s", animationIterationCount: "2" }}
        >
            {emoji.value}
        </div>
    );
}
