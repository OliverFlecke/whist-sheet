"use client";

import { type FormEvent, useState } from "react";
import { BIDS, type Game, type Round, scoreRound, TRICKS } from "./score.js";
import { NotFound, useGame } from "./useGame.js";

const SEATS = [0, 1, 2, 3];

// One game: the score table, and the form to add a round. Live over the game's WebSocket.
export function Sheet({ id }: { id: string }) {
	const [game, setGame] = useGame(id);

	async function addRound(round: Round) {
		const res = await fetch(`/api/games/${id}/rounds`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(round),
		});
		if (res.ok) setGame((await res.json()) as Game);
		else alert("Could not save the round.");
	}

	if (game === undefined) return null;
	if (game === null) return <NotFound />;

	const totals = SEATS.map((seat) =>
		game.rounds.reduce((sum, round) => sum + scoreRound(round)[seat], 0),
	);

	return (
		<main className="sheet">
			<header>
				<h1>Whist sheet</h1>
				<nav>
					<a href="/scorecard">Scorecard</a> · <a href="/games">All games</a> ·{" "}
					<a href="/">New game</a>
				</nav>
			</header>
			<RoundForm names={game.names} onAdd={addRound} />
			<table>
				<thead>
					<tr className="total">
						<th colSpan={3} scope="row">
							Total
						</th>
						{SEATS.map((seat) => (
							<td key={seat} className="num">
								{totals[seat]}
							</td>
						))}
					</tr>
					<tr>
						<th scope="col">#</th>
						<th scope="col">Players</th>
						<th scope="col">Bid/tricks</th>
						{SEATS.map((seat) => (
							<th key={seat} scope="col">
								{game.names[seat]}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{[...game.rounds].reverse().map((round, i, all) => (
						// Newest first. Round numbers count from the first round, so they stay fixed.
						// biome-ignore lint/suspicious/noArrayIndexKey: rounds are append-only, so the number is stable
						<tr key={all.length - i}>
							<td>{all.length - i}</td>
							<td>{players(game.names, round)}</td>
							<td className="num">
								{round.bid}/{round.tricks}
							</td>
							{SEATS.map((seat) => (
								<td key={seat} className="num">
									{scoreRound(round)[seat] || "–"}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</main>
	);
}

function RoundForm({
	names,
	onAdd,
}: {
	names: string[];
	onAdd: (round: Round) => void;
}) {
	const [bidder, setBidder] = useState(0);
	const [partner, setPartner] = useState("");
	const [bid, setBid] = useState(BIDS[0]);
	const [tricks, setTricks] = useState("");

	function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		onAdd({
			bidder,
			partner: partner === "" ? null : Number(partner),
			bid,
			tricks: Number(tricks),
		});
		setTricks("");
	}

	return (
		<form onSubmit={submit} className="round">
			<h2>Add round</h2>
			<label>
				Bidder
				<select
					value={bidder}
					onChange={(e) => {
						const next = Number(e.target.value);
						setBidder(next);
						if (partner === String(next)) setPartner("");
					}}
				>
					{SEATS.map((seat) => (
						<option key={seat} value={seat}>
							{names[seat]}
						</option>
					))}
				</select>
			</label>
			<label>
				Partner
				<select value={partner} onChange={(e) => setPartner(e.target.value)}>
					<option value="">None</option>
					{SEATS.filter((seat) => seat !== bidder).map((seat) => (
						<option key={seat} value={seat}>
							{names[seat]}
						</option>
					))}
				</select>
			</label>
			<label>
				Bid
				<select value={bid} onChange={(e) => setBid(e.target.value)}>
					{BIDS.map((name) => (
						<option key={name} value={name}>
							{name}
						</option>
					))}
				</select>
			</label>
			<label>
				Tricks taken by bidder's side
				<select
					required
					value={tricks}
					onChange={(e) => setTricks(e.target.value)}
				>
					<option value="" disabled>
						–
					</option>
					{[...Array(TRICKS + 1).keys()].map((n) => (
						<option key={n} value={n}>
							{n}
						</option>
					))}
				</select>
			</label>
			<button type="submit">Add round</button>
		</form>
	);
}

// "Bidder" alone, or "Bidder & Partner" when there is a partner.
function players(names: string[], { bidder, partner }: Round): string {
	return partner === null
		? names[bidder]
		: `${names[bidder]} & ${names[partner]}`;
}
