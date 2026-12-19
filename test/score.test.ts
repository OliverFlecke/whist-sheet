import { expect, it } from "vitest";
import { parseNames, parseRound, scoreRound } from "../src/score.js";

it("gives the bidding side points and the defenders the same amount back when made", () => {
	// Bid 8 with a partner, takes 10: base 4, plus 2 overtricks = 6 each.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "8", tricks: 10 })).toEqual([
		6, -6, 6, -6,
	]);
	// Bid 7 made exactly: base 2, so bidders +2 and defenders -2.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "7", tricks: 7 })).toEqual([
		2, -2, 2, -2,
	]);
});

it("takes points from the bidding side and gives them to the defenders when failed", () => {
	// Seats 1 and 3 bid 9 and take 7: base 6, plus 2 undertricks = 8 each.
	expect(scoreRound({ bidder: 1, partner: 3, bid: "9", tricks: 7 })).toEqual([
		8, -8, 8, -8,
	]);
});

it("triples the solo bidder's amount when playing alone", () => {
	// Seat 0 bids 13 alone and takes 13: base 14. Solo +42, defenders -14 each.
	expect(
		scoreRound({ bidder: 0, partner: null, bid: "13", tricks: 13 }),
	).toEqual([42, -14, -14, -14]);
	// Solo sol made with 0 tricks: base 6 + 1 bonus = 7. Solo +21, defenders -7 each.
	expect(
		scoreRound({ bidder: 1, partner: null, bid: "sol", tricks: 0 }),
	).toEqual([-7, 21, -7, -7]);
});

it("makes sol with at most 1 trick and nol with none, with a bonus under the limit", () => {
	// Sol made with 1 trick: base 6, on the limit so no bonus.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "sol", tricks: 1 })).toEqual([
		6, -6, 6, -6,
	]);
	// Sol made with 0 tricks: base 6 + 1 bonus = 7.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "sol", tricks: 0 })).toEqual([
		7, -7, 7, -7,
	]);
	// Nol made with 0 tricks: base 10.
	expect(scoreRound({ bidder: 2, partner: 0, bid: "nol", tricks: 0 })).toEqual([
		10, -10, 10, -10,
	]);
});

it("fails sol and nol for each trick over the limit", () => {
	// Sol with 3 tricks: 2 over, so 6 + 2 = 8. Bidders -8, defenders +8.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "sol", tricks: 3 })).toEqual([
		-8, 8, -8, 8,
	]);
	// Nol with 1 trick: 1 over, so 10 + 1 = 11.
	expect(scoreRound({ bidder: 2, partner: 0, bid: "nol", tricks: 1 })).toEqual([
		-11, 11, -11, 11,
	]);
});

it("scores half and strong bids the same as the plain level", () => {
	// Half 7 made by seats 0 and 1: base 2 each.
	expect(scoreRound({ bidder: 0, partner: 1, bid: "7H", tricks: 7 })).toEqual([
		2, 2, -2, -2,
	]);
	// Strong 8 made by seats 0 and 1: base 4 each.
	expect(scoreRound({ bidder: 0, partner: 1, bid: "8S", tricks: 8 })).toEqual([
		4, 4, -4, -4,
	]);
	expect(scoreRound({ bidder: 0, partner: 1, bid: "7S", tricks: 6 })).toEqual(
		scoreRound({ bidder: 0, partner: 1, bid: "7", tricks: 6 }),
	);
});

it("sums to zero for every round", () => {
	const rounds = [
		{ bidder: 0, partner: 2, bid: "9", tricks: 4 },
		{ bidder: 1, partner: null, bid: "sol", tricks: 8 },
		{ bidder: 3, partner: null, bid: "12S", tricks: 13 },
		{ bidder: 2, partner: 0, bid: "nol", tricks: 5 },
	];
	for (const round of rounds) {
		const sum = scoreRound(round).reduce((a, b) => a + b, 0);
		expect(sum).toBe(0);
	}
});

it("accepts a valid round and rejects bad seats, bids and tricks", () => {
	const ok = { bidder: 0, partner: 2, bid: "8S", tricks: 13 };
	expect(parseRound(ok)).toEqual(ok);
	expect(parseRound({ ...ok, partner: 0 })).toBeNull(); // partner is the bidder
	expect(parseRound({ ...ok, bidder: 4 })).toBeNull();
	expect(parseRound({ ...ok, bid: "half 8" })).toBeNull(); // old-style name
	expect(parseRound({ ...ok, tricks: 14 })).toBeNull();
	expect(parseRound({ ...ok, tricks: 1.5 })).toBeNull();
	expect(parseNames(["A", " B ", "C", "D"])).toEqual(["A", "B", "C", "D"]);
	expect(parseNames(["A", "", "C", "D"])).toBeNull();
	expect(parseNames(["A", "B", "C"])).toBeNull();
});
