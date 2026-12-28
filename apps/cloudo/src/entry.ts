export default {
	async fetch(
		req: Request,
		env: unknown,
		ctx: { waitUntil(promise: Promise<unknown>): void }
	) {
		Reflect.set(globalThis, "process", { env })
		const mod = await import("./index.js")
		return mod.default.fetch(req, ctx)
	}
}
