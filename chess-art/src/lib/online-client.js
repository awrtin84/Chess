export function connectToRoom(roomId, role, handlers) {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${protocol}//${window.location.host}/api/room/${roomId}?role=${role}`;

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
