import { definePlugin, type PluginDescriptor } from "emdash";

export type AnalyticsOptions = {
	src: string;
	websiteId: string;
	domains: string;
	enabled: boolean;
};

const ID = "analytics";
const VERSION = "1.0.0";

export function analytics(options: AnalyticsOptions): PluginDescriptor<AnalyticsOptions> {
	return {
		id: ID,
		version: VERSION,
		entrypoint: "@heyfirst/analytics",
		format: "native",
		options,
	};
}

export function createPlugin({ src, websiteId, domains, enabled }: AnalyticsOptions) {
	return definePlugin({
		id: ID,
		version: VERSION,
		capabilities: ["hooks.page-fragments:register"],
		hooks: {
			"page:fragments": () =>
				enabled
					? {
							kind: "external-script",
							placement: "head",
							src,
							defer: true,
							attributes: { "data-website-id": websiteId, "data-domains": domains },
						}
					: null,
		},
	});
}
