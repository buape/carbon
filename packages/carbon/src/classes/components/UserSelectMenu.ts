import {
	type APIUserSelectComponent,
	ComponentType
} from "discord-api-types/v10"
import { AnySelectMenu } from "../../abstracts/AnySelectMenu.js"
import type { UserSelectMenuInteraction } from "../../internals/UserSelectMenuInteraction.js"
import type { ComponentData } from "../../types/index.js"

export abstract class UserSelectMenu extends AnySelectMenu {
	readonly type = ComponentType.UserSelect as const
	readonly isV2 = false
	defaultValues?: APIUserSelectComponent["default_values"]
	run(
		_interaction: UserSelectMenuInteraction,
		_data: ComponentData
	): unknown | Promise<unknown> {
		return
	}

	serializeOptions() {
		return {
			type: this.type,
			default_values: this.defaultValues
		}
	}
}
