import type { APIColorPickerActionComponent } from "discord-api-types/v10"
import { BaseModalComponent } from "../../abstracts/BaseModalComponent.js"

export abstract class ColorPicker extends BaseModalComponent {
	readonly type = 28 as const

	abstract customId: string

	/**
	 * Whether the color picker is required
	 */
	required?: boolean

	/**
	 * The default color as a 24-bit RGB integer, e.g. 0x5865F2
	 */
	default?: number

	serialize = (): APIColorPickerActionComponent => {
		const data: APIColorPickerActionComponent = {
			type: this.type,
			custom_id: this.customId
		}
		if (this.id !== undefined) data.id = this.id
		if (this.required !== undefined) data.required = this.required
		if (this.default !== undefined) data.default = this.default
		return data
	}
}
