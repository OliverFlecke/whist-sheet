// Family rules: a bid of B tricks is worth 2 × (B − 6) base points. If the bidding side takes at
// least B tricks it scores the base plus one per overtrick. Otherwise the other players score the
// base plus one per undertrick. Same formula as the whist engine's family scoring.

export const TRICKS = 13;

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
