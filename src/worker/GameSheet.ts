import { DurableObject } from "cloudflare:workers";
import { type Game, parseNames, parseRound } from "../score.js";

const json = (body: unknown, status = 200) => Response.json(body, { status });

// One Durable Object per game. The whole game is one value under "game". Clients hold a WebSocket
// and get the game on connect and after every change. A null game means it does not exist.
export class GameSheet extends DurableObject {
	async fetch(request: Request): Promise<Response> {
		if (request.headers.get("Upgrade") === "websocket") {
			const [client, server] = Object.values(new WebSocketPair());
			this.ctx.acceptWebSocket(server);
			const game = await this.ctx.storage.get<Game>("game");
			server.send(JSON.stringify(game ?? null)); // null tells the client the game does not exist
			return new Response(null, { status: 101, webSocket: client });
		}

		// Read the body before touching storage, so no other request can write in between.
		const body = await request.json().catch(() => null);
		const game = await this.ctx.storage.get<Game>("game");

		if (request.method === "PUT") {
			if (game) return json({ error: "exists" }, 409);
			const names = parseNames(body);
			if (!names) return json({ error: "invalid_names" }, 400);
			const created = { names, rounds: [] };
			await this.ctx.storage.put("game", created);
			return json(created, 201);
		}
		if (request.method === "POST") {
			if (!game) return json({ error: "not_found" }, 404);
			const round = parseRound(body);
			if (!round) return json({ error: "invalid_round" }, 400);
			const updated = { ...game, rounds: [...game.rounds, round] };
			await this.ctx.storage.put("game", updated);
			this.broadcast(updated);
			return json(updated);
		}
		return json({ error: "method_not_allowed" }, 405);
	}

	private broadcast(game: Game): void {
		const message = JSON.stringify(game);
		for (const ws of this.ctx.getWebSockets()) ws.send(message);
	}
}
