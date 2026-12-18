const PAGE_PREFIXES = ["/about", "/posts", "/projects", "/snippets", "/tags"];

export function withTrailingSlash(pathname: string): string {
	const isPage = PAGE_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
	);
	if (!isPage || pathname.endsWith("/")) return pathname;
	return `${pathname}/`;
}
