import { exports } from "cloudflare:workers";

export async function POST(
	request: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params;
	const res = await exports.GameSheet.get(
		exports.GameSheet.idFromName(id),
	).fetch(
		new Request("https://sheet/rounds", {
			method: "POST",
			body: await request.text(),
		}),
	);
	if (res.ok) {
		// Keep the registry's updated_at current. A failure here leaves the old timestamp, not a lost round.
		await exports.GameRegistry.get(
			exports.GameRegistry.idFromName("all"),
		).fetch(
			new Request("https://registry/touch", {
				method: "POST",
				body: JSON.stringify({ id, at: new Date().toISOString() }),
			}),
		);
	}
	return res;
}
