// Static page with the scoring rules. Shared by all games, so it has no game data.
const LEVELS: [string, string, number][] = [
	["7", "7 or more", 7],
	["8", "8 or more", 8],
	["9", "9 or more", 9],
	["10", "10 or more", 10],
	["11", "11 or more", 11],
	["12", "12 or more", 12],
	["13", "13", 13],
	["Sol", "1 or fewer", 9],
	["Nol", "0", 11],
];

export default function ScorecardPage() {
	return (
		<main className="sheet">
			<header>
				<h1>Scorecard</h1>
				<nav>
					<a href="/">Back to games</a>
				</nav>
			</header>

			<h2>Bids</h2>
			<p>
				A bid is a number of tricks from 7 to 13. Bids with H (half) or S
				(strong) need the same tricks and score the same as the plain number.
				Sol and nol are misery bids: the bidder wants as few tricks as possible.
			</p>

			<h2>Points</h2>
			<p>
				Each bid has base points of 2 × (bid − 6), where sol counts as 9 and nol
				as 11. The bidding side makes the bid by taking the tricks below.
			</p>
			<table>
				<thead>
					<tr>
						<th scope="col">Bid</th>
						<th scope="col">Tricks to make it</th>
						<th scope="col">Base points</th>
					</tr>
				</thead>
				<tbody>
					{LEVELS.map(([label, needed, level]) => (
						<tr key={label}>
							<td>{label}</td>
							<td>{needed}</td>
							<td className="num">{(level - 6) * 2}</td>
						</tr>
					))}
				</tbody>
			</table>
			<ul>
				<li>
					<strong>Made</strong>: the points are the base points, plus 1 for each
					extra trick on a normal bid, or 1 for each trick under the limit on
					sol and nol. Each bidder gains that amount, and each other player
					loses it.
				</li>
				<li>
					<strong>Failed</strong>: on a normal bid, the points are the base
					points plus 1 for each trick short. On sol or nol, they are the base
					points plus 1 for each trick over the limit. Each other player gains
					that amount, and each bidder loses it.
				</li>
				<li>
					<strong>Playing alone</strong> (no partner): the solo bidder's amount
					is tripled. Each other player's amount is not.
				</li>
				<li>
					<strong>Balance:</strong> every round sums to zero, so the points won
					equal the points lost.
				</li>
			</ul>

			<h2>Example</h2>
			<p>
				Anna and Cara bid 8 and take 10 tricks. Base points are 4, plus 2 extra
				tricks, so Anna and Cara gain 6 each. Ben and Dan lose 6 each.
			</p>
			<p>
				Ben bids 9 alone and takes 7 tricks. Base points are 6, and the bid
				failed by 2 tricks, so the amount is 6 + 2 = 8. Each of the other three
				players gains 8. Ben loses 8 × 3 = 24.
			</p>
			<p>
				Anna and Cara bid sol and take 0 tricks. Base points are 6, plus 1 for
				the trick under the limit, so Anna and Cara gain 7 each. Ben and Dan
				lose 7 each.
			</p>
		</main>
	);
}
