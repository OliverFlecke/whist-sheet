// Remembers the last game opened in this browser, so the home page can offer to continue it.
// The game itself lives in its Durable Object, not here.
const KEY = "whist-sheet:last-game";

export const lastGameId = (): string | null => localStorage.getItem(KEY);

export function rememberGame(id: string): void {
	localStorage.setItem(KEY, id);
}
