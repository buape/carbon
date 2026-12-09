import {
	type APIComponentInContainer,
	type APIMessage,
	type APIReaction,
	type APIThreadChannel,
	type ChannelType,
	ComponentType,
	type MessageFlags,
	MessageReferenceType,
	type MessageType,
	type RESTPatchAPIChannelMessageJSONBody,
	type RESTPostAPIChannelMessageJSONBody,
	type RESTPostAPIChannelThreadsJSONBody,
	Routes
} from "discord-api-types/v10"
import { Base } from "../abstracts/Base.js"
import type { Client } from "../classes/Client.js"
import { Embed } from "../classes/Embed.js"
import { channelFactory } from "../functions/channelFactory.js"
import type {
	ApplicationId,
	BrandedAPIAttachment,
	BrandedAPIMessage,
	BrandedAPIMessageInteractionMetadata,
	BrandedAPIMessageReference,
	BrandedAPIStickerItem,
	BrandedDiscordIds,
	ChannelId,
	ChannelIdLike,
	EmojiId,
	IfPartial,
	MessageId,
	MessageIdLike,
	MessagePayload
} from "../types/index.js"
import { serializePayload } from "../utils/index.js"
import { GuildThreadChannel } from "./GuildThreadChannel.js"
import { Poll } from "./Poll.js"
import { Role } from "./Role.js"
import { User } from "./User.js"

export class Message<IsPartial extends boolean = false> extends Base {
	constructor(
		client: Client,
		rawDataOrIds: IsPartial extends true
			? { id: MessageIdLike; channelId?: ChannelIdLike }
			: APIMessage
	) {
		super(client)
		if (
			Object.keys(rawDataOrIds).length === 2 &&
			"id" in rawDataOrIds &&
			"channelId" in rawDataOrIds
		) {
			this.id = rawDataOrIds.id as MessageId
			this.channelId = (rawDataOrIds.channelId || "") as ChannelId
		} else {
			const data = rawDataOrIds as APIMessage
			this.id = data.id as MessageId
			this.channelId = data.channel_id as ChannelId
			this.setData(data)
		}
	}

	protected _rawData: APIMessage | null = null
	private setData(data: typeof this._rawData) {
		this._rawData = data
		if (!data) throw new Error("Cannot set data without having data... smh")
		void this.client.cache.messages.set(`${data.channel_id}:${data.id}`, data)
		void this.client.cache.users.set(data.author.id, data.author)
	}

	/**
	 * The raw Discord API data for this message
	 */
	get rawData(): Readonly<BrandedAPIMessage> {
		if (!this._rawData)
			throw new Error(
				"Cannot access rawData on partial Message. Use fetch() to populate data."
			)
		return this._rawData as BrandedAPIMessage
	}

	/**
	 * The ID of the message
	 */
	readonly id: MessageId

	/**
	 * The ID of the channel the message is in
	 */
	readonly channelId: ChannelId

	/**
	 * Whether the message is a partial message (meaning it does not have all the data).
	 * If this is true, you should use {@link Message.fetch} to get the full data of the message.
	 */
	get partial(): IsPartial {
		return (this._rawData === null) as never
	}

	/**
	 * If this message is a response to an interaction, this is the ID of the interaction's application
	 */
	get applicationId(): IfPartial<IsPartial, ApplicationId | undefined> {
		if (!this._rawData) return undefined as never
		return this._rawData.application_id as never
	}

	/**
	 * The attachments of the message
	 */
	get attachments(): IfPartial<IsPartial, BrandedAPIAttachment[]> {
		if (!this._rawData) return undefined as never
		return (this._rawData.attachments ?? []) as BrandedAPIAttachment[]
	}

	/**
	 * The components of the message
	 */
	get components(): IfPartial<
		IsPartial,
		NonNullable<APIMessage["components"]>
	> {
		if (!this._rawData) return undefined as never
		return this._rawData.components ?? []
	}

	/**
	 * The content of the message
	 */
	get content(): IfPartial<IsPartial, string> {
		if (!this._rawData) return undefined as never
		return this._rawData.content ?? ""
	}

	get embeds(): IfPartial<IsPartial, Embed[]> {
		if (!this._rawData) return undefined as never
		if (!this._rawData?.embeds) return []
		return this._rawData.embeds.map((embed) => new Embed(embed))
	}

	/**
	 * If this message was edited, this is the timestamp of the edit
	 */
	get editedTimestamp(): IfPartial<IsPartial, string | null> {
		if (!this._rawData) return undefined as never
		return this._rawData.edited_timestamp as never
	}

	/**
	 * The flags of the message
	 */
	get flags(): IfPartial<IsPartial, MessageFlags> {
		if (!this._rawData) return undefined as never
		return this._rawData.flags as never
	}

	/**
	 * The interaction metadata of the message
	 */
	get interactionMetadata(): IfPartial<
		IsPartial,
		BrandedAPIMessageInteractionMetadata | undefined
	> {
		if (!this._rawData) return undefined as never
		return this._rawData
			.interaction_metadata as BrandedAPIMessageInteractionMetadata
	}

	/**
	 * Whether the message mentions everyone
	 */
	get mentionedEveryone(): IfPartial<IsPartial, boolean> {
		if (!this._rawData) return undefined as never
		return this._rawData.mention_everyone
	}

	/**
	 * The users mentioned in the message
	 */
	get mentionedUsers(): IfPartial<IsPartial, User[]> {
		if (!this._rawData) return undefined as never
		if (!this._rawData?.mentions) return []
		return this._rawData.mentions.map(
			(mention) => new User(this.client, mention)
		)
	}

	/**
	 * The roles mentioned in the message
	 */
	get mentionedRoles(): IfPartial<IsPartial, Role<true>[]> {
		if (!this._rawData) return undefined as never
		if (!this._rawData?.mention_roles) return []
		return this._rawData.mention_roles.map(
			(mention) => new Role<true>(this.client, mention)
		)
	}

	/**
	 * The data about the referenced message. You can use {@link Message.referencedMessage} to get the referenced message itself.
	 */
	get messageReference(): IfPartial<
		IsPartial,
		BrandedAPIMessageReference | undefined
	> {
		if (!this._rawData) return undefined as never
		return this._rawData.message_reference as BrandedAPIMessageReference
	}

	/**
	 * The referenced message itself
	 */
	get referencedMessage(): IfPartial<IsPartial, Message | null> {
		if (!this._rawData?.referenced_message) return null as never
		return new Message(this.client, this._rawData?.referenced_message)
	}

	/**
	 * Whether the message is pinned
	 */
	get pinned(): IfPartial<IsPartial, boolean> {
		if (!this._rawData) return undefined as never
		return this._rawData.pinned
	}

	/**
	 * The poll contained in the message
	 */
	get poll(): IfPartial<IsPartial, Poll | undefined> {
		if (!this._rawData?.poll) return undefined as never
		return new Poll(this.client, {
			channelId: this.channelId,
			messageId: this.id,
			data: this._rawData.poll
		})
	}

	/**
	 * The approximate position of the message in the channel
	 */
	get position(): IfPartial<IsPartial, number | undefined> {
		if (!this._rawData) return undefined as never
		return this._rawData.position
	}

	/**
	 * The reactions on the message
	 */
	get reactions(): IfPartial<
		IsPartial,
		BrandedDiscordIds<APIReaction, EmojiId>[]
	> {
		if (!this._rawData) return undefined as never
		return (this._rawData.reactions ?? []) as BrandedDiscordIds<
			APIReaction,
			EmojiId
		>[]
	}

	/**
	 * The stickers in the message
	 */
	get stickers(): IfPartial<IsPartial, BrandedAPIStickerItem[]> {
		if (!this._rawData) return undefined as never
		return (this._rawData.sticker_items ?? []) as BrandedAPIStickerItem[]
	}

	/**
	 * The timestamp of the original message
	 */
	get timestamp(): IfPartial<IsPartial, string> {
		if (!this._rawData) return undefined as never
		return this._rawData.timestamp
	}

	/**
	 * Whether the message is a TTS message
	 */
	get tts(): IfPartial<IsPartial, boolean> {
		if (!this._rawData) return undefined as never
		return this._rawData.tts
	}

	/**
	 * The type of the message
	 */
	get type(): IfPartial<IsPartial, MessageType> {
		if (!this._rawData) return undefined as never
		return this._rawData.type
	}

	/**
	 * Get the author of the message
	 */
	get author(): IfPartial<IsPartial, User | null> {
		if (!this._rawData) return null as never
		if (this._rawData?.webhook_id) return null as never // TODO: Add webhook user
		return new User(this.client, this._rawData.author)
	}

	/**
	 * Get the thread associated with this message, if there is one
	 */
	get thread(): IfPartial<
		IsPartial,
		GuildThreadChannel<
			ChannelType.PublicThread | ChannelType.AnnouncementThread
		> | null
	> {
		if (!this.rawData) return null as never
		if (!this._rawData?.thread) return null
		return channelFactory(
			this.client,
			this._rawData?.thread
		) as GuildThreadChannel<
			ChannelType.PublicThread | ChannelType.AnnouncementThread
		>
	}

	/**
	 * Fetch updated data for this message.
	 * If cached data exists, this uses it unless force is true.
	 * @param force Whether to bypass cache and request fresh data from Discord
	 * @returns A Promise that resolves to a non-partial Message
	 */
	async fetch(force: boolean = false): Promise<Message<false>> {
		if (!this.channelId)
			throw new Error("Cannot fetch message without channel ID")

		const cached = force
			? undefined
			: await this.client.cache.messages.get(`${this.channelId}:${this.id}`)
		if (cached) {
			this.setData(cached)
			return this as Message<false>
		}

		const newData = (await this.client.rest.get(
			Routes.channelMessage(this.channelId, this.id)
		)) as APIMessage
		if (!newData) throw new Error(`Message ${this.id} not found`)

		this.setData(newData)

		return this as Message<false>
	}

	/**
	 * Delete this message from Discord
	 */
	async delete() {
		if (!this.channelId)
			throw new Error("Cannot delete message without channel ID")
		await this.client.rest.delete(
			Routes.channelMessage(this.channelId, this.id)
		)
		await this.client.cache.messages.delete(`${this.channelId}:${this.id}`)
	}

	/**
	 * Get the channel the message was sent in
	 * @param force Whether to bypass cache and request fresh data from Discord
	 */
	async fetchChannel(force: boolean = false) {
		if (!this.channelId)
			throw new Error("Cannot fetch channel without channel ID")

		return this.client.fetchChannel(this.channelId, force)
	}

	/**
	 * Pin this message
	 */
	async pin() {
		if (!this.channelId)
			throw new Error("Cannot pin message without channel ID")
		await this.client.rest.put(
			Routes.channelMessagesPin(this.channelId, this.id)
		)
	}

	/**
	 * Unpin this message
	 */
	async unpin() {
		if (!this.channelId)
			throw new Error("Cannot unpin message without channel ID")
		await this.client.rest.delete(
			Routes.channelMessagesPin(this.channelId, this.id)
		)
	}

	/**
	 * Start a thread with this message as the associated start message.
	 * If you want to start a thread without a start message, use {@link BaseGuildTextChannel.startThread}
	 */
	async startThread(data: RESTPostAPIChannelThreadsJSONBody) {
		if (!this.channelId)
			throw new Error("Cannot start thread without channel ID")
		const thread = (await this.client.rest.post(
			Routes.threads(this.channelId, this.id),
			{
				body: { ...data }
			}
		)) as APIThreadChannel
		return new GuildThreadChannel(this.client, thread)
	}

	/**
	 * Edit this message
	 * @param data - The data to edit the message with
	 * @returns A Promise that resolves to the edited message
	 */
	async edit(data: MessagePayload): Promise<Message> {
		if (!this.channelId)
			throw new Error("Cannot edit message without channel ID")
		const serialized = serializePayload(data)
		const newMessage = (await this.client.rest.patch(
			Routes.channelMessage(this.channelId, this.id),
			{
				body: {
					...serialized
				} satisfies RESTPatchAPIChannelMessageJSONBody
			}
		)) as APIMessage
		this.setData(newMessage)
		return this as Message
	}

	/**
	 * Forward this message to a different channel
	 * @param channelId - The ID of the channel to forward the message to
	 * @returns A Promise that resolves to the forwarded message
	 */
	async forward(channelId: ChannelIdLike): Promise<Message> {
		if (!this.channelId)
			throw new Error("Cannot forward message without channel ID")
		const channel = await this.client.fetchChannel(channelId)
		if (!channel) throw new Error(`Channel ${channelId} not found`)
		if (!("send" in channel))
			throw new Error(`Cannot forward message to channel ${channelId}`)
		const message = (await this.client.rest.post(
			Routes.channelMessages(channelId),
			{
				body: {
					message_reference: {
						type: MessageReferenceType.Forward,
						message_id: this.id,
						channel_id: this.channelId
					}
				} satisfies RESTPostAPIChannelMessageJSONBody
			}
		)) as APIMessage
		return new Message(this.client, message)
	}

	/**
	 * Reply to this message
	 * @param data - The data to reply with
	 * @returns A Promise that resolves to the replied message
	 */
	async reply(data: MessagePayload): Promise<Message> {
		if (!this.channelId)
			throw new Error("Cannot reply to message without channel ID")
		const serialized = serializePayload(data)
		const message = (await this.client.rest.post(
			Routes.channelMessages(this.channelId),
			{
				body: {
					...serialized,
					message_reference: {
						type: MessageReferenceType.Default,
						message_id: this.id
					}
				} satisfies RESTPostAPIChannelMessageJSONBody
			}
		)) as APIMessage
		return new Message(this.client, message)
	}

	/**
	 * Disable all buttons on the message except for link buttons
	 */
	async disableAllButtons() {
		if (!this._rawData) return
		if (!this._rawData.components) return
		const patched = (await this.client.rest.patch(
			Routes.channelMessage(this.channelId, this.id),
			{
				body: {
					...this._rawData,
					components:
						this._rawData.components?.map((component) => {
							const disable = (component: APIComponentInContainer) => {
								if (component.type === ComponentType.ActionRow) {
									return {
										...component,
										components: component.components.map((c) => ({
											...c,
											...("disabled" in c ? { disabled: true } : {})
										}))
									}
								}
								if (component.type === ComponentType.Section) {
									return {
										...component,
										accessory:
											"disabled" in component.accessory
												? { ...component.accessory, disabled: true }
												: component.accessory
									}
								}
								// SECTION_V2: leading/trailing accessories may be buttons
								if ((component as { type: number }).type === 29) {
									const section = component as unknown as {
										type: 29
										leading_accessory?: { disabled?: boolean }
										trailing_accessory?: { disabled?: boolean }
									}
									return {
										...component,
										...(section.leading_accessory &&
										"disabled" in section.leading_accessory
											? {
													leading_accessory: {
														...section.leading_accessory,
														disabled: true
													}
												}
											: {}),
										...(section.trailing_accessory &&
										"disabled" in section.trailing_accessory
											? {
													trailing_accessory: {
														...section.trailing_accessory,
														disabled: true
													}
												}
											: {})
									} as typeof component
								}
								return component
							}
							if (component.type === ComponentType.Container) {
								return {
									...component,
									components: component.components.map((c) => disable(c))
								}
							}
							return disable(component)
						}) ?? []
				} satisfies RESTPatchAPIChannelMessageJSONBody
			}
		)) as APIMessage
		this.setData(patched)
	}
}
