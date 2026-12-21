import {
	type ComponentType,
	InteractionResponseType,
	type RESTPostAPIInteractionCallbackJSONBody,
	Routes
} from "discord-api-types/v10"
import type { Client } from "../classes/Client.js"
import type {
	APIMessageComponentInteraction2 as APIMessageComponentInteraction,
	InteractionId,
	MessagePayload
} from "../types/index.js"
import { serializePayload } from "../utils/index.js"
import { BaseInteraction, type InteractionDefaults } from "./BaseInteraction.js"

export class BaseComponentInteraction extends BaseInteraction<APIMessageComponentInteraction> {
	componentType: ComponentType | 26
	constructor(
		client: Client,
		data: APIMessageComponentInteraction,
		defaults: InteractionDefaults
	) {
		super(client, data, defaults)
		if (!data.data)
			throw new Error("Invalid interaction data was used to create this class")
		this.componentType = data.data.component_type
	}

	/**
	 * Acknowledge the interaction, the user does not see a loading state.
	 * This can only be used for component interactions
	 */
	async acknowledge() {
		const body = {
			type: InteractionResponseType.DeferredMessageUpdate
		} as RESTPostAPIInteractionCallbackJSONBody
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "acknowledge",
			interactionId: this.rawData.id as InteractionId,
			body
		})
		await this.client.rest.post(
			Routes.interactionCallback(this.rawData.id, this.rawData.token),
			{
				body
			}
		)
		this._deferred = true
		this._responded = true
	}

	/**
	 * Update the original message of the component
	 */
	async update(data: MessagePayload) {
		const serialized = serializePayload(data)

		// Auto-register any components in the message
		this._internalAutoRegisterComponentsOnSend(data)

		const body = {
			type: InteractionResponseType.UpdateMessage,
			data: {
				...serialized
			}
		} as RESTPostAPIInteractionCallbackJSONBody
		this.client.options?.testHooks?.emit?.({
			type: "interaction:response",
			kind: "update",
			interactionId: this.rawData.id as InteractionId,
			body
		})
		await this.client.rest.post(
			Routes.interactionCallback(this.rawData.id, this.rawData.token),
			{
				body
			}
		)
		this._responded = true
	}
}
