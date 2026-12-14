import { expect, test } from "bun:test";
import { resolve } from "node:path";
import { type OgTheme, ogPostResponse, socialCardResponse } from "@heyfirst/og-image";

const assets = resolve(import.meta.dir, "../src/assets");
const font = Buffer.from(await Bun.file(`${assets}/jetbrains-mono-regular.ttf`).arrayBuffer());

const mark = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60"/></svg>').toString("base64")}`;

function theme(background = "#EFF1E7"): OgTheme {
	return {
		fonts: [{ data: font, name: "Test Mono", style: "normal", weight: 400 }],
		mark: { type: "img", props: { src: mark, width: 60, height: 60 } },
		siteTitle: "Test Site",
		author: "Test Author",
		cacheControl: "public, max-age=60",
		colors: { background, text: "#22301A", accent: "#6B7A3A", rule: "#2E6B41" },
	};
}

function size(png: Uint8Array) {
	const view = new DataView(png.buffer, png.byteOffset);
	return { width: view.getUint32(16), height: view.getUint32(20) };
}

async function expectCard(response: Response) {
	expect(response.status).toBe(200);
	expect(response.headers.get("Content-Type")).toBe("image/png");
	expect(response.headers.get("Cache-Control")).toBe("public, max-age=60");
	const png = new Uint8Array(await response.arrayBuffer());
	expect(size(png)).toEqual({ width: 1200, height: 630 });
	return png;
}

test("a post card is a 1200x630 PNG with the theme's cache header", async () => {
	await expectCard(await ogPostResponse(theme(), { title: "A title", date: "Saturday" }));
});

test("a social card is a 1200x630 PNG with the theme's cache header", async () => {
	await expectCard(await socialCardResponse(theme(), { title: "Site", tagline: "A tagline" }));
});

test("a different theme color changes the bytes", async () => {
	const input = { title: "A title", date: "Saturday" };
	const a = await expectCard(await ogPostResponse(theme(), input));
	const b = await expectCard(await ogPostResponse(theme("#000000"), input));
	expect(Buffer.compare(a, b)).not.toBe(0);
});
