import { DurableObject } from "cloudflare:workers";
import type { GameSummary } from "../score.js";

type Row = {
	id: string;
	names: string;
	created_at: string;
	updated_at: string;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });

// One instance for all games. A game's own Durable Object cannot be listed, so this keeps one row per game.
// Only the Worker's routes call it, and they validate the input before they get here.
export class GameRegistry extends DurableObject {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		ctx.storage.sql.exec(
			"CREATE TABLE IF NOT EXISTS games (id TEXT PRIMARY KEY, names TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
		);
	}

	async fetch(request: Request): Promise<Response> {
		const { pathname } = new URL(request.url);
		const sql = this.ctx.storage.sql;

		if (request.method === "GET") {
			const rows = sql
				.exec<Row>(
					"SELECT id, names, created_at, updated_at FROM games ORDER BY updated_at DESC",
				)
				.toArray();
			return json(rows.map(toSummary));
		}
		if (request.method !== "POST")
			return json({ error: "method_not_allowed" }, 405);

		const body = (await request.json().catch(() => null)) as {
			id: string;
			names?: string[];
			at: string;
		} | null;
		if (!body) return json({ error: "invalid_body" }, 400);

		if (pathname === "/games") {
			sql.exec(
				"INSERT INTO games (id, names, created_at, updated_at) VALUES (?, ?, ?, ?)",
				body.id,
				JSON.stringify(body.names),
				body.at,
				body.at,
			);
			return json({ ok: true }, 201);
		}
		if (pathname === "/touch") {
			sql.exec(
				"UPDATE games SET updated_at = ? WHERE id = ?",
				body.at,
				body.id,
			);
			return json({ ok: true });
		}
		return json({ error: "not_found" }, 404);
	}
}

function toSummary(row: Row): GameSummary {
	return {
		id: row.id,
		names: JSON.parse(row.names),
		createdAt: row.created_at,
		updatedAt: row.updated_at,
	};
}
