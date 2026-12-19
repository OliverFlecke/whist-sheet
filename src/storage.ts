import type { Game } from "./score.js";

const KEY = "whist-sheet";

// shortcut: one game per browser, no sharing or sync. Move these three functions to a Durable Object fetch when sharing is needed.
export function loadGame(): Game | null {
	try {
		const game = JSON.parse(localStorage.getItem(KEY) ?? "null");
		if (!Array.isArray(game?.names) || !Array.isArray(game?.rounds))
			return null;
		// Older games stored bids as numbers (7) or as "half 7" / "strong 7"; map them to 7, 7H, 7S.
		return {
			...game,
			rounds: game.rounds.map((r: { bid: unknown }) => ({
				...r,
				bid: String(r.bid)
					.replace(/^half (\d+)$/, "$1H")
					.replace(/^strong (\d+)$/, "$1S"),
			})),
		};
	} catch {
		return null;
	}
}

export function saveGame(game: Game): void {
	localStorage.setItem(KEY, JSON.stringify(game));
}

export function clearGame(): void {
	localStorage.removeItem(KEY);
}
