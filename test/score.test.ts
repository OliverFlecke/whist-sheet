import { expect, it } from "vitest";
import { parseNames, parseRound, scoreRound } from "../src/score.js";

it("pays the bidding side base plus overtricks when the bid is made", () => {
	// Bid 8 with a partner: base 4, plus 2 overtricks. Seats 1 and 3 score nothing.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "8", tricks: 10 })).toEqual([
		6, 0, 6, 0,
	]);
});

it("pays the other players base plus undertricks when a bid fails", () => {
	// Seats 1 and 3 bid 9 and take 7: base 6, plus 2 undertricks for seats 0 and 2.
	expect(scoreRound({ bidder: 1, partner: 3, bid: "9", tricks: 7 })).toEqual([
		8, 0, 8, 0,
	]);
});

it("triples the points when the bidder plays alone", () => {
	// Seat 1 bids 9 alone and takes 7: 8 points for each defender, tripled to 24.
	expect(scoreRound({ bidder: 1, partner: null, bid: "9", tricks: 7 })).toEqual(
		[24, 0, 24, 24],
	);
	// Seat 0 bids 13 alone and takes 13: base 14, tripled to 42 for the bidder only.
	expect(
		scoreRound({ bidder: 0, partner: null, bid: "13", tricks: 13 }),
	).toEqual([42, 0, 0, 0]);
});

it("scores sol as a 9 bid and nol as an 11 bid", () => {
	// Sol needs 9: base 6, plus 1 overtrick.
	expect(scoreRound({ bidder: 0, partner: 2, bid: "sol", tricks: 10 })).toEqual(
		[7, 0, 7, 0],
	);
	// Nol needs 11: made exactly, base 10.
	expect(scoreRound({ bidder: 2, partner: 0, bid: "nol", tricks: 11 })).toEqual(
		[10, 0, 10, 0],
	);
	// Nol failed by one: defenders get base 10 plus 1.
	expect(scoreRound({ bidder: 2, partner: 0, bid: "nol", tricks: 10 })).toEqual(
		[0, 11, 0, 11],
	);
});

it("scores half and strong bids the same as the plain level", () => {
	// Half 7 made by seats 0 and 1: base 2 each, same as a plain 7.
	expect(scoreRound({ bidder: 0, partner: 1, bid: "7H", tricks: 7 })).toEqual([
		2, 2, 0, 0,
	]);
	// Strong 8 made by seats 0 and 1: base 4 each, same as a plain 8.
	expect(scoreRound({ bidder: 0, partner: 1, bid: "8S", tricks: 8 })).toEqual([
		4, 4, 0, 0,
	]);
	expect(scoreRound({ bidder: 0, partner: 1, bid: "7S", tricks: 6 })).toEqual(
		scoreRound({ bidder: 0, partner: 1, bid: "7", tricks: 6 }),
	);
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
