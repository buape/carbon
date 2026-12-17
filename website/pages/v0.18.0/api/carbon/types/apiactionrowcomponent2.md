---
title: APIActionRowComponent2
hidden: true
---

## Signature

```ts
type APIActionRowComponent2 = Omit<
	APIActionRowComponent<APIComponentInMessageActionRow>,
	"components"
> & {
	components: (APIComponentInMessageActionRow | APIOverflowMenuComponent)[]
}
```

