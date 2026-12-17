---
title: CollapsibleItem
hidden: true
---

## Signature

```ts
type CollapsibleItem = {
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
		| TextDisplay
		| MediaGallery
		| File
		| Separator
	)[]
}
```


### Properties

| Name | Type | Required | Description |
|------|------|----------|-------------|
| label | `string` | Yes | The item's title |
| description | `string` | No | An optional description for the item |
| expanded | `boolean` | No | Whether the item is expanded by default @default false |
| components | `(
		| Row<BaseMessageInteractiveComponent>
		| Section
		| TextDisplay
		| MediaGallery
		| File
		| Separator
	)[]` | Yes | The components shown when the item is expanded |
