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

export abstract class ChannelCreateListener extends BaseListener<
	typeof ListenerEvent.ChannelCreate
> {
	readonly type = ListenerEvent.ChannelCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const channel = channelFactory(client, data)
		return {
			channel,
			rawChannel: data,
			...data
		}
	}
}

export abstract class ChannelDeleteListener extends BaseListener<
	typeof ListenerEvent.ChannelDelete
> {
	readonly type = ListenerEvent.ChannelDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const channel = channelFactory(client, data)
		return {
			channel,
			rawChannel: data,
			...data
		}
	}
}

export abstract class ChannelInfoListener extends BaseListener<
	typeof ListenerEvent.ChannelInfo
> {
	readonly type = ListenerEvent.ChannelInfo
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

export abstract class ChannelPinsUpdateListener extends BaseListener<
	typeof ListenerEvent.ChannelPinsUpdate
> {
	readonly type = ListenerEvent.ChannelPinsUpdate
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
		const channel = channelFactory(
			client,
			{
				id: data.channel_id,
				type: ChannelType.GuildText
			},
			true
		)
		return {
			guild,
			channel,
			...data
		}
	}
}

export abstract class ChannelUpdateListener extends BaseListener<
	typeof ListenerEvent.ChannelUpdate
> {
	readonly type = ListenerEvent.ChannelUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const channel = channelFactory(client, data)
		return {
			rawChannel: data,
			channel,
			...data
		}
	}
}

export abstract class TypingStartListener extends BaseListener<
	typeof ListenerEvent.TypingStart
> {
	readonly type = ListenerEvent.TypingStart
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
		return {
			guild,
			member,
			user,
			rawMember: data.member,
			...data
		}
	}
}
