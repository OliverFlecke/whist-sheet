// Static page with the scoring rules. Shared by all games, so it has no game data.
const LEVELS: [string, number][] = [
	["7", 7],
	["8", 8],
	["9 (sol)", 9],
	["10", 10],
	["11 (nol)", 11],
	["12", 12],
	["13", 13],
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
				Sol is a 9 bid and nol is an 11 bid.
			</p>

			<h2>Points</h2>
			<p>
				The bidding side needs the bid's tricks. Each side's base points are 2 ×
				(bid − 6). The base points for each bid:
			</p>
			<table>
				<thead>
					<tr>
						<th scope="col">Bid</th>
						<th scope="col">Tricks needed</th>
						<th scope="col">Base points</th>
					</tr>
				</thead>
				<tbody>
					{LEVELS.map(([label, tricks]) => (
						<tr key={label}>
							<td>{label}</td>
							<td className="num">{tricks}</td>
							<td className="num">{(tricks - 6) * 2}</td>
						</tr>
					))}
				</tbody>
			</table>
			<ul>
				<li>
					<strong>Made</strong> (the bidding side takes at least the bid): the
					points are the base points plus 1 for each extra trick. Each bidder
					gains that amount, and each other player loses it.
				</li>
				<li>
					<strong>Failed</strong> (the bidding side takes fewer tricks than the
					bid): the points are the base points plus 1 for each trick short. Each
					other player gains that amount, and each bidder loses it.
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
		</main>
	);
}
