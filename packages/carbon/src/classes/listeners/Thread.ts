import { type ThreadChannelType } from "discord-api-types/v10"
import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { GuildThreadChannel } from "../../structures/GuildThreadChannel.js"
import { ThreadMember } from "../../structures/ThreadMember.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class ThreadCreateListener extends BaseListener<
	typeof ListenerEvent.ThreadCreate
> {
	readonly type = ListenerEvent.ThreadCreate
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
		const thread = new GuildThreadChannel(client, data)
		return {
			guild,
			thread,
			...data
		}
	}
}

export abstract class ThreadDeleteListener extends BaseListener<
	typeof ListenerEvent.ThreadDelete
> {
	readonly type = ListenerEvent.ThreadDelete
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

export abstract class ThreadListSyncListener extends BaseListener<
	typeof ListenerEvent.ThreadListSync
> {
	readonly type = ListenerEvent.ThreadListSync
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const threads = data.threads.map(
			(thread) => new GuildThreadChannel(client, thread)
		)
		const members = data.members.map((member) => {
			return new ThreadMember(client, member, data.guild_id)
		})
		return {
			...data,
			guild,
			threads,
			members,
			rawMembers: data.members,
			rawThreads: data.threads
		}
	}
}

export abstract class ThreadMemberUpdateListener extends BaseListener<
	typeof ListenerEvent.ThreadMemberUpdate
> {
	readonly type = ListenerEvent.ThreadMemberUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		if (!data.id)
			throw new Error(
				"Thread ID not provided in payload when docs specified it would be"
			)
		const thread = new GuildThreadChannel<ThreadChannelType, true>(
			client,
			data.id
		)
		const member = data.member
			? new ThreadMember(client, data, data.guild_id)
			: undefined
		return {
			...data,
			guild,
			thread,
			member
		}
	}
}

export abstract class ThreadMembersUpdateListener extends BaseListener<
	typeof ListenerEvent.ThreadMembersUpdate
> {
	readonly type = ListenerEvent.ThreadMembersUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		if (!data.id)
			throw new Error(
				"Thread ID not provided in payload when docs specified it would be"
			)
		const thread = new GuildThreadChannel<ThreadChannelType, true>(
			client,
			data.id
		)
		const addedMembers = data.added_members?.map(
			(member) => new ThreadMember(client, member, data.guild_id)
		)
		const removedMembers = data.removed_member_ids?.map(
			(id) => new User<true>(client, id)
		)
		return {
			guild,
			thread,
			addedMembers,
			removedMembers,
			...data
		}
	}
}

export abstract class ThreadUpdateListener extends BaseListener<
	typeof ListenerEvent.ThreadUpdate
> {
	readonly type = ListenerEvent.ThreadUpdate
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
		if (!data.id)
			throw new Error(
				"Thread ID not provided in payload when docs specified it would be"
			)
		const thread = new GuildThreadChannel<ThreadChannelType, true>(
			client,
			data.id
		)
		return {
			guild,
			thread,
			...data
		}
	}
}
