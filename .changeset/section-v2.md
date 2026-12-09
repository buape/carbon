---
"@buape/carbon": minor
---

feat: add section v2 with leading/trailing accessories

`Section` is now section v2 (type 29): it supports an optional `leadingAccessory`
(Thumbnail) alongside a `trailingAccessory` (Thumbnail, Button, LinkButton or
OverflowMenu). The old section remains available as `SectionV1` and its
accessory is deprecated; existing `new Section([text], accessory)` code keeps
compiling and is transparently migrated to a v2 section with a trailing
accessory. New top-level sections of type 29 are also accepted inside
Collapsibles.
