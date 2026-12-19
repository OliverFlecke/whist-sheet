import { DurableObject } from "cloudflare:workers";
import { type GameEvent, project } from "../events.js";
import { type Game, parseNames, parseRound } from "../score.js";

const json = (body: unknown, status = 200) => Response.json(body, { status });

// One Durable Object per game. Its state is an append-only event log in SQLite, and the game is
// projected from the log on every read. Clients hold a WebSocket and get the game on connect and
// after every change. A null game means it does not exist.
export class GameSheet extends DurableObject {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		ctx.storage.sql.exec(
			"CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY AUTOINCREMENT, event TEXT NOT NULL)",
		);
	}

	async fetch(request: Request): Promise<Response> {
		if (request.headers.get("Upgrade") === "websocket") {
			const [client, server] = Object.values(new WebSocketPair());
			this.ctx.acceptWebSocket(server);
			server.send(JSON.stringify(this.game())); // JSON null when the game does not exist
			return new Response(null, { status: 101, webSocket: client });
		}

		// Read the body first. The SQL calls below are synchronous, so nothing can interleave with them.
		const body = await request.json().catch(() => null);

		if (request.method === "PUT") {
			if (this.game()) return json({ error: "exists" }, 409);
			const names = parseNames(body);
			if (!names) return json({ error: "invalid_names" }, 400);
			this.append({ type: "gameCreated", names });
			return json(this.game(), 201);
		}
		if (request.method === "POST") {
			if (!this.game()) return json({ error: "not_found" }, 404);
			const round = parseRound(body);
			if (!round) return json({ error: "invalid_round" }, 400);
			this.append({ type: "roundEntered", round });
			const updated = this.game();
			if (!updated) return json({ error: "not_found" }, 404);
			this.broadcast(updated);
			return json(updated);
		}
		return json({ error: "method_not_allowed" }, 405);
	}

	private game(): Game | null {
		return project(this.events());
	}

	private events(): GameEvent[] {
		return this.ctx.storage.sql
			.exec<{ event: string }>("SELECT event FROM events ORDER BY seq")
			.toArray()
			.map((row) => JSON.parse(row.event) as GameEvent);
	}

	private append(event: GameEvent): void {
		this.ctx.storage.sql.exec(
			"INSERT INTO events (event) VALUES (?)",
			JSON.stringify(event),
		);
	}

	private broadcast(game: Game): void {
		const message = JSON.stringify(game);
		for (const ws of this.ctx.getWebSockets()) ws.send(message);
	}
}
