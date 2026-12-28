import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { Message } from "../../structures/Message.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class AutoModerationActionExecutionListener extends BaseListener<
	typeof ListenerEvent.AutoModerationActionExecution
> {
	readonly type = ListenerEvent.AutoModerationActionExecution
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = new User<true>(client, data.user_id)
		const message = data.message_id
			? new Message<true>(client, {
					id: data.message_id,
					channelId: data.channel_id
				})
			: undefined
		return {
			guild,
			user,
			message,
			...data
		}
	}
}

export abstract class AutoModerationRuleCreateListener extends BaseListener<
	typeof ListenerEvent.AutoModerationRuleCreate
> {
	readonly type = ListenerEvent.AutoModerationRuleCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const creator = new User<true>(client, data.creator_id)
		return { guild, creator, ...data }
	}
}

export abstract class AutoModerationRuleDeleteListener extends BaseListener<
	typeof ListenerEvent.AutoModerationRuleDelete
> {
	readonly type = ListenerEvent.AutoModerationRuleDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const creator = new User<true>(client, data.creator_id)
		return { guild, creator, ...data }
	}
}

export abstract class AutoModerationRuleUpdateListener extends BaseListener<
	typeof ListenerEvent.AutoModerationRuleUpdate
> {
	readonly type = ListenerEvent.AutoModerationRuleUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const creator = new User<true>(client, data.creator_id)
		return { guild, creator, ...data }
	}
}
