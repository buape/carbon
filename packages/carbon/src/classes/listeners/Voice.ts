import { ChannelType } from "discord-api-types/v10"
import { BaseListener } from "../../abstracts/BaseListener.js"
import { channelFactory } from "../../functions/channelFactory.js"
import { Guild } from "../../structures/Guild.js"
import { GuildMember } from "../../structures/GuildMember.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class StageInstanceCreateListener extends BaseListener<
	typeof ListenerEvent.StageInstanceCreate
> {
	readonly type = ListenerEvent.StageInstanceCreate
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

export abstract class StageInstanceDeleteListener extends BaseListener<
	typeof ListenerEvent.StageInstanceDelete
> {
	readonly type = ListenerEvent.StageInstanceDelete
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

export abstract class StageInstanceUpdateListener extends BaseListener<
	typeof ListenerEvent.StageInstanceUpdate
> {
	readonly type = ListenerEvent.StageInstanceUpdate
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

export abstract class VoiceChannelStartTimeUpdateListener extends BaseListener<
	typeof ListenerEvent.VoiceChannelStartTimeUpdate
> {
	readonly type = ListenerEvent.VoiceChannelStartTimeUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const channel = channelFactory(
			client,
			{
				id: data.id,
				type: ChannelType.GuildVoice
			},
			true
		)
		return {
			...data,
			guild,
			channel
		}
	}
}

export abstract class VoiceChannelStatusUpdateListener extends BaseListener<
	typeof ListenerEvent.VoiceChannelStatusUpdate
> {
	readonly type = ListenerEvent.VoiceChannelStatusUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const channel = channelFactory(
			client,
			{
				id: data.id,
				type: ChannelType.GuildVoice
			},
			true
		)
		return {
			...data,
			guild,
			channel
		}
	}
}

export abstract class VoiceServerUpdateListener extends BaseListener<
	typeof ListenerEvent.VoiceServerUpdate
> {
	readonly type = ListenerEvent.VoiceServerUpdate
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

export abstract class VoiceStateUpdateListener extends BaseListener<
	typeof ListenerEvent.VoiceStateUpdate
> {
	readonly type = ListenerEvent.VoiceStateUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild =
			"guild_id" in data && typeof data.guild_id === "string"
				? new Guild<true>(client, data.guild_id)
				: undefined
		const member =
			guild && data.member
				? new GuildMember<false, true>(client, data.member, guild)
				: undefined
		return {
			...data,
			rawMember: data.member,
			guild,
			member
		}
	}
}

export abstract class VoiceChannelEffectSendListener extends BaseListener<
	typeof ListenerEvent.VoiceChannelEffectSend
> {
	readonly type = ListenerEvent.VoiceChannelEffectSend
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
		return {
			guild,
			user,
			...data
		}
	}
}
