import {
	extractPlainText,
	type PluginContentItem,
	type PortableTextBlock,
	type TaxonomyTermInfo,
} from "emdash";
import type { SearchCollection } from "./options";
import type { IndexEntry } from "./resync";

export function toIndexEntry(
	collection: SearchCollection,
	item: PluginContentItem,
	terms: Pick<TaxonomyTermInfo, "slug" | "label">[],
): IndexEntry | null {
	if (item.status !== "published" || !item.slug) return null;
	const { fields } = collection;
	const title = item.data[fields.title];
	const description = item.data[fields.description];
	const body = item.data[fields.body];
	const publishDate = item.data[fields.publishedAt];
	return {
		collection: collection.name,
		entryId: item.id,
		slug: item.slug,
		title: String(title ?? ""),
		description: String(description ?? ""),
		body: Array.isArray(body) ? extractPlainText(body as PortableTextBlock[]) : "",
		tags: terms.map(({ slug, label }) => ({ slug, label })),
		publishedAt: publishDate ? new Date(String(publishDate)) : null,
	};
}
