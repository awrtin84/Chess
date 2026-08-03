"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ href }) {
    const router = useRouter();

    const handleClick = () => {
        if (href) {
            router.push(href);
        } else {
            router.back();
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label="Go back"
            className="fixed top-4 left-4 z-30 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md"
            style={{
                border: "1px solid var(--panel-border)",
                backgroundColor: "var(--panel)",
                color: "var(--ivory)",
            }}
        >
            <ArrowLeft size={18} />
        </button>
    );
}
