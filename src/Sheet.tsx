"use client";

import { type FormEvent, useEffect, useState } from "react";
import { BIDS, type Game, type Round, scoreRound, TRICKS } from "./score.js";

const SEATS = [0, 1, 2, 3];

// Shows one game. The Durable Object pushes every change over a WebSocket, so all clients stay in sync.
export function Sheet({ id }: { id: string }) {
	// undefined while loading; null when the game does not exist.
	const [game, setGame] = useState<Game | null | undefined>(undefined);

	useEffect(() => {
		let ws: WebSocket | undefined;
		let retry: ReturnType<typeof setTimeout> | undefined;
		let delay = 500;
		let closed = false;
		const connect = () => {
			const scheme = location.protocol === "https:" ? "wss" : "ws";
			ws = new WebSocket(`${scheme}://${location.host}/api/games/${id}/ws`);
			ws.onopen = () => {
				delay = 500;
			};
			ws.onmessage = (e) => setGame(JSON.parse(e.data) as Game | null);
			ws.onclose = () => {
				if (closed) return;
				retry = setTimeout(connect, delay);
				delay = Math.min(delay * 2, 10_000);
			};
		};
		connect();
		return () => {
			closed = true;
			clearTimeout(retry);
			ws?.close();
		};
	}, [id]);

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
	if (game === null)
		return (
			<main className="sheet">
				<h1>Game not found</h1>
				<a href="/">Start a new game</a>
			</main>
		);

	const totals = SEATS.map((seat) =>
		game.rounds.reduce((sum, round) => sum + scoreRound(round)[seat], 0),
	);

	return (
		<main className="sheet">
			<header>
				<h1>Whist sheet</h1>
				<a href="/">New game</a>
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
			<RoundForm names={game.names} onAdd={addRound} />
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
