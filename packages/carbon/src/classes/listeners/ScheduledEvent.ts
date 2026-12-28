import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class GuildScheduledEventCreateListener extends BaseListener<
	typeof ListenerEvent.GuildScheduledEventCreate
> {
	readonly type = ListenerEvent.GuildScheduledEventCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const creator = data.creator ? new User(client, data.creator) : undefined
		return {
			...data,
			guild,
			rawCreator: data.creator,
			creator
		}
	}
}

export abstract class GuildScheduledEventDeleteListener extends BaseListener<
	typeof ListenerEvent.GuildScheduledEventDelete
> {
	readonly type = ListenerEvent.GuildScheduledEventDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		return {
			guild,
			...data
		} as ListenerEventData[this["type"]]
	}
}

export abstract class GuildScheduledEventUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildScheduledEventUpdate
> {
	readonly type = ListenerEvent.GuildScheduledEventUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		return {
			guild,
			...data
		} as ListenerEventData[this["type"]]
	}
}

export abstract class GuildScheduledEventUserAddListener extends BaseListener<
	typeof ListenerEvent.GuildScheduledEventUserAdd
> {
	readonly type = ListenerEvent.GuildScheduledEventUserAdd
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id as string)
		const user = new User<true>(client, data.user_id as string)
		return {
			guild,
			user,
			...data
		}
	}
}

export abstract class GuildScheduledEventUserRemoveListener extends BaseListener<
	typeof ListenerEvent.GuildScheduledEventUserRemove
> {
	readonly type = ListenerEvent.GuildScheduledEventUserRemove
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id as string)
		const user = new User<true>(client, data.user_id as string)
		return {
			guild,
			user,
			...data
		}
	}
}
