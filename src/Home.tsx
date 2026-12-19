"use client";

import { type FormEvent, useEffect, useState } from "react";
import { lastGameId, rememberGame } from "./storage.js";

const SEATS = [0, 1, 2, 3];

export function Home() {
	const [last, setLast] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	useEffect(() => setLast(lastGameId()), []);

	async function start(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const names = new FormData(e.currentTarget)
			.getAll("name")
			.map((n) => String(n).trim());
		const res = await fetch("/api/games", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(names),
		});
		if (!res.ok) return setError("Could not create the game. Check the names.");
		const { id } = (await res.json()) as { id: string };
		rememberGame(id);
		window.location.assign(`/g/${id}`);
	}

	return (
		<main className="sheet">
			<h1>New whist game</h1>
			<p>
				<a href="/games">All games</a>
			</p>
			{last && (
				<p>
					<a href={`/g/${last}`}>Continue last game</a>
				</p>
			)}
			<form onSubmit={start} className="stack">
				{SEATS.map((seat) => (
					<label key={seat}>
						Player {seat + 1}
						<input name="name" required maxLength={20} />
					</label>
				))}
				<button type="submit">Start</button>
				{error && <p role="alert">{error}</p>}
			</form>
		</main>
	);
}
