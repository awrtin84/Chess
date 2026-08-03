const ROOM_WORKER_HOST = "chess-room-worker.rartin331.workers.dev";

export function createReconnectingConnection(roomId, role, handlers) {
    let ws = null;
    let attempt = 0;
    let manuallyClosed = false;
    let reconnectTimer = null;

    function connect() {
        ws = new WebSocket(
            `wss://${ROOM_WORKER_HOST}/room/${roomId}?role=${role}`,
        );

        ws.addEventListener("open", () => {
            attempt = 0;
            handlers.onOpen?.();
        });

        ws.addEventListener("close", () => {
            handlers.onClose?.();
            if (manuallyClosed) return;
            const delay = Math.min(1000 * 2 ** attempt, 8000);
            attempt += 1;
            handlers.onReconnecting?.(attempt);
            reconnectTimer = setTimeout(connect, delay);
        });

        ws.addEventListener("error", (e) => handlers.onError?.(e));

        ws.addEventListener("message", (event) => {
            let data;
            try {
                data = JSON.parse(event.data);
            } catch (e) {
                return;
            }
            handlers.onMessage?.(data);
        });
    }

    connect();

    return {
        send(payload) {
            if (ws && ws.readyState === WebSocket.OPEN)
                ws.send(JSON.stringify(payload));
        },
        close() {
            manuallyClosed = true;
            if (reconnectTimer) clearTimeout(reconnectTimer);
            ws?.close();
        },
    };
}
