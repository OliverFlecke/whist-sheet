// Family rules: a bid of B tricks is worth 2 × (B − 6) base points. If the bidding side takes at
// least B tricks it scores the base plus one per overtrick. Otherwise the other players score the
// base plus one per undertrick. Same formula as the whist engine's family scoring.

export const TRICKS = 13;
const PLAYERS = 4;
const MAX_NAME = 20;

// Per level: "7", "7H" (half), "7S" (strong), sorted by level. Sol is a 9 bid and nol an 11 bid.
export const BIDS: string[] = [7, 8, 9, 10, 11, 12, 13].flatMap((n) => {
	const row = [String(n), `${n}H`, `${n}S`];
	if (n === 9) row.push("sol");
	if (n === 11) row.push("nol");
	return row;
});

export type Round = {
	bidder: number; // index into Game.names
	partner: number | null; // null when the bidder plays alone
	bid: string; // one of BIDS
	tricks: number; // tricks taken by the bidder's side, 0 to TRICKS
};

export type Game = { names: string[]; rounds: Round[] };

// ASSUMED values, not confirmed by the family rules: H (half) halves the points, S (strong) doubles them.
const MODIFIER_FACTOR: Record<string, number> = { "": 1, H: 0.5, S: 2 };
// Playing alone triples the points for the round.
const SOLO_FACTOR = 3;

// The tricks a bid needs, and the points multiplier its suffix carries.
export function parseBid(bid: string): { tricks: number; factor: number } {
	if (bid === "sol") return { tricks: 9, factor: 1 };
	if (bid === "nol") return { tricks: 11, factor: 1 };
	const [, level = "", modifier = ""] = /^(\d+)([HS]?)$/.exec(bid) ?? [];
	if (!level) throw new Error(`unknown bid: ${bid}`);
	return { tricks: Number(level), factor: MODIFIER_FACTOR[modifier] };
}

// Points for each seat in one round. Seats on the losing side get 0.
export function scoreRound({ bidder, partner, bid, tricks }: Round): number[] {
	const bidding = partner === null ? [bidder] : [bidder, partner];
	const contract = parseBid(bid);
	const made = tricks >= contract.tricks;
	const base = (contract.tricks - 6) * 2;
	const raw = made
		? base + tricks - contract.tricks
		: base + contract.tricks - tricks;
	const points = raw * contract.factor * (partner === null ? SOLO_FACTOR : 1);
	const winners = made
		? bidding
		: [0, 1, 2, 3].filter((s) => !bidding.includes(s));
	return [0, 1, 2, 3].map((seat) => (winners.includes(seat) ? points : 0));
}

// Trust boundary: input from clients is checked here before it is stored.
const isSeat = (x: unknown): x is number =>
	Number.isInteger(x) && (x as number) >= 0 && (x as number) < PLAYERS;

export function parseNames(input: unknown): string[] | null {
	if (!Array.isArray(input) || input.length !== PLAYERS) return null;
	const names = input.map((n) => (typeof n === "string" ? n.trim() : ""));
	return names.every((n) => n && n.length <= MAX_NAME) ? names : null;
}

export function parseRound(input: unknown): Round | null {
	if (typeof input !== "object" || input === null) return null;
	const { bidder, partner, bid, tricks } = input as Record<string, unknown>;
	if (!isSeat(bidder)) return null;
	if (partner !== null && (!isSeat(partner) || partner === bidder)) return null;
	if (typeof bid !== "string" || !BIDS.includes(bid)) return null;
	if (
		!Number.isInteger(tricks) ||
		(tricks as number) < 0 ||
		(tricks as number) > TRICKS
	)
		return null;
	return { bidder, partner, bid, tricks } as Round;
}
