import type {
	DiscordGatewayAdapterCreator,
	DiscordGatewayAdapterImplementerMethods,
	DiscordGatewayAdapterLibraryMethods
} from "@discordjs/voice"
import { Plugin } from "../../abstracts/Plugin.js"
import type { Client } from "../../classes/Client.js"
import { GuildDeleteListener } from "../../classes/listeners/Guild.js"
import type { GuildIdLike, ListenerEventData } from "../../types/index.js"
import type { GatewayPlugin } from "../gateway/index.js"
import type { GatewayPayload, ShardingPlugin } from "../sharding/index.js"
import { VoiceServerUpdate } from "./VoiceServerUpdateListener.js"
import { VoiceStateUpdate } from "./VoiceStateUpdateListener.js"

class GuildDelete extends GuildDeleteListener {
	async handle(data: ListenerEventData[this["type"]], client: Client) {
		const voice = client.getPlugin<VoicePlugin>("voice")
		if (voice) {
			const guild_id = data.guild.id
			voice.adapters.get(guild_id)?.destroy()
		}
	}
}

export class VoicePlugin extends Plugin {
	readonly id = "voice"
	protected client?: Client
	readonly adapters: Map<string, DiscordGatewayAdapterLibraryMethods> =
		new Map()
	private shardingPlugin?: ShardingPlugin
	private gatewayPlugin?: GatewayPlugin

	public async registerClient(client: Client): Promise<void> {
		this.client = client
		const sharding = this.client.getPlugin<ShardingPlugin>("sharding")
		if (sharding) {
			this.shardingPlugin = sharding
		}
		const gateway = this.client.getPlugin<GatewayPlugin>("gateway")
		if (gateway) {
			this.gatewayPlugin = gateway
		}
		if (!this.gatewayPlugin && !this.shardingPlugin) {
			throw new Error("Voice cannot be used without a gateway connection.")
		}
		this.client.registerListener(new GuildDelete())
		this.client.registerListener(new VoiceStateUpdate())
		this.client.registerListener(new VoiceServerUpdate())
	}

	getGateway(guild_id: GuildIdLike) {
		if (this.shardingPlugin) {
			return this.shardingPlugin.getShardForGuild(guild_id)
		}
		return this.gatewayPlugin
	}

	getGatewayAdapterCreator(
		guild_id: GuildIdLike
	): DiscordGatewayAdapterCreator {
		const gateway = this.getGateway(guild_id)

		if (!gateway) {
			throw new Error("Voice cannot be used without a gateway connection.")
		}

		return (
			methods: DiscordGatewayAdapterLibraryMethods
		): DiscordGatewayAdapterImplementerMethods => {
			this.adapters.set(guild_id, methods)
			return {
				sendPayload(payload: GatewayPayload): boolean {
					try {
						gateway.send(payload, true)
						return true
					} catch {
						return false
					}
				},
				destroy: (): void => {
					this.adapters.delete(guild_id)
				}
			}
		}
	}
}
