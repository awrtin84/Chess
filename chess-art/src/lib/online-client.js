const ROOM_WORKER_HOST = "https://chess-room-worker.rartin331.workers.dev/";

export function connectToRoom(roomId, role, handlers) {
    const url = `wss://${ROOM_WORKER_HOST}/room/${roomId}?role=${role}`;

    const ws = new WebSocket(url);

    ws.addEventListener("open", () => handlers.onOpen?.());
    ws.addEventListener("close", () => handlers.onClose?.());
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

    return ws;
}

export function sendMove(ws, from, to, promotion) {
    if (ws.readyState !== WebSocket.OPEN) return;
    ws.send(
        JSON.stringify({
            type: "move",
            from,
            to,
            promotion: promotion || null,
        }),
    );
}
