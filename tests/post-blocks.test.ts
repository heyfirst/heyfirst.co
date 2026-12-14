import { expect, test } from "bun:test";
import {
	P as portableTextToProsemirror,
	F as prosemirrorToPortableText,
	// @ts-expect-error: the admin ships no types for its hashed chunks
} from "../node_modules/@emdash-cms/admin/dist/schema-KD0ikziq.js";
import { createPlugin, postBlocks } from "../packages/post-blocks/src/index";

const callout = {
	_type: "callout",
	_key: "c1",
	kind: "warning",
	title: "Heads up",
	text: "Mind it",
};
const admonition = {
	_type: "admonition",
	_key: "a1",
	kind: "note",
	title: "Rich",
	body: [
		{
			_type: "block",
			_key: "b1",
			style: "normal",
			markDefs: [],
			children: [{ _type: "span", _key: "s1", text: "Bold", marks: ["strong"] }],
		},
	],
};

function roundTrip(block: object, edit?: (data: Record<string, unknown>) => void) {
	const doc = portableTextToProsemirror([block], new Set(["post-blocks"]));
	const node = doc.content[0];
	edit?.(node.attrs.data);
	return prosemirrorToPortableText(doc);
}

test("the descriptor points at the package and its renderers", () => {
	expect(postBlocks()).toMatchObject({
		id: "post-blocks",
		format: "native",
		entrypoint: "@heyfirst/post-blocks",
		componentsEntry: "@heyfirst/post-blocks/astro",
	});
});

test("exactly one block is declared, callout, with kind, title and text", () => {
	const blocks = createPlugin().admin?.portableTextBlocks;
	expect(blocks?.map((block) => block.type)).toEqual(["callout"]);
	expect(blocks?.[0]?.fields?.map((field) => field.action_id)).toEqual(["kind", "title", "text"]);
});

test("a stored callout survives the admin round trip, and an edit keeps all its fields", () => {
	expect(roundTrip(callout)).toEqual([callout]);
	expect(
		roundTrip(callout, (data) => {
			data.title = "Changed";
		}),
	).toEqual([{ ...callout, title: "Changed" }]);
});

test("a stored admonition with a rich body passes through unchanged", () => {
	expect(roundTrip(admonition)).toEqual([admonition]);
});
