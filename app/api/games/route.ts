import { exports } from "cloudflare:workers";

const registry = () =>
	exports.GameRegistry.get(exports.GameRegistry.idFromName("all"));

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
	if (!res.ok) return res;
	const { names } = (await res.json()) as { names: string[] };
	await registry().fetch(
		new Request("https://registry/games", {
			method: "POST",
			body: JSON.stringify({ id, names, at: new Date().toISOString() }),
		}),
	);
	return Response.json({ id }, { status: 201 });
}

// Every game, most recently updated first.
export async function GET() {
	return registry().fetch(
		new Request("https://registry/games", { method: "GET" }),
	);
}
