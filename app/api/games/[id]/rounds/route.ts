import { exports } from "cloudflare:workers";

export async function POST(
	request: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params;
	return exports.GameSheet.get(exports.GameSheet.idFromName(id)).fetch(
		new Request("https://sheet/rounds", {
			method: "POST",
			body: await request.text(),
		}),
	);
}
