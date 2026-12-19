import { exports } from "cloudflare:workers";

// Creates a game with a random id. The id is the Durable Object name and the sheet's URL.
export async function POST(request: Request) {
	const id = crypto.randomUUID();
	// vinext wraps the request, which the Durable Object stub rejects, so forward a native one.
	const res = await exports.GameSheet.get(
		exports.GameSheet.idFromName(id),
	).fetch(
		new Request("https://sheet/", {
			method: "PUT",
			body: await request.text(),
		}),
	);
	return res.ok ? Response.json({ id }, { status: 201 }) : res;
}
