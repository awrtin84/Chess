"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyRoomLink({ roomId }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const url = `${window.location.origin}/play/online/${roomId}?role=guest`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            // clipboard API unavailable, ignore
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 rounded-md text-sm font-medium flex items-center gap-2"
            style={{
                border: "1px solid var(--panel-border)",
                color: "var(--ivory)",
            }}
        >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Link copied" : "Copy invite link"}
        </button>
    );
}
