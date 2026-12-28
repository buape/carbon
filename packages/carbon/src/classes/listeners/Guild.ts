import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class GuildAvailableListener extends BaseListener<
	typeof ListenerEvent.GuildAvailable
> {
	readonly type = ListenerEvent.GuildAvailable
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild(client, data)
		return {
			guild,
			...data
		}
	}
}

export abstract class GuildUnavailableListener extends BaseListener<
	typeof ListenerEvent.GuildUnavailable
> {
	readonly type = ListenerEvent.GuildUnavailable
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.id)
		return {
			guild,
			...data
		}
	}
}

export abstract class GuildAuditLogEntryCreateListener extends BaseListener<
	typeof ListenerEvent.GuildAuditLogEntryCreate
> {
	readonly type = ListenerEvent.GuildAuditLogEntryCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = new User<true>(client, data.user_id || "")
		const target = data.target_id
			? new User<true>(client, data.target_id)
			: undefined
		return {
			guild,
			user,
			target,
			...data
		}
	}
}

export abstract class GuildBanAddListener extends BaseListener<
	typeof ListenerEvent.GuildBanAdd
> {
	readonly type = ListenerEvent.GuildBanAdd
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = new User(client, data.user)
		return {
			...data,
			guild,
			rawUser: data.user,
			user
		}
	}
}

export abstract class GuildBanRemoveListener extends BaseListener<
	typeof ListenerEvent.GuildBanRemove
> {
	readonly type = ListenerEvent.GuildBanRemove
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const user = new User(client, data.user)
		return {
			...data,
			user,
			guild,
			rawUser: data.user
		}
	}
}

export abstract class GuildCreateListener extends BaseListener<
	typeof ListenerEvent.GuildCreate
> {
	readonly type = ListenerEvent.GuildCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild(client, data)
		return {
			guild,
			...data
		}
	}
}

export abstract class GuildDeleteListener extends BaseListener<
	typeof ListenerEvent.GuildDelete
> {
	readonly type = ListenerEvent.GuildDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.id)
		return {
			guild,
			...data
		}
	}
}

export abstract class GuildEmojisUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildEmojisUpdate
> {
	readonly type = ListenerEvent.GuildEmojisUpdate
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

export abstract class GuildIntegrationsUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildIntegrationsUpdate
> {
	readonly type = ListenerEvent.GuildIntegrationsUpdate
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

export abstract class GuildStickersUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildStickersUpdate
> {
	readonly type = ListenerEvent.GuildStickersUpdate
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

export abstract class GuildUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildUpdate
> {
	readonly type = ListenerEvent.GuildUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild(client, data)
		return {
			guild,
			...data
		}
	}
}

export abstract class WebhooksUpdateListener extends BaseListener<
	typeof ListenerEvent.WebhooksUpdate
> {
	readonly type = ListenerEvent.WebhooksUpdate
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
			...data,
			guild
		}
	}
}
