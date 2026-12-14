import { createRequestSpan } from "@heyfirst/telemetry/request-span";

export const onRequest = createRequestSpan({
	contentPrefixes: ["posts", "snippets", "projects"],
	untracedPaths: ["/up"],
});
