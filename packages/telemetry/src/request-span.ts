import {
	context,
	type Span,
	SpanKind,
	SpanStatusCode,
	TraceFlags,
	trace,
} from "@opentelemetry/api";
import { log } from "./index.ts";
import { serviceName } from "./otel.ts";
import { queryStats } from "./query-stats.ts";

const REQUEST_ID = /^[A-Za-z0-9-]{1,64}$/;

export interface RequestSpanOptions {
	contentPrefixes: readonly string[];
	untracedPaths: readonly string[];
}

interface RequestContext {
	request: Request;
	url: URL;
	routePattern: string;
	params: Record<string, string | undefined>;
}

export const routeTemplate = (pattern: string): string =>
	pattern.replace(/\[(?:\.\.\.)?(\w+)\]/g, "{$1}") || "/";

const UNSAMPLED_PARENT = trace.wrapSpanContext({
	traceId: "00000000000000000000000000000001",
	spanId: "0000000000000001",
	traceFlags: TraceFlags.NONE,
});

const untraced = (next: () => Promise<Response>): Promise<Response> =>
	context.with(trace.setSpan(context.active(), UNSAMPLED_PARENT), next);

const failSpan = (span: Span, error: unknown, route: string): void => {
	const failure = error instanceof Error ? error : new Error(String(error));
	span.setAttribute("error.type", failure.name);
	span.recordException(failure);
	span.setStatus({ code: SpanStatusCode.ERROR });
	context.with(trace.setSpan(context.active(), span), () =>
		log({ event: "request.error", route, error: failure.name }),
	);
};

export const tracedRequest = async (
	{ contentPrefixes, untracedPaths }: RequestSpanOptions,
	{ request, url, routePattern, params }: RequestContext,
	next: () => Promise<Response>,
): Promise<Response> => {
	if (untracedPaths.includes(url.pathname)) return untraced(next);

	const route = routeTemplate(routePattern);
	const span = trace.getTracer(serviceName(process.env)).startSpan(`${request.method} ${route}`, {
		kind: SpanKind.SERVER,
		attributes: {
			"http.request.method": request.method,
			"http.route": route,
			"url.path": url.pathname,
		},
	});
	const host = request.headers.get("host")?.replace(/:\d+$/, "");
	if (host) span.setAttribute("server.address", host);
	const requestId = request.headers.get("x-request-id");
	if (requestId && REQUEST_ID.test(requestId)) span.setAttribute("app.request_id", requestId);
	const collection = route.split("/")[1] ?? "";
	if (contentPrefixes.includes(collection) && params.slug) {
		span.setAttribute("app.content.collection", collection);
		span.setAttribute("app.content.slug", params.slug);
	}

	try {
		const response = await context.with(trace.setSpan(context.active(), span), next);
		span.setAttribute("http.response.status_code", response.status);
		if (response.status >= 500) {
			failSpan(span, new Error(`HTTP ${response.status}`), route);
		}
		return response;
	} catch (error) {
		failSpan(span, error, route);
		throw error;
	} finally {
		const stats = queryStats.take(span.spanContext().traceId);
		span.setAttribute("app.db.query_count", stats.count);
		span.setAttribute("app.db.time_ms", Math.round(stats.ms * 100) / 100);
		span.end();
	}
};

export const createRequestSpan =
	(options: RequestSpanOptions) =>
	(ctx: RequestContext, next: () => Promise<Response>): Promise<Response> =>
		tracedRequest(options, ctx, next);
