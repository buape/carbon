import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class InviteCreateListener extends BaseListener<
	typeof ListenerEvent.InviteCreate
> {
	readonly type = ListenerEvent.InviteCreate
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
		const inviter = data.inviter ? new User(client, data.inviter) : undefined
		const targetUser = data.target_user
			? new User(client, data.target_user)
			: undefined
		return {
			guild,
			inviter,
			targetUser,
			rawInviter: data.inviter,
			rawTargetUser: data.target_user,
			...data
		}
	}
}

export abstract class InviteDeleteListener extends BaseListener<
	typeof ListenerEvent.InviteDelete
> {
	readonly type = ListenerEvent.InviteDelete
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
		const channel = guild ? guild.fetchChannel(data.channel_id) : undefined
		return {
			guild,
			channel,
			rawChannel: data.channel_id,
			...data
		}
	}
}
