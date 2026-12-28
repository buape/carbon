import { describe, expect, test, vi } from "vitest"
import type { Plugin } from "../../src/abstracts/Plugin.js"
import { Client } from "../../src/classes/Client.js"
import { GatewayPlugin } from "../../src/plugins/gateway/GatewayPlugin.js"
import { VoicePlugin } from "../../src/plugins/voice/VoicePlugin.js"
import { VoiceServerUpdate } from "../../src/plugins/voice/VoiceServerUpdateListener.js"
import { VoiceStateUpdate } from "../../src/plugins/voice/VoiceStateUpdateListener.js"

vi.mock("../../src/structures/Message.js", () => ({
	Message: class Message {}
}))
vi.mock("../../src/plugins/paginator/index.js", () => ({}))

const createClient = (plugin: Plugin) => {
	const client = new Client(
		{
			baseUrl: "https://example.com",
			clientId: "123",
			clientSecret: "unused",
			publicKey: "unused",
			token: "unused",
			disableDeployRoute: true
		},
		{}
	)
	// Make the plugin discoverable without starting its connection.
	client.plugins.push({ id: plugin.id, plugin })
	return client
}

const createAdapterMethods = () => ({
	onVoiceStateUpdate: vi.fn(),
	onVoiceServerUpdate: vi.fn(),
	destroy: vi.fn()
})

describe("VoicePlugin", () => {
	test("registers voice event listeners on client registration", async () => {
		const voicePlugin = new VoicePlugin()
		const client = createClient(new GatewayPlugin({ intents: 1 }))

		await voicePlugin.registerClient(client)

		expect(client.listeners).toHaveLength(3)

		const listenerTypes = client.listeners.map((listener) => listener.type)
		expect(listenerTypes).toContain("GUILD_DELETE")
		expect(listenerTypes).toContain("VOICE_STATE_UPDATE")
		expect(listenerTypes).toContain("VOICE_SERVER_UPDATE")
	})

	test("getGatewayAdapterCreator stores adapter methods", () => {
		const voicePlugin = new VoicePlugin()

		vi.spyOn(voicePlugin, "getGateway").mockReturnValue(
			new GatewayPlugin({ intents: 1 })
		)

		const adapterCreator = voicePlugin.getGatewayAdapterCreator("guild123")
		const mockMethods = createAdapterMethods()

		const adapter = adapterCreator(mockMethods)

		// Adapter methods should be stored
		expect(voicePlugin.adapters.get("guild123")).toBe(mockMethods)

		// Adapter should have sendPayload and destroy
		expect(adapter.sendPayload).toBeDefined()
		expect(adapter.destroy).toBeDefined()

		// Calling destroy should remove from adapters map
		adapter.destroy()
		expect(voicePlugin.adapters.get("guild123")).toBeUndefined()
	})
})

describe("VoiceStateUpdateListener", () => {
	test("forwards VOICE_STATE_UPDATE to adapter", async () => {
		const listener = new VoiceStateUpdate()

		const voicePlugin = new VoicePlugin()
		const adapter = createAdapterMethods()
		voicePlugin.adapters.set("guild123", adapter)
		const client = createClient(voicePlugin)

		const eventData = {
			guild_id: "guild123",
			channel_id: "channel456",
			user_id: "user789",
			session_id: "session123",
			rawMember: undefined
		}

		await listener.handle(eventData as never, client)

		expect(adapter.onVoiceStateUpdate).toHaveBeenCalled()
	})

	test("does nothing if no adapter for guild", async () => {
		const listener = new VoiceStateUpdate()
		const client = createClient(new VoicePlugin())

		const eventData = {
			guild_id: "unknownGuild",
			channel_id: "channel456"
		}

		// Should not throw
		await listener.handle(eventData as never, client)
	})
})

describe("VoiceServerUpdateListener", () => {
	test("forwards VOICE_SERVER_UPDATE to adapter", async () => {
		const listener = new VoiceServerUpdate()

		const voicePlugin = new VoicePlugin()
		const adapter = createAdapterMethods()
		voicePlugin.adapters.set("guild123", adapter)
		const client = createClient(voicePlugin)

		const eventData = {
			guild_id: "guild123",
			token: "voiceToken123",
			endpoint: "voice.discord.gg"
		}

		await listener.handle(eventData as never, client)

		expect(adapter.onVoiceServerUpdate).toHaveBeenCalledWith(eventData)
	})

	test("does nothing if no adapter for guild", async () => {
		const listener = new VoiceServerUpdate()
		const client = createClient(new VoicePlugin())

		const eventData = {
			guild_id: "unknownGuild",
			token: "voiceToken123"
		}

		// Should not throw
		await listener.handle(eventData as never, client)
	})
})
