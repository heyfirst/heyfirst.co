import type { PluginDescriptor } from "emdash";
import type { SearchOptions } from "./options";
import { PLUGIN_ID } from "./plugin";

export type { SearchCollection, SearchOptions } from "./options";
export { toIndexEntry } from "./entries";
export { migrateDown, migrateUp } from "./migrate";
export { createPlugin } from "./plugin";
export { type SearchResponse, searchEntries } from "./query";
export {
	closeSearchDb,
	getSearchDb,
	type IndexEntry,
	resyncSearchIndex,
	type SearchTag,
} from "./resync";

export function searchPostgres(options: SearchOptions): PluginDescriptor<SearchOptions> {
	return {
		id: PLUGIN_ID,
		version: "1.0.0",
		entrypoint: "@heyfirst/search-postgres",
		format: "native",
		options,
	};
}
