import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class GuildSoundboardSoundCreateListener extends BaseListener<
	typeof ListenerEvent.GuildSoundboardSoundCreate
> {
	readonly type = ListenerEvent.GuildSoundboardSoundCreate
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
		return {
			...data,
			guild
		}
	}
}

export abstract class GuildSoundboardSoundDeleteListener extends BaseListener<
	typeof ListenerEvent.GuildSoundboardSoundDelete
> {
	readonly type = ListenerEvent.GuildSoundboardSoundDelete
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

export abstract class GuildSoundboardSoundUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildSoundboardSoundUpdate
> {
	readonly type = ListenerEvent.GuildSoundboardSoundUpdate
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
		return {
			guild,
			...data
		}
	}
}

export abstract class GuildSoundboardSoundsUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildSoundboardSoundsUpdate
> {
	readonly type = ListenerEvent.GuildSoundboardSoundsUpdate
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
