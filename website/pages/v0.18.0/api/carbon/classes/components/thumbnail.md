---
title: Thumbnail
hidden: true
---

## class `Thumbnail`

### Properties

| Name | Type | Required | Description |
|------|------|----------|-------------|
| type | `unknown` | Yes |  |
| isV2 | `unknown` | Yes |  |
| url | `string` | No | The URL of the thumbnail. This can either be a direct online URL or an attachment://<name> reference |
| size | `| 0
		| 1
		| 2
		| 3
		| 4
		| "large_responsive"
		| "large"
		| "medium_responsive"
		| "medium"
		| "small"` | Yes | The size of the thumbnail. Responsive sizes scale down when the section text leaves too little width: `large_responsive` renders large and can scale down to medium, `medium_responsive` renders medium and can scale down to small. The non-responsive sizes are fixed. @default "large_responsive" |
| serialize | `unknown` | Yes |  |
