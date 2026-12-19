import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "Whist sheet",
	description: "Track family whist scores",
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
