# @buape/carbon

## 0.18.0

### Minor Changes

- [`15a900f`](https://github.com/buape/carbon/commit/15a900fec4dd9078890780bc8a50d30b87edf5ab) - feat: add avif to ImageFormat in CDN URL options

- [#441](https://github.com/buape/carbon/pull/441) [`48c0aa7`](https://github.com/buape/carbon/commit/48c0aa7ba3e2ef508f9ad7f77d746a5efd67c2d3) - feat: add unbanMember function on a Guild Thanks [@Codeize](https://github.com/Codeize)!

- [`1ed1105`](https://github.com/buape/carbon/commit/1ed11058b2c261db72c0b4dcf2953e35cd97c3b7) - feat: support collapsible components

- [`a30c50c`](https://github.com/buape/carbon/commit/a30c50cc70d46d8cf6f0690d3e335ae6dabb22b3) - feat: add ColorPicker modal component

- [`78b6c2c`](https://github.com/buape/carbon/commit/78b6c2c0fb99430f4c8717f0f8412753dbb3dca7) - feat: support overflow menus and menu action items

- [`07def7a`](https://github.com/buape/carbon/commit/07def7afd0c88fc53b607db6195deaf02a4462c5) - feat: add section v2 with leading/trailing accessories

  `Section` is now section v2 (type 29): it supports an optional `leadingAccessory`
  (Thumbnail) alongside a `trailingAccessory` (Thumbnail, Button, LinkButton or
  OverflowMenu). The old section remains available as `SectionV1` and its
  accessory is deprecated; existing `new Section([text], accessory)` code keeps
  compiling and is transparently migrated to a v2 section with a trailing
  accessory. New top-level sections of type 29 are also accepted inside
  Collapsibles.

- [`3a2fdcc`](https://github.com/buape/carbon/commit/3a2fdcc90969673759ebfc89b5f1536f95529da9) - feat: add size option to thumbnail components

- [`f161e91`](https://github.com/buape/carbon/commit/f161e913abe91b73ebffabf0fa6d424af96a999b) - feat: add precheck support for autocomplete, components, and modals

### Patch Changes

- [#436](https://github.com/buape/carbon/pull/436) [`5006b21`](https://github.com/buape/carbon/commit/5006b215addbb19fe20bbaf304f2e18076665ec4) - fix: align command serialization with updated Discord API types Thanks [@renovate](https://github.com/apps/renovate)!

- [#439](https://github.com/buape/carbon/pull/439) [`d15c270`](https://github.com/buape/carbon/commit/d15c270fafcd90680cd9de8745285555ac293710) - fix: tolerate unknown Discord types Thanks [@kevinatbuape](https://github.com/kevinatbuape)!

## 0.17.0

### Minor Changes

- [#412](https://github.com/buape/carbon/pull/412) [`b95d3cd`](https://github.com/buape/carbon/commit/b95d3cd17c039956c65b542e3d469bf89732e12c) - feat: add branded discord ids

- [#409](https://github.com/buape/carbon/pull/409) [`0879188`](https://github.com/buape/carbon/commit/0879188a71d50567ffea51368e12a97846ede33a) - feat: add channel permission overwrite resolution

- [`edd49ed`](https://github.com/buape/carbon/commit/edd49edbb22bd294f90153fc51f9e994b5e10f2d) - feat: improve Discord API error detail formatting

- [`845c168`](https://github.com/buape/carbon/commit/845c1685be1e52008ed7c7840b357f90bb911ca6) - feat: support file types in attachment options and fileupload components

- [`edd49ed`](https://github.com/buape/carbon/commit/edd49edbb22bd294f90153fc51f9e994b5e10f2d) - feat: add configurable Carbon logger

- [`0cc97d9`](https://github.com/buape/carbon/commit/0cc97d97f8e90b0d8e61894df1f378312498d6bf) - feat: add the new search messages endpoint

- [`f73db1f`](https://github.com/buape/carbon/commit/f73db1ff3f8494b440b83b61d8d7e488b75cb0e8) - feat: derive client metadata from bot token

  warning: `this.client.options.clientId` and `this.client.options.publicKey` will be removed in a future release; use `this.client.clientId` and `this.client.publicKey` instead

- [#395](https://github.com/buape/carbon/pull/395) [`ab335d4`](https://github.com/buape/carbon/commit/ab335d475e4e4fbeb1230c9f2f7a92dd1a75737f) - feat: add opt-in entity caching

- [#404](https://github.com/buape/carbon/pull/404) [`2d7b3f6`](https://github.com/buape/carbon/commit/2d7b3f6eb6e9b0a6767a1a1c5c57a3b9a89d1d9e) - feat: add Redis Streams gateway forwarder/receiver plugins Thanks [@avasilic](https://github.com/avasilic)!

- [`38434be`](https://github.com/buape/carbon/commit/38434be308ebff8455e020b7e439318ebd20d952) - feat: add guild prune members endpoint

- [`73ef93f`](https://github.com/buape/carbon/commit/73ef93f9b56ea8c7e7f1c6a98703889c2d5e3c6c) - feat: add observability hooks

- [`cada33e`](https://github.com/buape/carbon/commit/cada33e9bf431afa0ae61140a64923918d2290c8) - feat: add NSFW command registration support

- [`c9fa12f`](https://github.com/buape/carbon/commit/c9fa12fd84de6a550de4da63403e38eba9206fb2) - feat: add listeners for channel info and voice channel metadata events

### Patch Changes

- [#424](https://github.com/buape/carbon/pull/424) [`f8f575d`](https://github.com/buape/carbon/commit/f8f575dd5418384e07d0e7b04c54b00a874aa928) - perf: maintain active request scheduler route indexes Thanks [@kevinatbuape](https://github.com/kevinatbuape)!

- [#405](https://github.com/buape/carbon/pull/405) [`2e6c761`](https://github.com/buape/carbon/commit/2e6c76105a2c513ed5d7addf7c6509b078072871) - feat: add channel obfuscation support Thanks [@rubyrunsstuff](https://github.com/rubyrunsstuff)!

- [#431](https://github.com/buape/carbon/pull/431) [`643484c`](https://github.com/buape/carbon/commit/643484c3b789bc20728d1efd128872298f1c4bdf) - refactor: simplify component lookup and interaction dispatch Thanks [@kevinatbuape](https://github.com/kevinatbuape)!

- [`d3e5858`](https://github.com/buape/carbon/commit/d3e58583f7c59f9a681c5a97d6dee60746567d1c) - chore: Use the runtime-native WebSocket implementation on Node 24+, make voice/runtime type packages optional peers, and remove tsc-watch from generated Node projects.

- [#432](https://github.com/buape/carbon/pull/432) [`960c42f`](https://github.com/buape/carbon/commit/960c42fca4297c7532b5a6eb060c8af489984412) - refactor: simplify event queue lane option normalization Thanks [@kevinatbuape](https://github.com/kevinatbuape)!

- [`cdf7b19`](https://github.com/buape/carbon/commit/cdf7b19ecfc54cf4ef7bfae8f44d829e96f2facc) - fix: handle falsy command option values

- [#425](https://github.com/buape/carbon/pull/425) [`72c9063`](https://github.com/buape/carbon/commit/72c9063068e453c7cb734b23369de101c1aa777c) - refactor: model gateway lifecycle state explicitly Thanks [@kevinatbuape](https://github.com/kevinatbuape)!

- [`74d6b4d`](https://github.com/buape/carbon/commit/74d6b4dc8906cf4f6f62bec5124d8dfb25804e4e) - Guard gateway `createRequire(import.meta.url)` initialization so Cloudflare Worker deploy validation does not crash when `import.meta.url` is unavailable.

- [#398](https://github.com/buape/carbon/pull/398) [`a608d3f`](https://github.com/buape/carbon/commit/a608d3ffd84aa5a9500672052f67a6aeacd06f66) - feat: add a testing package to carbon's suite

- [`be6593d`](https://github.com/buape/carbon/commit/be6593d4d9bcb91c459b006da6c4dc208da05f7b) - feat: add resolved channel app permissions typing

## 0.16.0

### Minor Changes

- [`df39f86`](https://github.com/buape/carbon/commit/df39f86c0e2f1762efdebc24e1693ea5e1ff5277) - feat: add Guild#createChannel

- [`0eee2e0`](https://github.com/buape/carbon/commit/0eee2e0de55f7b5507f771678b0c754c8c76ca09) - feat: remove node/hono adapter from being built in to carbon, add it to create-carbon instead

- [`bc9000b`](https://github.com/buape/carbon/commit/bc9000bbd9d56bb70b665965308d71ec82416db8) - feat: make channels nicer to use

## 0.15.0

### Minor Changes

- 17203ef: feat: add support for Entry Point Commands (used in Activities)
- 5c08a35: feat(breaking): change listener registration method to Client#registerListener
- 472e576: feat: include original request on RateLimitError with method and url metadata
- 52690dc: feat(runtime): add lane-based request/event queues, resilient forwarder delivery, and startup/runtime metrics
- 31147dc: feat: add a CloudflareGatewayPlugin to allow long-lasting gateway connections on Cloudflare Workers
- 67d403b: feat: rewrite GatewayPlugin for better Discord lifecycle handling and extending
- 3ab417b: feat: add command middleware hooks (before/after) on client and command levels

### Patch Changes

- 51ffa8f: fix: reset gateway heartbeat ack state on reconnects
- ec9a41c: fix: change component registration to allow multiple handlers sharing a custom ID across component types.
- 4f425f8: feat: add parseRawData to GuildAvailable and GuildUnavailable listeners
- 5c08a35: fix: add voice event forwarding
- c4cf6f0: fix: reset reconnect backoff counter on READY/RESUMED instead of WebSocket open to prevent connection storms
- 1b10265: fix: invalidate stale resume session after consecutive failures
- 897a98a: fix: prevent TS2322 errors in listener data types
- 11439f3: feat: add custom fetch injection to RequestClient
- e7efbe0: feat: add support for sending voice messages
- 3aae58c: fix: resolve Bun adapter type error for port-based server options
- 6eed6eb: fix: avoid crashing when reconnect is requested after socket is already closed
- db2cd1d: fix: Add GuildAvailabilityCache to GatewayForwarder to prevent GUILD_CREATE events from sending on startup
- 521aa10: feat: add reconcile mode for Discord command deployment
- be84aee: fix: change webhook query handling to avoid duplicating thread_id and other params

## 0.14.0

### Minor Changes

- f7a0f46: feat: misc performance improvements
- 888c240: feat: Changed BaseInteraction#replyAndWaitForComponent to return the message from the interaction reply
- b4c5614: feat: add a getMember method to the OptionsHandler to get the member data from a user option
- 888c240: feat: Added BaseInteraction#editAndWaitForComponent
- 20973ef: feat: checkbox and radio modal components
- eff69b9: feat: add voice plugin with gateway adapter
- 962f6ce: feat: Add Interaction#targetMessage and Interaction#targetUser for Message and User context menu commands
- 401ade3: feat: allow direct instantiation of certain components
- 3d09205: feat: add support for typing in DMs and group DMs
- deae588: feat: remove client.components in favor of client.componentHandler.findComponent
- 2f9d4ca: feat: Add better ratelimit handling and queue control for the RequestClient
- 3d09205: feat: more heartbeat and event tuning for cpu usage
- deae588: feat: allow globally registered Modals
- e45684b: feat: add Command#getMention method

### Patch Changes

- 095a41b: fix: Add handling to the component customIdParser so long numerical strings do not get casted to a Number
- 0ba80ae: fix: User#createDm took a userId parameter instead of using User#id
- 1406843: fix: Fixed memory leak in `GatewayForwarderPlugin` by properly consuming HTTP response bodies
- 660e2b9: chore: update dependencies
- 0319ad0: fix: Fixed memory leak in ClientManager by consuming request bodies before error responses
- 3d09205: fix: adjust heartbeat timing
- 931dfcb: fix: Adjust how the nextjs handler is created
- 3d09205: fix: handle per-route ratelimiting better
- ec12049: fix: support numbers in autocomplete responses

## 0.13.0

### Minor Changes

- f53e175: feat: remove the Webhook's dependency on the Client
- c143b31: feat: add GuildAvailable and GuildUnavailable events
  This prevents Carbon's gateway plugin from spamming GuildCreate events when it first connects
- f5604c4: feat: remove the guildId parameter from several functions in Role, instead adding it to the constructor that Carbon uses
- f5604c4: feat: add Guild#fetchRoleMemberCounts and Role#fetchMemberCount
- 515dd10: feat: add option to gateway plugin to automatically listen to gateway interactionCreate events
- 67fe8f5: feat: make gateway plugin options accessible to the user
- 2bf2522: feat: Add the file upload component for modals
- bb25fab: feat: add CDN URL methods with format and size support
- 0da2786: feat: add ClientManager plugin for managing multiple clients
- b955a5c: feat: add support for scheduled events

### Patch Changes

- ee937cb: chore(deps): update dependency @types/bun to v1.2.23
- db8230e: chore(deps): update dependencies
- b258984: fix: incorrect content type for commands route from command data plugin

## 0.12.0

### Minor Changes

- a25a9cf: feat: support more select menu types and text displays in modals
- a2d0b68: feat: add support for ephemeral shorthand in message payloads
- 2ed6026: feat: wildcard components and modals
- 74eb89c: feat: add clientId to every event payload
- c07806b: feat: add support for current member set banner/avatar/bio
- 0944494: feat: add support for application emojis and add a guildemoji class
- a25a9cf: feat: make some options/fields getters non-async
  Any getters for users, roles, or mentionables are no longer async, since Discord provides all the needed data already and we don't need to fetch it.
  Additionally, getChannelId/getChannelIds functions have been added to provide a synchronous option when you only need channel IDs, as Discord does not provide enough channel data to construct a full Channel in Carbon.

  This applies to both the FieldsHandler in Modals, and the OptionsHandler for chat interactions

- 9bddb60: feat: allow optional webhook headers for the forwarder plugins

### Patch Changes

- 217b94f: chore(deps): update dependency @types/bun to v1.2.22
- 7875a3c: fix: subcommand `serialize` missing properties

## 0.11.0

### Minor Changes

- acd2a9c: feat: new pinned messages routes
- e729515: feat: updated to new Label components in modals

  #### 🚨 Breaking Changes to Modals

  Carbon now uses Discord's new Label-based modal structure. The old Row-based approach is no longer supported. You can find out more info in [our migration guide](https://carbon.buape.com/even-more/migration-guide#v0110---modal-structure-changes)

- fc680c4: feat: allow functions to be passed to set ephemeral and defer capabilities
- b35008a: feat: allow option-specific autocomplete functions
- f2b3c0b: feat: allow readonly access to the rawData for all classes
- ecab49d: feat: add new ApplicationDeauthorizedEvent

### Patch Changes

- ecab49d: fix: remove `position` from thread channels

## 0.10.0

### Minor Changes

- ac7e683: feat: add support for subcommands alongside subcommand groups
- 1aa8613: feat: make Client#validateDiscordRequest protected so it can be overridden
- 4a2e54b: feat: Add support for sending gateway events
- 0a6ec9e: feat: add ping tracking to the gateway plugin
- e48999f: feat: add a Go To Page button for the Paginator
- 4031390: feat: add a isConnected to the gateway plugin

### Patch Changes

- 4818a7e: fix: make Interaction#update() register components automatically like the other methods
- d3a6f2c: chore(deps): update dependency @hono/node-server to v1.18.2
- 028b0d3: chore(deps): update dependency @types/bun to v1.2.18
- 2d28b80: chore(deps): update dependency @types/bun to v1.2.20
- 252dbfd: chore(deps): update dependency ws to v8.18.3
- 93641eb: fix: Made Message#edit, Message#forward, and Message#reply methods properly return a Message class
- f273125: feat: add a createPost function for forum channels
- 07a8385: fix: resolve TypeScript build errors in Web Crypto API usage

## 0.9.0

### Minor Changes

- 379b2b7: feat: Guild#fetchMembers method
- 4b4141d: feat: support commands only in specific guilds
- b5367f6: feat: add a Paginator class (implemented as a plugin)
- 891892a: feat: Poll support
- 7681111: fix: Clean up Listener types, provide raw data for overridden types
- e39de8e: feat: voice state for GuildMember
- 36ab053: feat: prechecks
- 1666d1d: feat: full command data route
- 6af69df: feat: name and description localizations
- 0852797: feat: OptionsHandler#getAttachment
- 8d01c89: feat: Fetch all channels in a guild
- 314b16f: feat: mount components when used, allowing for custom constructor setups
- 3cdcd07: feat: add new and improved global registering of components
- 4650235: feat: Caching
- 6b8c1b9: feat: add sharding to the forwarder plugin
- 314b16f: feat: implement a custom ID parser system for component data specific to each usage of a component
- 8f57795: feat: add fetchRole and fetchRoles methods on a guild
- 7b2b785: feat: Message#disableAllButtons
- 23ad89f: feat: more Guild properties
- 7b2b785: feat: one off components (e.g. confirmation prompts)
- e7e6da9: feat: add an error and docs page for missing components
- ebc7d8b: feat: add more validation for incoming options
- e0b6544: feat: command data plugin
- 7b2b785: feat: have Interaction#reply return a Message you can use
- 7681111: feat: ThreadMember structure
- 4b0dfff: feat: toString() methods to generate mention strings
- bebe424: feat: enforce the 25 choices limit with a console warning
- ed32210: feat: add a way to fetch a guildmember's permissions
- 6daed34: feat: Webhook support
- aeaa47a: feat: return a Message object when you use Channel#send

### Patch Changes

- 1a347b4: feat: add preferred locale to guild
- 4fa2e35: fix: ignore event filter on gateway plugins if not set
- 3591b56: fix(temp): add a patch workaround for https://github.com/buape/carbon/issues/247
- e2b2c69: Fixed gateway's reconnection system
- 8e80185: fix: don't assume that channels and members always exist
- c36a702: fix: update container id from 15 to 17
- bc4a36a: fix: allow description to be optional for commands
- 51df9d3: chore: bump dependencies
- fd678c2: fix: fixed sharding on createIdentifyPayload

## 0.8.0

### Minor Changes

- a095849: feat: components v2
- 98b165b: feat: support files in all MessagePayloads, not just interaction replies
- 50cc5c8: feat: return name and type for autocomplete's getFocused() options as well as value
- 4a1329f: feat: Gateway forwarder plugin to allow gateway events with a serverless http bot
- 4a1329f: feat: add gateway support for server runtimes

### Patch Changes

- cfacfd5: chore: update dependencies
- a095849: fix: make attachments work for standard interaction replies as well as channel sends
- cc80d95: feat: add better fetching for partials, allowing you to reassign with the full class data

## 0.7.0

### Minor Changes

- 4b8d474: feat: webhook events
- 29c323c: feat: command permissions
- 626f3c3: refactor: replace creating handle with new adapters

### Patch Changes

- 6d91c08: chore(deps): update dependency @types/bun to v1.1.18
- 137a2d9: chore: update dependencies
- e20d29c: fix: move base url option back
- c6c60a6: chore: remove beta tag for integrationTypes and contexts on commands
- d5d1488: fix: send allowedMentions to discord in correct format

## 0.6.1

### Patch Changes

- fix: invalid url for hono server
- 5d43f99: refactor: change env vars and options requirements

## 0.6.0

### Minor Changes

- 407d4d2: feat: Bump required node version to v20
- 6ab721f: refactor: move linked roles to core package
- 0802dc2: feat: add icon_url property to embed author object
- 8b489db: New Architecture

### Patch Changes

- c25cfac: fix: make embed data not required to create embed class
- f923485: fix: make ephemeral responses work properly
- Updated dependencies [407d4d2]
  - @buape/carbon-request@0.2.0

## 0.5.0

### Minor Changes

- 9e087a2: feat: add MessagePayload for replies and message sending
  This will allow you to pass just a string to reply with as the content, or the entire message payload.
- 40f797b: feat: add fetchers to client
- 63a6d07: feat: Add topic getter to all guild based text channels

### Patch Changes

- 3bf77fb: fix: `OptionsHandler#getMentionable` always returning user even when invalid
- d76feb7: fix: interaction#options should never be null
- 77b71ef: fix: don't require the user to cast types for button styles
- b29eefd: fix: correctly get options of subcommands and subcommandgroups
- a0074f0: refactor: add partial type parameters to structures to improve field types

## 0.4.2

### Patch Changes

- 6b73575: chore: readme cleanups
- Updated dependencies [6b73575]
  - @buape/carbon-request@0.1.1

## 0.4.1

### Patch Changes

- 5fdd006: fix: `ModalHandler` not awaiting modal run

## 0.4.0

### Minor Changes

- 28f252f: feat: wildcard command
- 50e360e: feat: new message properties and methods

### Patch Changes

- 558b73c: fix: `Client` constructor trying to use handlers being they have been initialized
- 4475a84: fix: set deferred to true in `acknowledge` methods
- 29f8493: fix: don't let new entry point commands block
- 5bc4b84: fix: actually pass `followUp` files to api
- 6239590: fix: component registering
- 0a22fa8: feat: add component interaction `update` method
- 9456bf0: fix: use defaultEphemeral for commands and components

## 0.3.2

### Patch Changes

- dcf5b44: feat: add support for interaction#acknowledge for modals
- c8e7c1c: feat: add followup messages for interactions

## 0.3.1

### Patch Changes

- c80ce0f: feat: embeds

## 0.3.0

### Minor Changes

- f8b608f: fix: new interaction verification
- 50c8200: feat: add ComponentInteraction#acknowledge
- a15bf55: feat: add fields handler
- 51d84c3: feat: add overloads for a required type for options and fields

## 0.2.0

### Minor Changes

- ad9666b: feat: Modal support

### Patch Changes

- 9e93027: feat: make components automatically registered

## 0.1.3

### Patch Changes

- fix: use Request instead of IRequestStrict for Client#handle

## 0.1.2

### Patch Changes

- 2bdc7f3: fix: OptionsHandler#getInteger was not typed correctly
- e79c435: feat: Allow users to use their own router instead of Carbon's router
- 917416a: deps: update dependency discord-api-types to v0.37.99

## 0.1.1

### Patch Changes

- 8438b8d: Add GuildMember structure

## 0.1.0

### Minor Changes

- 1a00131: Initial beta!

  Featuring interactions, commands, messages, subcommands, options, linked roles, and more!

### Patch Changes

- Updated dependencies [1a00131]
  - @buape/carbon-request@0.1.0
