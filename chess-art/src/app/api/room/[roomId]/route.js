import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function GET(request, { params }) {
    const { roomId } = await params;
    const { env } = getCloudflareContext();
    const url = new URL(request.url);
    const targetUrl = `https://internal/room/${roomId}${url.search}`;

    return env.ROOM_WORKER.fetch(targetUrl, request);
}
