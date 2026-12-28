import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class PresenceUpdateListener extends BaseListener<
	typeof ListenerEvent.PresenceUpdate
> {
	readonly type = ListenerEvent.PresenceUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = new User<true>(client, data.user.id)
		return {
			...data,
			guild,
			user
		}
	}
}

export abstract class ReadyListener extends BaseListener<
	typeof ListenerEvent.Ready
> {
	readonly type = ListenerEvent.Ready
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const user = new User(client, data.user)
		return {
			...data,
			rawUser: data.user,
			user
		}
	}
}

export abstract class ResumedListener extends BaseListener<
	typeof ListenerEvent.Resumed
> {
	readonly type = ListenerEvent.Resumed
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]]
	): ListenerEventData[this["type"]] {
		return data
	}
}

export abstract class UserUpdateListener extends BaseListener<
	typeof ListenerEvent.UserUpdate
> {
	readonly type = ListenerEvent.UserUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const user = new User(client, data)
		return {
			user,
			...data
		}
	}
}
