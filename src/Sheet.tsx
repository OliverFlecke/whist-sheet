"use client";

import { type FormEvent, useEffect, useState } from "react";
import { BIDS, type Game, type Round, scoreRound, TRICKS } from "./score.js";
import { clearGame, loadGame, saveGame } from "./storage.js";

const SEATS = [0, 1, 2, 3];

export function Sheet() {
	// undefined until the browser has read localStorage, so the server render stays empty.
	const [game, setGame] = useState<Game | null | undefined>(undefined);
	useEffect(() => setGame(loadGame()), []);

	function store(next: Game | null) {
		if (next) saveGame(next);
		else clearGame();
		setGame(next);
	}

	if (game === undefined) return null;
	if (game === null)
		return <NameForm onStart={(names) => store({ names, rounds: [] })} />;

	function newGame() {
		if (confirm("Clear this game and start over?")) store(null);
	}

	const totals = SEATS.map((seat) =>
		game.rounds.reduce((sum, round) => sum + scoreRound(round)[seat], 0),
	);

	return (
		<main className="sheet">
			<header>
				<h1>Whist sheet</h1>
				<button type="button" onClick={newGame}>
					New game
				</button>
			</header>
			<table>
				<thead>
					<tr>
						<th scope="col">#</th>
						<th scope="col">Bid</th>
						{SEATS.map((seat) => (
							<th key={seat} scope="col">
								{game.names[seat]}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{game.rounds.map((round, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: rounds are append-only, never reordered
						<tr key={i}>
							<td>{i + 1}</td>
							<td>{contract(game.names, round)}</td>
							{SEATS.map((seat) => (
								<td key={seat} className="num">
									{scoreRound(round)[seat] || "–"}
								</td>
							))}
						</tr>
					))}
				</tbody>
				<tfoot>
					<tr>
						<th colSpan={2} scope="row">
							Total
						</th>
						{SEATS.map((seat) => (
							<td key={seat} className="num">
								{totals[seat]}
							</td>
						))}
					</tr>
				</tfoot>
			</table>
			<RoundForm
				names={game.names}
				onAdd={(round) => store({ ...game, rounds: [...game.rounds, round] })}
			/>
		</main>
	);
}

function contract(
	names: string[],
	{ bidder, partner, bid, tricks }: Round,
): string {
	const who =
		partner === null ? names[bidder] : `${names[bidder]} & ${names[partner]}`;
	return `${who}: bid ${bid}, took ${tricks}`;
}

function NameForm({ onStart }: { onStart: (names: string[]) => void }) {
	function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const names = new FormData(e.currentTarget)
			.getAll("name")
			.map((n) => String(n).trim());
		if (names.every(Boolean)) onStart(names);
	}

	return (
		<main className="sheet">
			<h1>New whist game</h1>
			<form onSubmit={submit} className="stack">
				{SEATS.map((seat) => (
					<label key={seat}>
						Player {seat + 1}
						<input name="name" required maxLength={20} />
					</label>
				))}
				<button type="submit">Start</button>
			</form>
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
					<option value="">None (plays alone, points ×3)</option>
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
