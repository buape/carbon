import type { BaseComponentInteraction } from "../../abstracts/BaseComponentInteraction.js"
import type { BaseMessageInteractiveComponent } from "../../abstracts/BaseMessageInteractiveComponent.js"
import { Plugin } from "../../abstracts/Plugin.js"
import type { Client } from "../../classes/Client.js"
import type { Command } from "../../classes/Command.js"
import type { Modal } from "../../classes/Modal.js"
import type { RequestGuard, RequestRoute } from "../../classes/RequestClient.js"
import type { CommandInteraction } from "../../internals/CommandInteraction.js"
import type { ModalInteraction } from "../../internals/ModalInteraction.js"

declare module "../../abstracts/BaseCommand.js" {
	interface BaseCommand {
		/** Per-user milliseconds instead of CooldownPlugin's automatic Discord cooldown. */
		cooldown?: number
	}
}

declare module "../../abstracts/BaseMessageInteractiveComponent.js" {
	interface BaseMessageInteractiveComponent {
		/** Per-user milliseconds instead of CooldownPlugin's automatic Discord cooldown. */
		cooldown?: number
	}
}

declare module "../../classes/Modal.js" {
	interface Modal {
		/** Per-user milliseconds instead of CooldownPlugin's automatic Discord cooldown. */
		cooldown?: number
	}
}

declare module "../../classes/Client.js" {
	interface Client {
		cooldowns?: CooldownPlugin
	}
}

export type CooldownTarget = Command | BaseMessageInteractiveComponent | Modal
export type CooldownPluginOptions = {
	/** Return false to ignore a normalized bot route. */
	routeFilter?: (route: RequestRoute) => boolean
	dynamicMessages?: (waitMs: number) => string
	devMessages?: (waitMs: number) => string
}

type CooldownInteraction =
	| CommandInteraction
	| BaseComponentInteraction
	| ModalInteraction

/** Automatic Discord cooldowns with optional per-user overrides. */
export class CooldownPlugin extends Plugin {
	readonly id = "cooldown"
	// Only a global limit is independent of the handler's next destination.
	private readonly botTargets = new Set<CooldownTarget>()
	private readonly timers = new Map<CooldownTarget, Map<string, number>>()
	private nextSweep = 0
	private context?: ReturnType<CooldownPlugin["createContext"]>
	private storage?: import("node:async_hooks").AsyncLocalStorage<RequestGuard>

	constructor(private readonly options: CooldownPluginOptions = {}) {
		super()
	}

	registerClient(client: Client) {
		if (this.context || client.cooldowns) {
			throw new Error("Register one CooldownPlugin instance per client")
		}
		client.cooldowns = this
		this.context = this.createContext()
		client.rest.useCooldownGuard(client.clientId, (route, waitMs) =>
			this.storage?.getStore()?.(route, waitMs)
		)
	}

	private async createContext() {
		try {
			const moduleName = "node:async_hooks"
			const { AsyncLocalStorage }: typeof import("node:async_hooks") =
				await import(moduleName)
			this.storage = new AsyncLocalStorage<RequestGuard>()
			return this.storage
		} catch {
			// Scope the interaction's REST client instead on runtimes without async hooks.
			return undefined
		}
	}

	/** @internal Called after the target's own precheck, never for autocomplete. */
	async prepare(
		target: CooldownTarget,
		interaction: CooldownInteraction,
		run: () => unknown
	) {
		if (target.cooldown !== undefined) {
			const wait = this.userWait(target, interaction.userId, target.cooldown)
			if (wait > 0)
				return this.block(interaction, wait, this.options.devMessages)
			return run
		}

		const client = interaction.client
		const globalWait = client.rest.globalWaitMs
		if (
			globalWait &&
			!this.options.routeFilter &&
			this.botTargets.has(target)
		) {
			return this.block(interaction, globalWait, this.options.dynamicMessages)
		}

		const context = await this.context
		return async () => {
			let blocked: Error | undefined
			let active = true
			let longestWait = 0
			const guard: RequestGuard = (route, waitMs) => {
				if (!active || this.options.routeFilter?.(route) === false) return
				this.botTargets.add(target)
				if (waitMs <= 0) return
				// Parallel requests can hit different buckets. Report once, using
				// the longest delay among the requests actually submitted.
				longestWait = Math.max(longestWait, waitMs)
				blocked ??= new Error("Discord request on cooldown")
				throw blocked
			}

			const inputs =
				"options" in interaction
					? interaction.options
					: "fields" in interaction
						? interaction.fields
						: undefined
			try {
				if (context) return await context.run(guard, run)
				const scoped: Client = Object.create(client)
				scoped.rest = client.rest.withRequestGuard(guard)
				interaction.client = scoped
				if (inputs) inputs.client = scoped
				return await run()
			} catch (error) {
				if (!blocked || error !== blocked) throw error
				return await this.block(
					interaction,
					longestWait,
					this.options.dynamicMessages
				)
			} finally {
				active = false
				if (!context) {
					interaction.client = client
					if (inputs) inputs.client = client
				}
			}
		}
	}

	private userWait(
		target: CooldownTarget,
		userId: string | undefined,
		ms: number
	) {
		if (!userId || !Number.isFinite(ms) || ms <= 0) return 0
		const now = Date.now()
		if (now >= this.nextSweep) {
			for (const [key, users] of this.timers) {
				for (const [id, until] of users) {
					if (until <= now) users.delete(id)
				}
				if (!users.size) this.timers.delete(key)
			}
			this.nextSweep = now + 60_000
		}
		const users = this.timers.get(target) ?? new Map<string, number>()
		const until = users.get(userId) ?? 0
		if (until > now) return until - now
		users.set(userId, now + ms)
		this.timers.set(target, users)
		return 0
	}

	private async block(
		interaction: CooldownInteraction,
		wait: number,
		message?: (ms: number) => string
	) {
		const content =
			message?.(wait) ?? `Try again in ${Math.ceil(wait / 1000)}s.`
		if (interaction._responded) {
			await interaction.followUp({ content, ephemeral: true })
		} else if (interaction._deferred) {
			await interaction.reply(content)
		} else {
			await interaction.reply({ content, ephemeral: true })
		}
		return false as const
	}

	private matches(target: CooldownTarget, ref?: CooldownTarget | string) {
		if (typeof ref !== "string") return !ref || ref === target
		return "customId" in target
			? target.customIdParser(target.customId).key === ref
			: target.name === ref
	}

	/** Forget which handlers use bot REST calls. Discord limits are unaffected. */
	clearFingerprints(target?: CooldownTarget | string) {
		for (const key of this.botTargets) {
			if (this.matches(key, target)) this.botTargets.delete(key)
		}
	}

	/** Clear developer-set timers for matching targets and/or a single user. */
	clearCooldowns(target?: CooldownTarget | string, userId?: string) {
		for (const [key, users] of this.timers) {
			if (!this.matches(key, target)) continue
			if (userId !== undefined) users.delete(userId)
			if (userId === undefined || !users.size) this.timers.delete(key)
		}
	}

	clearAll() {
		this.botTargets.clear()
		this.timers.clear()
	}
}
