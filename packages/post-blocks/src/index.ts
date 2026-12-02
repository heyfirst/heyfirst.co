import { definePlugin, type PluginDescriptor } from "emdash";

const ID = "post-blocks";
const VERSION = "1.0.0";

const KINDS = ["tip", "note", "important", "caution", "warning"];

export function postBlocks(): PluginDescriptor {
	return {
		id: ID,
		version: VERSION,
		entrypoint: "@heyfirst/post-blocks",
		componentsEntry: "@heyfirst/post-blocks/astro",
		format: "native",
	};
}

export function createPlugin() {
	return definePlugin({
		id: ID,
		version: VERSION,
		admin: {
			portableTextBlocks: [
				{
					type: "callout",
					label: "Callout",
					icon: "info",
					description: "A tip, note or warning set apart from the text",
					category: "Sections",
					fields: [
						{
							type: "select",
							action_id: "kind",
							label: "Kind",
							options: KINDS.map((kind) => ({ value: kind, label: kind })),
							initial_value: "tip",
						},
						{ type: "text_input", action_id: "title", label: "Title" },
						{ type: "text_input", action_id: "text", label: "Text", multiline: true },
					],
				},
			],
		},
	});
}
