import { expect, test } from "bun:test";
import { createHookPipeline } from "emdash";
import { createPublicPageContext } from "emdash/page";
import {
	DummyDriver,
	Kysely,
	PostgresAdapter,
	PostgresIntrospector,
	PostgresQueryCompiler,
} from "kysely";
import { analytics, createPlugin } from "../packages/analytics/src/index";

const options = {
	src: "https://stats.example.com/widget.js",
	websiteId: "site-123",
	domains: "example.com",
	enabled: true,
};

function fragments(overrides: Partial<typeof options> = {}) {
	const pipeline = createHookPipeline([createPlugin({ ...options, ...overrides })], {
		db: new Kysely({
			dialect: {
				createAdapter: () => new PostgresAdapter(),
				createDriver: () => new DummyDriver(),
				createIntrospector: (kysely) => new PostgresIntrospector(kysely),
				createQueryCompiler: () => new PostgresQueryCompiler(),
			},
		}),
	});
	const page = createPublicPageContext({ url: "https://example.com/", kind: "custom" });
	return pipeline.runPageFragments({ page });
}

test("the head script carries the host's source, website id and domains", async () => {
	expect(await fragments()).toMatchObject([
		{
			pluginId: "analytics",
			contributions: [
				{
					kind: "external-script",
					placement: "head",
					src: "https://stats.example.com/widget.js",
					defer: true,
					attributes: { "data-website-id": "site-123", "data-domains": "example.com" },
				},
			],
		},
	]);
});

test("a disabled site gets no script", async () => {
	expect(await fragments({ enabled: false })).toEqual([]);
});

test("the descriptor hands the options to the runtime entry", () => {
	expect(analytics(options)).toMatchObject({
		format: "native",
		entrypoint: "@heyfirst/analytics",
		options,
	});
});
