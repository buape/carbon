import { defaultLogger } from "../../../utils/logger.js"
import {
	GatewayOpcodes,
	type GatewayPayload,
	type RequestGuildMembersData,
	type UpdatePresenceData,
	type UpdateVoiceStateData
} from "../types.js"

export interface IdentifyProperties {
	os: string
	browser: string
	device: string
}

export interface IdentifyData {
	token: string
	properties: IdentifyProperties
	intents: number
	shard?: [number, number]
}

export interface ResumeData {
	token: string
	sessionId: string
	sequence: number
}

export const validatePayload = (data: string): GatewayPayload | null => {
	try {
		const payload = JSON.parse(data) as GatewayPayload

		if (!payload || typeof payload !== "object") {
			defaultLogger.error("Gateway invalid payload: not an object", { data })
			return null
		}

		if (!("op" in payload) || typeof payload.op !== "number") {
			defaultLogger.error(
				"Gateway invalid payload: missing or invalid op code",
				{
					data
				}
			)
			return null
		}

		return payload
	} catch (error) {
		defaultLogger.error("Gateway failed to validate payload", error, { data })
		return null
	}
}

export const createIdentifyPayload = (data: IdentifyData): GatewayPayload => {
	return {
		op: GatewayOpcodes.Identify,
		d: {
			token: data.token,
			properties: data.properties,
			intents: data.intents,
			...(data.shard ? { shard: data.shard } : {})
		}
	}
}

export const createResumePayload = (data: ResumeData): GatewayPayload => {
	return {
		op: GatewayOpcodes.Resume,
		d: {
			token: data.token,
			session_id: data.sessionId,
			seq: data.sequence
		}
	}
}

export const createUpdatePresencePayload = (
	data: UpdatePresenceData
): GatewayPayload => {
	return {
		op: GatewayOpcodes.PresenceUpdate,
		d: data
	}
}

export const createUpdateVoiceStatePayload = (
	data: UpdateVoiceStateData
): GatewayPayload => {
	return {
		op: GatewayOpcodes.VoiceStateUpdate,
		d: data
	}
}

export const createRequestGuildMembersPayload = (
	data: RequestGuildMembersData
): GatewayPayload => {
	return {
		op: GatewayOpcodes.RequestGuildMembers,
		d: data
	}
}
