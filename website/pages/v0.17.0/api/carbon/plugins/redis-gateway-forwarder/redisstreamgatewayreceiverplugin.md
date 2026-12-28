---
title: RedisStreamGatewayReceiverPlugin
description: Receives gateway events from Redis Streams (one stream per client),
hidden: true
---

## class `RedisStreamGatewayReceiverPlugin`

Receives gateway events from Redis Streams (one stream per client),
multiplexed through a single blocking XREADGROUP loop shared across every
client `registerClient`s this plugin instance with. Meant to be
instantiated once and passed to a `ClientManager`'s shared `initialPlugins`
(the same pattern `SayPlugin`/`CommandDataPlugin` already rely on), so
`registerClient` is called once per tenant `Client`.

Use `onRegisterError`, `onDeliverError`, and `onBackpressure` to log and
handle failures in the host application. Carbon starts `registerClient`
from the synchronous `Client` constructor without awaiting it and runs the
read loop as a detached background task. Throwing in either path would
produce an unhandled promise rejection, which can crash the process.

### Properties

| Name | Type | Required | Description |
|------|------|----------|-------------|
| id | `unknown` | Yes |  |
| options | `Required<
		Pick<
			RedisStreamGatewayReceiverPluginOptions,
			| "redis"
			| "blockingRedis"
			| "consumerGroup"
			| "consumerName"
			| "streamKeyPrefix"
			| "blockMs"
			| "batchCount"
			| "autoclaimIntervalMs"
			| "autoclaimMinIdleMs"
		>
	> &
		Pick<
			RedisStreamGatewayReceiverPluginOptions,
			| "onBackpressure"
			| "onDeliverError"
			| "onRegisterError"
			| "onDeliveryLatency"
		>` | Yes |  |
| watchedStreams | `unknown` | Yes |  |
| backoffUntil | `unknown` | Yes |  |
| backoffAttempt | `unknown` | Yes |  |
| loopRunning | `unknown` | Yes |  |
| stopRequested | `unknown` | Yes |  |
| lastAutoclaimAt | `unknown` | Yes |  |
| metrics | `unknown` | Yes |  |
| registerClient | `(client: Client) => Promise<void>` | Yes |  |
| detach | `(clientId: string) => void` | Yes | Stops watching a client's stream. The stream and its consumer group stay in Redis so the client can resume processing pending entries when re-enabled. |
| stop | `() => void` | Yes | Signals the read loop to stop after its current blocking call returns (up to `blockMs`). The injected connections stay open. The caller owns them and can disconnect `blockingRedis` immediately after calling `stop()` for a faster shutdown. |
| getMetrics | `() => void` | Yes |  |
| bindCommand | `(client: RedisStreamClient, name: "xgroup" | "xack" | "xautoclaim" | "xreadgroup") => (...args: (string | number)[]) => Promise<unknown>` | Yes |  |
| isBackedOff | `(streamKey: string) => boolean` | Yes |  |
| setBackoff | `(streamKey: string) => void` | Yes |  |
| clearBackoff | `(streamKey: string) => void` | Yes |  |
| getBackoffWaitMs | `(streams: Array<{ streamKey: string }>) => number` | Yes | Milliseconds until the soonest backoff among `streams` clears, so a fully-backed-off loop iteration can sleep exactly that long instead of polling on a fixed interval. |
| runLoop | `() => Promise<void>` | Yes |  |
| drainPending | `(watched: Array<{ streamKey: string }>) => Promise<void>` | Yes |  |
| readNewEntries | `(watched: Array<{ streamKey: string }>) => Promise<void>` | Yes |  |
| processResult | `(result: [
			streamKey: string,
			entries: [id: string, fields: string[] | null][]
		][], { isReplay }: { isReplay: boolean }) => Promise<void>` | Yes |  |
| runAutoclaimSweep | `(watched: Array<{ streamKey: string }>) => Promise<void>` | Yes |  |
| ack | `(streamKey: string, id: string) => Promise<void>` | Yes |  |
