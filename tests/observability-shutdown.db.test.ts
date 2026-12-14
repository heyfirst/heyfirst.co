import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import { join } from "node:path";
import { telemetry } from "@heyfirst/telemetry";
import { registerShutdownTask, shutdown } from "@heyfirst/telemetry/shutdown";

const root = join(import.meta.dir, "..");
const received: string[] = [];
let sink: ReturnType<typeof Bun.serve>;

beforeAll(() => {
	sink = Bun.serve({
		port: 0,
		fetch: async (request) => {
			received.push(`${new URL(request.url).pathname} ${await request.text()}`);
			return new Response("{}");
		},
	});
});

afterAll(() => void sink.stop(true));

test("SIGTERM delivers the final span, then exits 0 within the hard timeout", async () => {
	const script = `
		import { trace } from "@opentelemetry/api";
		trace.getTracer("t").startSpan("final-span").end();
		console.log("ready");
		setInterval(() => {}, 1000);
	`;
	const child = Bun.spawn(
		[
			"bun",
			"--preload",
			"./docker-preload.ts",
			"--preload",
			"./packages/telemetry/src/preload.ts",
			"-e",
			script,
		],
		{
			cwd: root,
			stdout: "pipe",
			stderr: "inherit",
			env: {
				...process.env,
				OTEL_SERVICE_NAME: "svc-shutdown",
				OTEL_EXPORTER_OTLP_ENDPOINT: `http://127.0.0.1:${sink.port}`,
			},
		},
	);
	const reader = child.stdout.getReader();
	await reader.read();
	const started = performance.now();
	child.kill("SIGTERM");
	expect(await child.exited).toBe(0);
	expect(performance.now() - started).toBeLessThan(3_500);
	expect(
		received.some(
			(entry) =>
				entry.startsWith("/v1/traces") &&
				entry.includes("final-span") &&
				entry.includes("svc-shutdown"),
		),
	).toBe(true);
});

test("registered tasks run after the flush, and one that throws does not stop the rest", async () => {
	const order: string[] = [];
	const flush = spyOn(telemetry, "flush").mockImplementation(async () => void order.push("flush"));
	registerShutdownTask(async () => {
		order.push("first");
		throw new Error("boom");
	});
	registerShutdownTask(async () => void order.push("second"));
	await shutdown();
	flush.mockRestore();
	expect(order).toEqual(["flush", "first", "second"]);
});
