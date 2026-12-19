import { exports } from "cloudflare:workers";

export async function GET(
	request: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params;
	// vinext wraps the request, which the Durable Object stub rejects, so forward a native one with the upgrade headers.
	return exports.GameSheet.get(exports.GameSheet.idFromName(id)).fetch(
		new Request("https://sheet/ws", { headers: request.headers }),
	);
}
