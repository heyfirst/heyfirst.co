import type { OgElement, OgTheme } from "@heyfirst/og-image";
import JetBrainsMonoBold from "@/assets/jetbrains-mono-700.ttf";
import JetBrainsMono from "@/assets/jetbrains-mono-regular.ttf";
import { siteConfig } from "@/site.config";
import { brandMarkMarkup } from "@/utils/brand-mark";

const brandMarkSvg = `<svg width="60" height="60" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">${brandMarkMarkup("ogSky")}</svg>`;

const mark: OgElement = {
	type: "img",
	props: {
		src: `data:image/svg+xml;base64,${Buffer.from(brandMarkSvg).toString("base64")}`,
		width: 60,
		height: 60,
	},
};

export const ogTheme: OgTheme = {
	fonts: [
		{ data: Buffer.from(JetBrainsMono), name: "JetBrains Mono", style: "normal", weight: 400 },
		{ data: Buffer.from(JetBrainsMonoBold), name: "JetBrains Mono", style: "normal", weight: 700 },
	],
	mark,
	siteTitle: siteConfig.title,
	author: siteConfig.author,
	cacheControl: "public, max-age=86400, s-maxage=604800",
	colors: { background: "#EFF1E7", text: "#22301A", accent: "#6B7A3A", rule: "#2E6B41" },
};
