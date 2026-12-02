import { Resvg } from "@resvg/resvg-js";
import satori, { type SatoriOptions } from "satori";

export interface OgElement {
	type: string;
	props: {
		tw?: string;
		children?: OgChild | OgChild[] | undefined;
		src?: string;
		width?: number;
		height?: number;
	};
}
type OgChild = OgElement | string;

export interface OgTheme {
	fonts: SatoriOptions["fonts"];
	mark: OgElement;
	siteTitle: string;
	author: string;
	cacheControl: string;
	colors: { background: string; text: string; accent: string; rule: string };
}

export function h(type: string, tw: string, ...children: OgChild[]): OgElement {
	return { type, props: { tw, children: children.length === 1 ? children[0] : children } };
}

export function ogPostResponse(
	theme: OgTheme,
	{ title, date }: { title: string; date: string },
): Promise<Response> {
	const { colors } = theme;
	return pngResponse(
		theme,
		h(
			"div",
			`flex flex-col w-full h-full bg-[${colors.background}] text-[${colors.text}] p-16`,
			h(
				"div",
				"flex flex-col flex-1 w-full justify-center",
				h("p", `text-2xl mb-6 text-[${colors.accent}]`, date),
				h("h1", `text-6xl font-bold leading-snug text-[${colors.text}]`, title),
			),
			h(
				"div",
				`flex items-center justify-between w-full pt-10 border-t-4 border-[${colors.rule}] text-xl`,
				h("div", "flex items-center", theme.mark, h("p", "ml-3 font-semibold", theme.siteTitle)),
				h("p", "", `by ${theme.author}`),
			),
		),
	);
}

export function socialCardResponse(
	theme: OgTheme,
	{ title, tagline }: { title: string; tagline: string },
): Promise<Response> {
	const { colors } = theme;
	return pngResponse(
		theme,
		h(
			"div",
			`flex flex-col w-full h-full bg-[${colors.background}] text-[${colors.text}]`,
			h(
				"div",
				"flex flex-col flex-1 w-full p-10 justify-center",
				h("h1", `text-6xl font-bold leading-snug text-[${colors.text}]`, title),
				h("p", `text-2xl mt-4 text-[${colors.accent}]`, tagline),
			),
			h(
				"div",
				`flex items-center w-full p-10 border-t-4 border-[${colors.rule}] text-xl`,
				theme.mark,
				h("p", "ml-3 font-semibold", `by ${theme.author}`),
			),
		),
	);
}

async function pngResponse(theme: OgTheme, markup: OgElement): Promise<Response> {
	// satori accepts plain element objects at runtime but types its input as ReactNode.
	const svg = await satori(markup as unknown as Parameters<typeof satori>[0], {
		fonts: theme.fonts,
		height: 630,
		width: 1200,
	});
	return new Response(new Uint8Array(new Resvg(svg).render().asPng()), {
		headers: {
			"Cache-Control": theme.cacheControl,
			"Content-Type": "image/png",
		},
	});
}
