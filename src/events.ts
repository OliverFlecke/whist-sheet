// The game is an append-only log of events. The current game is a fold over that log.
import type { Game, Round } from "./score.js";

export type GameEvent =
	| { type: "gameCreated"; names: string[] }
	| { type: "roundEntered"; round: Round };

// Null until the log has a gameCreated event. Points are not stored: scoreRound computes them.
export function project(events: GameEvent[]): Game | null {
	let game: Game | null = null;
	for (const event of events) {
		if (event.type === "gameCreated") game = { names: event.names, rounds: [] };
		else game?.rounds.push(event.round);
	}
	return game;
}
