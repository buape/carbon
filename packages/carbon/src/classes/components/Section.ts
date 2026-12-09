import { BaseComponent } from "../../abstracts/BaseComponent.js"
import type { APISectionV2Component } from "../../types/index.js"
import type { Button, LinkButton } from "./Button.js"
import type { OverflowMenu } from "./OverflowMenu.js"
import type { TextDisplay } from "./TextDisplay.js"
import type { Thumbnail } from "./Thumbnail.js"

/**
 * A Section v2 is a top-level layout component that allows you to join text contextually with accessories.
 *
 * Unlike the deprecated {@link SectionV1}, this variant supports both a
 * leading accessory (only a Thumbnail) and a trailing accessory
 * (a Button, Thumbnail, or OverflowMenu), either of which is optional.
 */
export class Section extends BaseComponent {
	readonly type = 29 as const // TODO: ComponentType.SectionV2 once discord-api-types supports it
	readonly isV2 = true

	/**
	 * This is the main text that will be displayed in the section.
	 * You can have 1-3 TextDisplays in a Section
	 */
	components: TextDisplay[] = []

	/**
	 * The Thumbnail displayed to the left of the main text.
	 * You can only have 1 leading accessory in a Section.
	 */
	leadingAccessory: Thumbnail | undefined

	/**
	 * The Thumbnail, Button, or OverflowMenu displayed to the right of the main text.
	 * You can only have 1 trailing accessory in a Section.
	 */
	trailingAccessory: Thumbnail | Button | LinkButton | OverflowMenu | undefined

	constructor(
		components: TextDisplay[] = [],
		trailingAccessory?: Thumbnail | Button | LinkButton | OverflowMenu,
		leadingAccessory?: Thumbnail
	) {
		super()
		this.components = components
		this.trailingAccessory = trailingAccessory
		this.leadingAccessory = leadingAccessory
	}

	serialize = (): APISectionV2Component => {
		if (!this.components || this.components.length === 0) {
			throw new Error(
				"Sections must contain at least one TextDisplay component"
			)
		}
		if (this.components.length > 3) {
			throw new Error(
				"Sections can only contain up to 3 TextDisplay components"
			)
		}
		return {
			type: this.type,
			id: this.id,
			components: this.components.map((component) => component.serialize()),
			leading_accessory: this.leadingAccessory?.serialize(),
			trailing_accessory: this.trailingAccessory?.serialize()
		}
	}
}

export { Section as SectionV2 }
