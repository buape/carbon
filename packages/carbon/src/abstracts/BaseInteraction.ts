import {
	type APIInteraction,
	type APIMenuActionItemInteraction,
	InteractionResponseType,
	type InteractionType,
	MessageFlags,
	type RESTPatchAPIWebhookWithTokenMessageResult,
	type RESTPostAPIInteractionCallbackJSONBody,
	type RESTPostAPIInteractionCallbackWithResponseResult,
	type RESTPostAPIInteractionFollowupJSONBody,
	Routes
} from "discord-api-types/v10"
import type { Client } from "../classes/Client.js"
import { Collapsible } from "../classes/components/Collapsible.js"
import { Container } from "../classes/components/Container.js"
import { Row } from "../classes/components/Row.js"
import { Section } from "../classes/components/Section.js"
import { Embed } from "../classes/Embed.js"
import type { Modal } from "../classes/Modal.js"
import { channelFactory } from "../functions/channelFactory.js"
import { Guild } from "../structures/Guild.js"
import { GuildMember } from "../structures/GuildMember.js"
import { Message } from "../structures/Message.js"
import { User } from "../structures/User.js"
import type {
	APIMessageComponentInteractionData2 as APIMessageComponentInteractionData,
	APIModalInteractionResponseCallbackData2,
	BrandedAPIInteraction,
	InteractionId,
	MessagePayload,
	TopLevelComponents,
	UserId
} from "../types/index.js"
import { serializePayload } from "../utils/index.js"
import { Base } from "./Base.js"
import { BaseMessageInteractiveComponent } from "./BaseMessageInteractiveComponent.js"

export type InteractionDefaults = {
	ephemeral?: boolean
}

/**
 * This is the base type interaction, all interaction types extend from this
 */
export abstract class BaseInteraction<
	T extends APIInteraction | APIMenuActionItemInteraction
> extends Base {
	/**
	 * The type of interaction
	 */
	type: InteractionType
	/**
	 * The internal raw data of the interaction
	 */
	protected _rawData: T

	/**
	 * The raw Discord API data for this interaction
	 */
	get rawData(): Readonly<BrandedAPIInteraction<T>> {
		return this._rawData as T & BrandedAPIInteraction<T>
	}
	/**
	 * The user who sent the interaction
	 */
	userId: UserId | undefined

	/**
	 * Whether the interaction is deferred already
	 * @internal
	 */
	_deferred = false

	/** An initial response or message update was sent; use follow-ups for new messages. @internal */
	_responded = false

	private defaultEphemeral = false

	constructor(client: Client, data: T, defaults: InteractionDefaults) {
		super(client)
		this._rawData = data
		this.type = data.type
		this.userId = (this._rawData.user?.id ||
			this._rawData.member?.user.id ||
			undefined) as UserId | undefined
		if (defaults.ephemeral) this.defaultEphemeral = defaults.ephemeral
	}

	get embeds(): Embed[] | null {
		if (!this._rawData.message) return null
		return this._rawData.message.embeds.map((embed) => new Embed(embed))
	}

	get message(): Message | null {
		if (!this._rawData.message) return null
		return new Message(this.client, this._rawData.message)
	}

	get guild(): Guild<true> | null {
		if (!this._rawData.guild_id) return null
		return new Guild<true>(this.client, this._rawData.guild_id)
	}

	get user(): User | null {
		if (this._rawData.user) return new User(this.client, this._rawData.user)
		if (this._rawData.member)
			return new User(this.client, this._rawData.member.user)
		return null
	}

	get channel() {
		if (!this._rawData.channel) return null
		return channelFactory(this.client, this._rawData.channel, true)
	}

	get member() {
		if (!this._rawData.member) return null
		if (!this.guild) return null
		return new GuildMember(this.client, this._rawData.member, this.guild)
	}

	/**
	 * @internal
	 * Automatically register components found in a message payload when sending the message.
	 */
	protected _internalAutoRegisterComponentsOnSend(data: MessagePayload) {
		if (typeof data !== "string" && data.components) {
			this._internalRegisterComponentsOnSend(data.components)
		}
	}

	/**
	 * @internal
	 * Register components found in a message payload when sending the message.
	 */
	private _internalRegisterComponentsOnSend(components: TopLevelComponents[]) {
		for (const component of components) {
			if (component instanceof Row) {
				for (const childComponent of component.components) {
					if (childComponent instanceof BaseMessageInteractiveComponent) {
						const key = childComponent.customIdParser(
							childComponent.customId
						).key
						if (
							!this.client.componentHandler.hasComponentWithKey(
								key,
								childComponent.type
							)
						) {
							this.client.componentHandler.registerComponent(childComponent)
						}
					}
				}
			} else if (component instanceof Section) {
				if (component.accessory instanceof BaseMessageInteractiveComponent) {
					const key = component.accessory.customIdParser(
						component.accessory.customId
					).key
					if (
						!this.client.componentHandler.hasComponentWithKey(
							key,
							component.accessory.type
						)
					) {
						this.client.componentHandler.registerComponent(component.accessory)
					}
				}
			} else if (component instanceof Container) {
				this._internalRegisterComponentsOnSend(component.components)
			} else if (component instanceof Collapsible) {
				for (const item of component.items) {
					this._internalRegisterComponentsOnSend(item.components)
				}
			}
		}
	}

	/**
	 * Reply to an interaction.
	 * If the interaction is deferred, this will edit the original response.
	 * @param data The message data to send
	 */
	async reply(data: MessagePayload, overrideAutoRegister = false) {
		const serialized = serializePayload(data, this.defaultEphemeral)

		// Auto-register any components in the message
		if (!overrideAutoRegister) this._internalAutoRegisterComponentsOnSend(data)

		if (this._deferred) {
			this.client.options?.testHooks?.emit?.({
				type: "interaction:response",
				kind: "edit-original",
				interactionId: this._rawData.id as InteractionId,
				body: serialized
			})
			const message = (await this.client.rest.patch(
				Routes.webhookMessage(
					this.client.clientId,
					this._rawData.token,
					"@original"
				),
				{
					body: serialized
				}
			)) as RESTPatchAPIWebhookWithTokenMessageResult
			this._responded = true
			return new Message(this.client, message)
		}
		const body = {
			type: InteractionResponseType.ChannelMessageWithSource,
			data: serialized
		} satisfies RESTPostAPIInteractionCallbackJSONBody
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "reply",
			interactionId: this._rawData.id as InteractionId,
			body
		})
		const done = (await this.client.rest.post(
			Routes.interactionCallback(this._rawData.id, this._rawData.token),
			{
				body
			},
			{
				with_response: true
			}
		)) as RESTPostAPIInteractionCallbackWithResponseResult
		this._responded = true
		if (!done.resource?.message)
			throw new Error(
				`No resource returned for message from interaction callback: ${done.resource}`
			)
		return new Message(this.client, done.resource.message)
	}

	/**
	 * Set the default ephemeral value for this interaction
	 * @internal
	 */
	setDefaultEphemeral(ephemeral: boolean) {
		this.defaultEphemeral = ephemeral
	}

	/**
	 * Defer the interaction response. This is used automatically by commands that are set to defer.
	 * If the interaction is already deferred, this will do nothing.
	 * @internal
	 */
	async defer({ ephemeral = false } = {}) {
		if (this._deferred) return
		this._deferred = true
		const body = {
			type: InteractionResponseType.DeferredChannelMessageWithSource,
			data: {
				flags:
					ephemeral || this.defaultEphemeral
						? MessageFlags.Ephemeral
						: undefined
			}
		} satisfies RESTPostAPIInteractionCallbackJSONBody
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "defer",
			interactionId: this._rawData.id as InteractionId,
			body
		})
		await this.client.rest.post(
			Routes.interactionCallback(this._rawData.id, this._rawData.token),
			{
				body
			}
		)
	}

	/**
	 * Show a modal to the user
	 * This can only be used if the interaction is not deferred
	 */
	async showModal(modal: Modal) {
		if (this._deferred)
			throw new Error("You cannot defer an interaction that shows a modal")

		const key = modal.customIdParser(modal.customId).key
		const existingModal = this.client.modalHandler.modals.find(
			(m) => m.customIdParser(m.customId).key === key
		)
		if (!existingModal) {
			this.client.modalHandler.registerModal(modal)
		}

		const body = {
			type: InteractionResponseType.Modal,
			data: modal.serialize()
		} satisfies
			| RESTPostAPIInteractionCallbackJSONBody
			| {
					type: InteractionResponseType.Modal
					data: APIModalInteractionResponseCallbackData2
			  }
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "modal",
			interactionId: this._rawData.id as InteractionId,
			body
		})
		await this.client.rest.post(
			Routes.interactionCallback(this._rawData.id, this._rawData.token),
			{
				body
			}
		)
		this._responded = true
	}

	/**
	 * Send a followup message to the interaction
	 */
	async followUp(reply: MessagePayload) {
		const serialized = serializePayload(reply)

		// Auto-register any components in the message
		this._internalAutoRegisterComponentsOnSend(reply)

		const body = {
			...serialized
		} satisfies RESTPostAPIInteractionFollowupJSONBody
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "followup",
			interactionId: this._rawData.id as InteractionId,
			body
		})
		await this.client.rest.post(
			Routes.webhook(this.client.clientId, this._rawData.token),
			{
				body
			}
		)
	}

	/**
	 * This function will reply to the interaction and wait for a component to be pressed.
	 * Any components passed in the message will not have run() functions called and
	 * will only trigger the interaction.acknowledge() function.
	 * This function will also return a promise that resolves
	 * to the custom ID of the component that was pressed.
	 *
	 * @param data The message data to send
	 * @param timeout After this many milliseconds, the promise will resolve to null
	 */
	async replyAndWaitForComponent(
		data: MessagePayload,
		timeout = 300000
	): Promise<
		| {
				/**
				 * Whether the interaction was successful
				 */
				success: true
				/**
				 * The custom ID of the component that was pressed
				 */
				customId: string
				/**
				 * The message object returned by the interaction reply
				 */
				message: Message<false>
				/**
				 * If this is a select menu, this will be the values of the selected options
				 */
				values?: string[]
		  }
		| {
				/**
				 * Whether the interaction was successful
				 */
				success: false
				/**
				 * The message object returned by the interaction reply
				 */
				message: Message<false>
				/**
				 * The reason the interaction failed
				 */
				reason: "timed out"
		  }
	> {
		const message = await this.reply(data, true)

		const id: `${string}-${string}` = `${message.id}-${message.channelId}`

		return new Promise((resolve) => {
			const timer = setTimeout(() => {
				this.client.componentHandler.oneOffComponents.delete(id)
				resolve({ success: false, message, reason: "timed out" })
			}, timeout)
			this.client.componentHandler.oneOffComponents.set(id, {
				resolve: (data: APIMessageComponentInteractionData) => {
					clearTimeout(timer)
					this.client.componentHandler.oneOffComponents.delete(id)
					resolve({
						success: true,
						customId: data.custom_id,
						message,
						values: "values" in data ? data.values : undefined
					})
				}
			})
		})
	}

	/**
	 * This function will edit to the interaction and wait for a component to be pressed.
	 * Any components passed in the message will not have run() functions called and
	 * will only trigger the interaction.acknowledge() function.
	 * This function will also return a promise that resolves
	 * to the custom ID of the component that was pressed.
	 *
	 * @param data The message data to send
	 * @param message The message to edit (defaults to the interaction's original message)
	 * @param {number} [timeout=300000] After this many milliseconds, the promise will resolve to null
	 *
	 * @returns The component result, or null for a missing message.
	 */
	async editAndWaitForComponent(
		data: MessagePayload,
		message?: Message,
		timeout = 300000
	): Promise<
		| {
				/**
				 * Whether the interaction was successful
				 */
				success: true
				/**
				 * The custom ID of the component that was pressed
				 */
				customId: string
				/**
				 * The message object returned by the interaction reply
				 */
				message: Message<false>
				/**
				 * If this is a select menu, this will be the values of the selected options
				 */
				values?: string[]
		  }
		| {
				/**
				 * Whether the interaction was successful
				 */
				success: false
				/**
				 * The message object returned by the interaction reply
				 */
				message: Message<false>
				/**
				 * The reason the interaction failed
				 */
				reason: "timed out"
		  }
		| null
	> {
		const editedMessage = message
			? await message.edit(data)
			: await this.message?.edit(data)

		if (!editedMessage) return null

		const id: `${string}-${string}` = `${editedMessage.id}-${editedMessage.channelId}`

		return new Promise((resolve) => {
			const timer = setTimeout(() => {
				this.client.componentHandler.oneOffComponents.delete(id)
				resolve({ success: false, message: editedMessage, reason: "timed out" })
			}, timeout)
			this.client.componentHandler.oneOffComponents.set(id, {
				resolve: (data: APIMessageComponentInteractionData) => {
					clearTimeout(timer)
					this.client.componentHandler.oneOffComponents.delete(id)
					resolve({
						success: true,
						customId: data.custom_id,
						message: editedMessage,
						values: "values" in data ? data.values : undefined
					})
				}
			})
		})
	}
}
