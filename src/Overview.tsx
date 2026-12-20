"use client";

import { useEffect, useState } from "react";
import type { GameSummary } from "./score.js";

// Every game, most recently updated first. Public: anyone with the page can see the names and rounds.
export function Overview() {
	const [games, setGames] = useState<GameSummary[] | null>(null);

	useEffect(() => {
		fetch("/api/games")
			.then((res) => res.json() as Promise<GameSummary[]>)
			.then(setGames)
			.catch(() => setGames([]));
	}, []);

	return (
		<main className="sheet">
			<header>
				<h1>All games</h1>
				<nav>
					<a href="/new">New game</a>
				</nav>
			</header>
			{games === null ? (
				<p>Loading…</p>
			) : games.length === 0 ? (
				<p>No games yet.</p>
			) : (
				<table>
					<thead>
						<tr>
							<th scope="col">Players</th>
							<th scope="col">Created</th>
							<th scope="col">Last updated</th>
							<th scope="col">Open</th>
						</tr>
					</thead>
					<tbody>
						{games.map((game) => (
							<tr key={game.id}>
								<td>{game.names.join(", ")}</td>
								<td>{new Date(game.createdAt).toLocaleString()}</td>
								<td>{new Date(game.updatedAt).toLocaleString()}</td>
								<td>
									<a href={`/g/${game.id}`}>Open</a>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</main>
	);
}
