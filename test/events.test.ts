import { expect, it } from "vitest";
import { type GameEvent, project } from "../src/events.js";

it("projects the game from the log, and is null before gameCreated", () => {
	expect(project([])).toBeNull();
	const log: GameEvent[] = [
		{ type: "gameCreated", names: ["A", "B", "C", "D"] },
		{
			type: "roundEntered",
			round: { bidder: 0, partner: 2, bid: "8", tricks: 9 },
		},
		{
			type: "roundEntered",
			round: { bidder: 1, partner: null, bid: "7H", tricks: 3 },
		},
	];
	expect(project(log)).toEqual({
		names: ["A", "B", "C", "D"],
		rounds: [
			{ bidder: 0, partner: 2, bid: "8", tricks: 9 },
			{ bidder: 1, partner: null, bid: "7H", tricks: 3 },
		],
	});
});
