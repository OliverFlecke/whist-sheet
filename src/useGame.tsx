"use client";

import { useEffect, useState } from "react";
import type { Game } from "./score.js";

// Keeps one game in sync over a WebSocket. Undefined while loading; null when the game does not exist.
export function useGame(id: string) {
	const [game, setGame] = useState<Game | null | undefined>(undefined);

	useEffect(() => {
		let ws: WebSocket | undefined;
		let retry: ReturnType<typeof setTimeout> | undefined;
		let delay = 500;
		let closed = false;
		const connect = () => {
			const scheme = location.protocol === "https:" ? "wss" : "ws";
			ws = new WebSocket(`${scheme}://${location.host}/api/games/${id}/ws`);
			ws.onopen = () => {
				delay = 500;
			};
			ws.onmessage = (e) => setGame(JSON.parse(e.data) as Game | null);
			ws.onclose = () => {
				if (closed) return;
				retry = setTimeout(connect, delay);
				delay = Math.min(delay * 2, 10_000);
			};
		};
		connect();
		return () => {
			closed = true;
			clearTimeout(retry);
			ws?.close();
		};
	}, [id]);

	return [game, setGame] as const;
}

export function NotFound() {
	return (
		<main className="sheet">
			<h1>Game not found</h1>
			<a href="/new">Start a new game</a>
		</main>
	);
}
