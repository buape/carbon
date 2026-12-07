import type { APIThumbnailComponent } from "discord-api-types/v10"
import { ComponentType } from "discord-api-types/v10"
import { BaseComponent } from "../../abstracts/BaseComponent.js"

export class Thumbnail extends BaseComponent {
	readonly type = ComponentType.Thumbnail as const
	readonly isV2 = true

	/**
	 * The URL of the thumbnail. This can either be a direct online URL or an attachment://<name> reference
	 */
	url?: string

	/**
	 * The size of the thumbnail. Responsive sizes scale down when the section text
	 * leaves too little width: `large_responsive` renders large and can scale down
	 * to medium, `medium_responsive` renders medium and can scale down to small.
	 * The non-responsive sizes are fixed.
	 * @default "large_responsive"
	 */
	size:
		| 0
		| 1
		| 2
		| 3
		| 4
		| "large_responsive"
		| "large"
		| "medium_responsive"
		| "medium"
		| "small" = "large_responsive" // integers here because its technically that on the API

	constructor(
		url?: string,
		options: {
			size?: typeof Thumbnail.prototype.size
		} = {}
	) {
		super()
		if (url) this.url = url
		this.size = options.size ?? "large_responsive"
	}

	serialize = (): APIThumbnailComponent => {
		if (!this.url) throw new Error("Thumbnail must have a URL")
		return {
			type: this.type,
			id: this.id,
			media: {
				url: this.url
			},
			size:
				typeof this.size === "number"
					? this.size
					: {
							large_responsive: 0,
							large: 1,
							medium_responsive: 2,
							medium: 3,
							small: 4
						}[this.size]
		}
	}
}
