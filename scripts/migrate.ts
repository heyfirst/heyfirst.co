import { closeSearchDb, getSearchDb, migrateUp } from "@heyfirst/search-postgres";

try {
	const applied = await migrateUp(getSearchDb());
	console.log(applied.length ? `search: applied ${applied.join(", ")}` : "search: up to date");
} finally {
	await closeSearchDb();
}
