import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class EntitlementCreateListener extends BaseListener<
	typeof ListenerEvent.EntitlementCreate
> {
	readonly type = ListenerEvent.EntitlementCreate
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
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			guild,
			user,
			...data
		}
	}
}

export abstract class QuestUserEnrollmentListener extends BaseListener<
	typeof ListenerEvent.QuestUserEnrollment
> {
	readonly type = ListenerEvent.QuestUserEnrollment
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

export abstract class EntitlementDeleteListener extends BaseListener<
	typeof ListenerEvent.EntitlementDelete
> {
	readonly type = ListenerEvent.EntitlementDelete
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
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			guild,
			user,
			...data
		}
	}
}

export abstract class EntitlementUpdateListener extends BaseListener<
	typeof ListenerEvent.EntitlementUpdate
> {
	readonly type = ListenerEvent.EntitlementUpdate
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
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			guild,
			user,
			...data
		}
	}
}

export abstract class SubscriptionCreateListener extends BaseListener<
	typeof ListenerEvent.SubscriptionCreate
> {
	readonly type = ListenerEvent.SubscriptionCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			...data,
			user
		}
	}
}

export abstract class SubscriptionDeleteListener extends BaseListener<
	typeof ListenerEvent.SubscriptionDelete
> {
	readonly type = ListenerEvent.SubscriptionDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			...data,
			user
		}
	}
}

export abstract class SubscriptionUpdateListener extends BaseListener<
	typeof ListenerEvent.SubscriptionUpdate
> {
	readonly type = ListenerEvent.SubscriptionUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const user = data.user_id ? new User<true>(client, data.user_id) : undefined
		return {
			...data,
			user
		}
	}
}
