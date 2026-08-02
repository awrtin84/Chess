export class StockfishEngine {
    constructor() {
        this.worker = null;
        this.ready = false;
        this.resolveMove = null;
    }

    init() {
        return new Promise((resolve) => {
            this.worker = new Worker("/stockfish/stockfish-18-lite-single.js");
            this.worker.onmessage = (e) => this.handleMessage(e.data, resolve);
            this.worker.postMessage("uci");
        });
    }

    handleMessage(data, onReady) {
        const line = typeof data === "string" ? data : "";

        if (line === "uciok") {
            this.worker.postMessage("isready");
            return;
        }

        if (line === "readyok" && !this.ready) {
            this.ready = true;
            onReady();
            return;
        }

        if (line.startsWith("bestmove")) {
            const move = line.split(" ")[1];
            if (this.resolveMove) {
                this.resolveMove(move);
                this.resolveMove = null;
            }
        }
    }

    setSkillLevel(level) {
        this.worker.postMessage(`setoption name Skill Level value ${level}`);
    }

    getBestMove(fen, depth = 12) {
        return new Promise((resolve) => {
            this.resolveMove = resolve;
            this.worker.postMessage(`position fen ${fen}`);
            this.worker.postMessage(`go depth ${depth}`);
        });
    }

    destroy() {
        this.worker?.terminate();
        this.worker = null;
        this.ready = false;
    }
}
