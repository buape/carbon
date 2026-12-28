import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { GuildMember } from "../../structures/GuildMember.js"
import { Message } from "../../structures/Message.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class MessageCreateListener extends BaseListener<
	typeof ListenerEvent.MessageCreate
> {
	readonly type = ListenerEvent.MessageCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const member =
			guild && data.member
				? new GuildMember<false, true>(
						client,
						{
							...data.member,
							user: data.author
						},
						guild
					)
				: undefined
		const author = new User(client, data.author)
		const message = new Message(client, data)
		return {
			...data,
			guild,
			member,
			author,
			message,
			rawMessage: data,
			rawMember: data.member,
			rawAuthor: data.author
		}
	}
}

export abstract class MessageDeleteListener extends BaseListener<
	typeof ListenerEvent.MessageDelete
> {
	readonly type = ListenerEvent.MessageDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const message = new Message<true>(client, {
			id: data.id,
			channelId: data.channel_id
		})
		return {
			guild,
			message,
			...data
		}
	}
}

export abstract class MessageDeleteBulkListener extends BaseListener<
	typeof ListenerEvent.MessageDeleteBulk
> {
	readonly type = ListenerEvent.MessageDeleteBulk
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const messages = data.ids.map(
			(id) =>
				new Message<true>(client, {
					id,
					channelId: data.channel_id
				})
		)
		return {
			guild,
			messages,
			...data
		}
	}
}

export abstract class MessageReactionAddListener extends BaseListener<
	typeof ListenerEvent.MessageReactionAdd
> {
	readonly type = ListenerEvent.MessageReactionAdd
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const member =
			guild && data.member
				? new GuildMember<false, true>(client, data.member, guild)
				: undefined
		const user = new User<true>(client, data.user_id)
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		const { user_id, ...restData } = data
		return {
			...restData,
			guild,
			member,
			rawMember: data.member,
			user,
			message
		} as ListenerEventData[this["type"]]
	}
}

export abstract class MessageReactionRemoveListener extends BaseListener<
	typeof ListenerEvent.MessageReactionRemove
> {
	readonly type = ListenerEvent.MessageReactionRemove
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const user = new User<true>(client, data.user_id)
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		const { user_id, ...restData } = data
		return {
			...restData,
			guild,
			user,
			message
		} as ListenerEventData[this["type"]]
	}
}

export abstract class MessageReactionRemoveAllListener extends BaseListener<
	typeof ListenerEvent.MessageReactionRemoveAll
> {
	readonly type = ListenerEvent.MessageReactionRemoveAll
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		return {
			guild,
			message,
			...data
		}
	}
}

export abstract class MessageReactionRemoveEmojiListener extends BaseListener<
	typeof ListenerEvent.MessageReactionRemoveEmoji
> {
	readonly type = ListenerEvent.MessageReactionRemoveEmoji
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		return {
			guild,
			message,
			...data
		}
	}
}

export abstract class MessageUpdateListener extends BaseListener<
	typeof ListenerEvent.MessageUpdate
> {
	readonly type = ListenerEvent.MessageUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const message = new Message(client, data)
		return {
			guild,
			message,
			...data
		}
	}
}

export abstract class MessagePollVoteAddListener extends BaseListener<
	typeof ListenerEvent.MessagePollVoteAdd
> {
	readonly type = ListenerEvent.MessagePollVoteAdd
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const user = new User<true>(client, data.user_id)
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		return {
			guild,
			user,
			message,
			...data
		}
	}
}

export abstract class MessagePollVoteRemoveListener extends BaseListener<
	typeof ListenerEvent.MessagePollVoteRemove
> {
	readonly type = ListenerEvent.MessagePollVoteRemove
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild_id
			? new Guild<true>(client, data.guild_id)
			: undefined
		const user = new User<true>(client, data.user_id)
		const message = new Message<true>(client, {
			id: data.message_id,
			channelId: data.channel_id
		})
		return {
			guild,
			user,
			message,
			...data
		}
	}
}
