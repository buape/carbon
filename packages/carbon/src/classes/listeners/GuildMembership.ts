import { type APIGuildMember } from "discord-api-types/v10"
import { BaseListener } from "../../abstracts/BaseListener.js"
import { Guild } from "../../structures/Guild.js"
import { GuildMember } from "../../structures/GuildMember.js"
import { Role } from "../../structures/Role.js"
import { User } from "../../structures/User.js"
import {
	ListenerEvent,
	type ListenerEventData,
	type ListenerEventRawData
} from "../../types/index.js"
import type { Client } from "../Client.js"

export abstract class GuildMemberAddListener extends BaseListener<
	typeof ListenerEvent.GuildMemberAdd
> {
	readonly type = ListenerEvent.GuildMemberAdd
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const member = new GuildMember<false, true>(client, data, guild)
		return {
			guild,
			member,
			...data
		}
	}
}

export abstract class GuildMemberRemoveListener extends BaseListener<
	typeof ListenerEvent.GuildMemberRemove
> {
	readonly type = ListenerEvent.GuildMemberRemove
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
			user,
			rawUser: data.user
		}
	}
}

export abstract class GuildMemberUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildMemberUpdate
> {
	readonly type = ListenerEvent.GuildMemberUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const memberData = {
			...data,
			joined_at: data.joined_at ?? new Date().toISOString(),
			deaf: false,
			mute: false,
			flags: data.flags ?? 0,
			user: {
				...data.user,
				global_name: data.user.global_name ?? null
			}
		}
		const member = new GuildMember<false, true>(client, memberData, guild)
		return {
			guild,
			member,
			rawMember: data,
			...data
		}
	}
}

export abstract class GuildMembersChunkListener extends BaseListener<
	typeof ListenerEvent.GuildMembersChunk
> {
	readonly type = ListenerEvent.GuildMembersChunk
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const guildMembers = data.members.map((member: APIGuildMember) => {
			return new GuildMember<false, true>(client, member, guild)
		})
		return {
			...data,
			guild,
			rawMembers: data.members,
			members: guildMembers
		}
	}
}

export abstract class GuildRoleCreateListener extends BaseListener<
	typeof ListenerEvent.GuildRoleCreate
> {
	readonly type = ListenerEvent.GuildRoleCreate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const role = new Role(client, data.role, data.guild_id)
		return {
			...data,
			guild,
			rawRole: data.role,
			role
		}
	}
}

export abstract class GuildRoleDeleteListener extends BaseListener<
	typeof ListenerEvent.GuildRoleDelete
> {
	readonly type = ListenerEvent.GuildRoleDelete
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const role = new Role<true>(client, data.role_id, data.guild_id)
		return {
			...data,
			guild,
			role
		}
	}
}

export abstract class GuildRoleUpdateListener extends BaseListener<
	typeof ListenerEvent.GuildRoleUpdate
> {
	readonly type = ListenerEvent.GuildRoleUpdate
	abstract handle(
		data: ListenerEventData[this["type"]],
		client: Client
	): Promise<void>

	parseRawData(
		data: ListenerEventRawData[this["type"]],
		client: Client
	): ListenerEventData[this["type"]] {
		const guild = new Guild<true>(client, data.guild_id)
		const role = new Role(client, data.role, data.guild_id)
		return {
			...data,
			guild,
			rawRole: data.role,
			role
		}
	}
}
