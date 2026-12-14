import { telemetry } from "./index.ts";
import type { Tracing } from "./otel.ts";

const HARD_TIMEOUT_MS = 3_000;
let tracing: Tracing | undefined;
const tasks: (() => Promise<void>)[] = [];

export const registerTracing = (value: Tracing | undefined): void => {
	tracing = value;
};

export const registerShutdownTask = (task: () => Promise<void>): void => {
	tasks.push(task);
};

export const shutdown = async (): Promise<void> => {
	const drain = (async () => {
		await tracing?.shutdown();
		await telemetry.flush();
		await Promise.allSettled(tasks.map((task) => task()));
	})();
	await Promise.race([drain.catch(() => {}), Bun.sleep(HARD_TIMEOUT_MS)]);
};
