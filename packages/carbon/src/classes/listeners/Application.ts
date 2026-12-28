import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class ApplicationAuthorizedListener extends BaseListener<
	typeof ListenerEvent.ApplicationAuthorized
> {
	readonly type = ListenerEvent.ApplicationAuthorized
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = data.guild ? new Guild(client, data.guild) : undefined
		const user = new User(client, data.user)
		const { guild: _, user: __, ...restData } = data
		return {
			guild,
			user,
			rawGuild: data.guild,
			rawUser: data.user,
			...restData
		}
	}
}

export abstract class ApplicationCommandPermissionsUpdateListener extends BaseListener<
	typeof ListenerEvent.ApplicationCommandPermissionsUpdate
> {
	readonly type = ListenerEvent.ApplicationCommandPermissionsUpdate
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
		}
	}
}

export abstract class IntegrationCreateListener extends BaseListener<
	typeof ListenerEvent.IntegrationCreate
> {
	readonly type = ListenerEvent.IntegrationCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = data.user ? new User(client, data.user) : undefined
		return {
			guild,
			user,
			rawUser: data.user,
			...data
		}
	}
}

export abstract class IntegrationDeleteListener extends BaseListener<
	typeof ListenerEvent.IntegrationDelete
> {
	readonly type = ListenerEvent.IntegrationDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const application = data.application_id
			? new User<true>(client, data.application_id)
			: undefined
		return {
			guild,
			application,
			...data
		}
	}
}

export abstract class IntegrationUpdateListener extends BaseListener<
	typeof ListenerEvent.IntegrationUpdate
> {
	readonly type = ListenerEvent.IntegrationUpdate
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
		}
	}
}

export abstract class InteractionCreateListener extends BaseListener<
	typeof ListenerEvent.InteractionCreate
> {
	readonly type = ListenerEvent.InteractionCreate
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
		const user = data.user ? new User(client, data.user) : undefined
		return {
			guild,
			user,
			rawUser: data.user,
			...data
		}
	}
}
