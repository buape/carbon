import {
	type APIMenuActionItemInteraction,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentSelectMenuInteraction,
	ComponentType,
	InteractionResponseType,
	type RESTPostAPIInteractionCallbackJSONBody,
	Routes
} from "discord-api-types/v10"
import { Base } from "../abstracts/Base.js"
import type { BaseComponentInteraction } from "../abstracts/BaseComponentInteraction.js"
import type { BaseMessageInteractiveComponent } from "../abstracts/BaseMessageInteractiveComponent.js"
import { Button } from "../classes/components/Button.js"
import { ChannelSelectMenu } from "../classes/components/ChannelSelectMenu.js"
import { MentionableSelectMenu } from "../classes/components/MentionableSelectMenu.js"
import {
	LinkMenuActionItem,
	MenuActionItem
} from "../classes/components/MenuActionItem.js"
import { OverflowMenu } from "../classes/components/OverflowMenu.js"
import { RoleSelectMenu } from "../classes/components/RoleSelectMenu.js"
import { StringSelectMenu } from "../classes/components/StringSelectMenu.js"
import { UserSelectMenu } from "../classes/components/UserSelectMenu.js"
import type {
	APIMessageComponentInteraction2 as APIMessageComponentInteraction,
	APIMessageComponentInteractionData2 as APIMessageComponentInteractionData
} from "../types/index.js"
import { defaultLogger } from "../utils/logger.js"
import { ButtonInteraction } from "./ButtonInteraction.js"
import { ChannelSelectMenuInteraction } from "./ChannelSelectMenuInteraction.js"
import { MentionableSelectMenuInteraction } from "./MentionableSelectMenuInteraction.js"
import { MenuActionItemInteraction } from "./MenuActionItemInteraction.js"
import { RoleSelectMenuInteraction } from "./RoleSelectMenuInteraction.js"
import { StringSelectMenuInteraction } from "./StringSelectMenuInteraction.js"
import { UserSelectMenuInteraction } from "./UserSelectMenuInteraction.js"

const messageComponentTypes = [
	ComponentType.Button,
	ComponentType.StringSelect,
	ComponentType.UserSelect,
	ComponentType.RoleSelect,
	ComponentType.MentionableSelect,
	ComponentType.ChannelSelect,
	26 // TODO: ComponentType.MenuActionItem
] as const satisfies readonly (ComponentType | 26)[]

/**
 * Simple LRU (Least Recently Used) cache implementation
 * Automatically evicts least recently used items when capacity is reached
 */
class LRUCache<K, V> {
	private cache: Map<K, V>
	private readonly maxSize: number

	constructor(maxSize = 10000) {
		this.cache = new Map()
		this.maxSize = maxSize
	}

	/**
	 * Get a value from the cache
	 * @param key The key to retrieve
	 * @returns The value if found, undefined otherwise
	 */
	get(key: K): V | undefined {
		const value = this.cache.get(key)
		if (value !== undefined) {
			// Move to end (most recently used)
			this.cache.delete(key)
			this.cache.set(key, value)
		}
		return value
	}

	/**
	 * Set a value in the cache
	 * @param key The key to set
	 * @param value The value to store
	 */
	set(key: K, value: V): void {
		// Delete if exists to reinsert at end
		this.cache.delete(key)

		// Evict least recently used if at capacity
		if (this.cache.size >= this.maxSize) {
			const firstKey = this.cache.keys().next().value
			if (firstKey !== undefined) {
				this.cache.delete(firstKey)
			}
		}

		this.cache.set(key, value)
	}

	/**
	 * Check if a key exists in the cache
	 * @param key The key to check
	 * @returns true if the key exists
	 */
	has(key: K): boolean {
		return this.cache.has(key)
	}

	/**
	 * Delete a key and return whether it was present.
	 * @param key The key to delete
	 */
	delete(key: K): boolean {
		return this.cache.delete(key)
	}

	/**
	 * Get the current size of the cache
	 */
	get size(): number {
		return this.cache.size
	}

	/**
	 * Get all values in the cache
	 */
	values(): IterableIterator<V> {
		return this.cache.values()
	}

	/**
	 * Clear all entries from the cache
	 */
	clear(): void {
		this.cache.clear()
	}
}

export class ComponentHandler extends Base {
	private componentCache = new LRUCache<
		string,
		BaseMessageInteractiveComponent
	>(10000)
	private componentParsersByType = new Map<
		ComponentType | 25 | 26,
		Set<BaseMessageInteractiveComponent["customIdParser"]>
	>()

	oneOffComponents: Map<
		`${string}-${string}`,
		{
			resolve: (data: APIMessageComponentInteractionData) => void
		}
	> = new Map()

	private getComponentCacheKey(
		key: string,
		componentType: ComponentType | 25 | 26
	): string {
		return `${componentType}:${key}`
	}

	registerComponent(component: BaseMessageInteractiveComponent) {
		if (component instanceof OverflowMenu) {
			for (const group of component.groups) {
				for (const item of group.components) this.registerComponent(item)
			}
			return
		}
		if (component instanceof LinkMenuActionItem) return
		const componentKey = component.customIdParser(component.customId).key
		const cacheKey = this.getComponentCacheKey(componentKey, component.type)
		const parsers = this.componentParsersByType.get(component.type) ?? new Set()
		parsers.add(component.customIdParser)
		this.componentParsersByType.set(component.type, parsers)
		if (!this.componentCache.has(cacheKey)) {
			this.componentCache.set(cacheKey, component)
			this.client.options?.testHooks?.emit?.({
				type: "component:registered",
				customId: component.customId,
				componentType: component.type
			})
		}
	}

	hasComponentWithKey(
		key: string,
		componentType?: ComponentType | 25 | 26
	): boolean {
		if (componentType !== undefined) {
			return this.componentCache.has(
				this.getComponentCacheKey(key, componentType)
			)
		}

		return messageComponentTypes.some((type) =>
			this.componentCache.has(this.getComponentCacheKey(key, type))
		)
	}

	findComponent(
		customId: string,
		componentType: ComponentType | 25 | 26
	): BaseMessageInteractiveComponent | undefined {
		const parsers = this.componentParsersByType.get(componentType)
		if (parsers) {
			for (const parser of parsers) {
				const interactionKey = parser(customId).key
				const exactComponent = this.componentCache.get(
					this.getComponentCacheKey(interactionKey, componentType)
				)
				if (exactComponent?.customIdParser === parser) return exactComponent
			}
		}

		return this.componentCache.get(
			this.getComponentCacheKey("*", componentType)
		)
	}

	private async runComponent(
		component: BaseMessageInteractiveComponent,
		interaction: BaseComponentInteraction,
		parsed: ReturnType<BaseMessageInteractiveComponent["customIdParser"]>
	): Promise<void> {
		if ((await component.preCheck(interaction, parsed.data)) !== true) return

		const run = () => component.run(interaction, parsed.data)
		const execute = this.client.cooldowns
			? await this.client.cooldowns.prepare(component, interaction, run)
			: run
		if (!execute) return

		if (typeof component.ephemeral === "function") {
			interaction.setDefaultEphemeral(component.ephemeral(interaction))
		}

		const shouldDefer =
			typeof component.defer === "function"
				? component.defer(interaction)
				: component.defer

		if (shouldDefer) await interaction.defer()
		await execute()
	}
	async handleInteraction(data: APIMessageComponentInteraction) {
		return this.client.instrumentation
			? await this.client.instrumentation.run(
					"discord.interaction.component",
					{ "discord.component.type": data.data.component_type },
					() => this.handleInteractionInternal(data)
				)
			: await this.handleInteractionInternal(data)
	}

	private async handleInteractionInternal(
		data: APIMessageComponentInteraction
	) {
		try {
			if (
				!messageComponentTypes.some((type) => type === data.data.component_type)
			) {
				return
			}

			const oneOffComponent = this.oneOffComponents.get(
				`${data.message.id}-${data.message.channel_id}`
			)

			if (oneOffComponent) {
				oneOffComponent.resolve(data.data)
				this.oneOffComponents.delete(
					`${data.message.id}-${data.message.channel_id}`
				)
				await this.client.rest
					.post(Routes.interactionCallback(data.id, data.token), {
						body: {
							type: InteractionResponseType.DeferredMessageUpdate
						} as RESTPostAPIInteractionCallbackJSONBody
					})
					.catch(() => {
						this.client.logger.warn(
							`Failed to acknowledge one-off component interaction for message ${data.message.id}`
						)
					})
				return
			}

			const component = this.findComponent(
				data.data.custom_id,
				data.data.component_type
			)

			if (!component) {
				throw new Error(
					`Unknown component with type ${data.data.component_type} and custom ID ${data.data.custom_id} was received, did you forget to register the component? See https://carbon.buape.com/concepts/component-registration for more information.`
				)
			}

			const parsed = component.customIdParser(data.data.custom_id)
			const interactionOptions = {
				ephemeral:
					typeof component.ephemeral === "function"
						? false
						: component.ephemeral
			}

			if (component instanceof Button) {
				await this.runComponent(
					component,
					new ButtonInteraction(
						this.client,
						data as APIMessageComponentButtonInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof MenuActionItem) {
				await this.runComponent(
					component,
					new MenuActionItemInteraction(
						this.client,
						data as APIMenuActionItemInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof RoleSelectMenu) {
				await this.runComponent(
					component,
					new RoleSelectMenuInteraction(
						this.client,
						data as APIMessageComponentSelectMenuInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof ChannelSelectMenu) {
				await this.runComponent(
					component,
					new ChannelSelectMenuInteraction(
						this.client,
						data as APIMessageComponentSelectMenuInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof MentionableSelectMenu) {
				await this.runComponent(
					component,
					new MentionableSelectMenuInteraction(
						this.client,
						data as APIMessageComponentSelectMenuInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof StringSelectMenu) {
				await this.runComponent(
					component,
					new StringSelectMenuInteraction(
						this.client,
						data as APIMessageComponentSelectMenuInteraction,
						interactionOptions
					),
					parsed
				)
			} else if (component instanceof UserSelectMenu) {
				await this.runComponent(
					component,
					new UserSelectMenuInteraction(
						this.client,
						data as APIMessageComponentSelectMenuInteraction,
						interactionOptions
					),
					parsed
				)
			} else {
				throw new Error(
					`Unknown component with type ${data.data.component_type} and custom ID ${data.data.custom_id}`
				)
			}
		} catch (error: unknown) {
			this.client.instrumentation?.emit("carbon.interaction.handler.error", {
				handler: "component"
			})
			this.client.options?.testHooks?.emit?.({
				type: "handler:error",
				handler: "component",
				error
			})
			if (this.client.options?.testHooks?.throwHandlerErrors === false) {
				;(this.client.logger ?? defaultLogger).error(error)
				return
			}
			throw error
		}
	}
}
