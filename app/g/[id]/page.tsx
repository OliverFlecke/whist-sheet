import { Sheet } from "../../../src/Sheet.js";

export default async function GamePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return <Sheet id={id} />;
}
