import { expect, test } from "bun:test";
import { isBuiltin } from "node:module";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;
const SITE_NAME = /heyfirst\.co|heyfirst-co/;

function violations(
	packageDir: string,
	file: string,
	source: string,
	declared: Set<string>,
): string[] {
	const imports = [...source.matchAll(SPECIFIER)].map((match) => match[1] ?? "");
	const escaping = imports.filter((specifier) => {
		if (specifier.startsWith(".")) {
			return relative(packageDir, resolve(dirname(file), specifier)).startsWith("..");
		}
		if (isBuiltin(specifier) || specifier.includes(":")) return false;
		const segments = specifier.split("/");
		const name = segments.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
		return !declared.has(name);
	});
	const named = SITE_NAME.exec(source)?.[0];
	return [...escaping, ...(named ? [named] : [])];
}

test("an import that leaves the package, and a site name, are violations", () => {
	const source = `import a from "../../../src/site.config";
import b from "@/data/post";
import c from "./local";
const host = "umami.heyfirst.co";`;
	expect(violations("/r/packages/x", "/r/packages/x/src/index.ts", source, new Set())).toEqual([
		"../../../src/site.config",
		"@/data/post",
		"heyfirst.co",
	]);
});

test("require(), absolute paths and undeclared bare imports are violations", () => {
	const source = `const a = require("../../../src/a");
import b from "/abs/b";
import c from "pg/lib/client";
import d from "@scope/undeclared";
import e from "emdash/page";
import f from "node:path";
import g from "path";`;
	const declared = new Set(["emdash"]);
	expect(violations("/r/packages/x", "/r/packages/x/src/index.ts", source, declared)).toEqual([
		"../../../src/a",
		"/abs/b",
		"pg/lib/client",
		"@scope/undeclared",
	]);
});

test("no package reaches into this site", async () => {
	const files = [...new Bun.Glob("packages/*/src/**/*.{ts,tsx,astro}").scanSync(ROOT)];
	expect(files.length).toBeGreaterThan(0);
	const found: string[] = [];
	for (const path of files) {
		const [folder, name] = path.split("/") as [string, string];
		const file = join(ROOT, path);
		const source = await Bun.file(file).text();
		const packageDir = join(ROOT, folder, name);
		const manifest = await Bun.file(join(packageDir, "package.json")).json();
		const declared = new Set([
			manifest.name,
			...Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }),
		]);
		found.push(...violations(packageDir, file, source, declared).map((v) => `${path}: ${v}`));
	}
	expect(found).toEqual([]);
});
