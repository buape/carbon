import type { APICollapsibleComponent } from "discord-api-types/v10"
import { BaseComponent } from "../../abstracts/BaseComponent.js"
import type { BaseMessageInteractiveComponent } from "../../abstracts/BaseMessageInteractiveComponent.js"
import type { File } from "./File.js"
import type { MediaGallery } from "./MediaGallery.js"
import type { Row } from "./Row.js"
import type { Section } from "./Section.js"
import type { SectionV1 } from "./SectionV1.js"
import type { Separator } from "./Separator.js"
import type { TextDisplay } from "./TextDisplay.js"

export type CollapsibleItem = {
	/**
	 * The item's title
	 */
	label: string
	/**
	 * An optional description for the item
	 */
	description?: string
	/**
	 * Whether the item is expanded by default
	 * @default false
	 */
	expanded?: boolean
	/**
	 * The components shown when the item is expanded
	 */
	components: (
		| Row<BaseMessageInteractiveComponent>
		| Section
		| SectionV1
		| TextDisplay
		| MediaGallery
		| File
		| Separator
	)[]
}

/**
 * A collapsible component expands or collapses to show or hide its child components.
 */
export class Collapsible extends BaseComponent {
	readonly type = 24 as const // TODO: ComponentType.Collapsible
	readonly isV2 = true

	/**
	 * The items displayed in the Collapsible
	 */
	items: CollapsibleItem[] = []

	constructor(items: CollapsibleItem[] = []) {
		super()
		this.items = items
	}

	serialize = (): APICollapsibleComponent => {
		if (this.items.length < 1 || this.items.length > 10) {
			throw new Error("Collapsible must have between 1 and 10 items")
		}
		for (const item of this.items) {
			if (item.label.length < 1 || item.label.length > 100) {
				throw new Error("Collapsible item labels must be 1-100 characters")
			}
			if (item.description && item.description.length > 100) {
				throw new Error(
					"Collapsible item descriptions must be at most 100 characters"
				)
			}
			if (item.components.length < 1) {
				throw new Error("Collapsible items must contain at least one component")
			}
		}
		return {
			type: this.type,
			id: this.id,
			items: this.items.map((item) => ({
				label: item.label,
				description: item.description,
				expanded: item.expanded,
				components: item.components.map((component) => component.serialize())
			}))
		}
	}
}
