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

// Playing alone triples the points for the round.
const SOLO_FACTOR = 3;

// The tricks a bid needs. H and S bids need the same tricks and score the same as the plain level.
export function bidTricks(bid: string): number {
	if (bid === "sol") return 9;
	if (bid === "nol") return 11;
	const level = /^(\d+)[HS]?$/.exec(bid)?.[1];
	if (!level) throw new Error(`unknown bid: ${bid}`);
	return Number(level);
}

// Misery bids: the bidder wants the fewest tricks, so made means at most this many.
const MISERY_LIMIT: Record<string, number> = { sol: 1, nol: 0 };

// Points for each seat in one round. The row always sums to zero: the winning side gains what the
// losing side loses. A solo bidder's amount is SOLO_FACTOR times each defender's.
export function scoreRound({ bidder, partner, bid, tricks }: Round): number[] {
	const bidding = partner === null ? [bidder] : [bidder, partner];
	const misery = bid in MISERY_LIMIT;
	const over = tricks - (misery ? MISERY_LIMIT[bid] : bidTricks(bid));
	const made = misery ? over <= 0 : over >= 0;
	// Made misery bids get no bonus for fewer tricks. Failed bids pay one point per trick off.
	const extra = made ? (misery ? 0 : over) : misery ? over : -over;
	const base = (bidTricks(bid) - 6) * 2;
	const points = base + extra;
	const sign = made ? 1 : -1; // the bidding side gains when made, and loses when failed
	return [0, 1, 2, 3].map((seat) =>
		bidding.includes(seat)
			? sign * points * (partner === null ? SOLO_FACTOR : 1)
			: -sign * points,
	);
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

export type GameSummary = {
	id: string;
	names: string[];
	createdAt: string;
	updatedAt: string;
};
