import { describe, expect, test } from "bun:test";
import { withTrailingSlash } from "./trailing-slash";

describe("withTrailingSlash", () => {
	test("adds a slash to page paths", () => {
		expect(withTrailingSlash("/posts/i-built-my-first-pc")).toBe("/posts/i-built-my-first-pc/");
		expect(withTrailingSlash("/about")).toBe("/about/");
	});

	test("leaves slashed, root and non-page paths alone", () => {
		expect(withTrailingSlash("/posts/x/")).toBe("/posts/x/");
		expect(withTrailingSlash("/")).toBe("/");
		expect(withTrailingSlash("/rss.xml")).toBe("/rss.xml");
		expect(withTrailingSlash("/_emdash/admin")).toBe("/_emdash/admin");
		expect(withTrailingSlash("/postscript")).toBe("/postscript");
	});
});
