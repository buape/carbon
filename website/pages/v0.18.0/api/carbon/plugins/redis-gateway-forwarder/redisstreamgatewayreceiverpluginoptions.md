---
title: RedisStreamGatewayReceiverPluginOptions
hidden: true
---

## interface `RedisStreamGatewayReceiverPluginOptions`

### Properties

| Name | Type | Required | Description |
|------|------|----------|-------------|
| redis | `RedisStreamClient` | Yes | Non-blocking connection used for XGROUP/XACK/XAUTOCLAIM admin commands. |
| blockingRedis | `RedisStreamClient` | Yes | A dedicated connection (e.g. `redis.duplicate()`) used exclusively for the blocking XREADGROUP read loop. Keep this separate from `redis` and from connections used for other blocking commands or subscriptions. The connection can service other commands only after XREADGROUP returns. |
| consumerGroup | `string` | Yes | Redis consumer group name shared by every processor replica. |
| consumerName | `string` | Yes | Unique consumer name for this process/replica, e.g. `${hostname}:${pid}`. |
| streamKeyPrefix | `string` | No | Prefix used to derive the per-client stream key (`<prefix>:<clientId>`). Must match the sender's `streamKeyPrefix`.  @default "carbon:events" |
| blockMs | `number` | No | Maximum time, in milliseconds, for each `XREADGROUP` to block while waiting for new entries. Redis replies as soon as an entry arrives on any watched stream or the wait expires. During a lull, the timeout lets the receiver pick up streams added by `registerClient` and run periodic `XAUTOCLAIM` sweeps (see `autoclaimIntervalMs`).  @default 5000 |
| batchCount | `number` | No | Max entries read per stream per XREADGROUP call.  @default 50 |
| autoclaimIntervalMs | `number` | No | How often to sweep for stale pending entries from dead consumers, in ms.  @default 30_000 |
| autoclaimMinIdleMs | `number` | No | Minimum idle time before a pending entry is considered stale/claimable.  @default 30_000 |
| onBackpressure | `(clientId: string) => void` | No | Called when a client's event queue is full and an entry is left unacked. |
| onDeliverError | `(clientId: string, error: unknown) => void` | No | Called when dispatching an entry to a client's listeners throws. |
| onRegisterError | `(clientId: string, error: unknown) => void` | No | Called when creating a client's consumer group fails for a reason other than the group already existing (e.g. the stream's Redis is briefly unreachable). The receiver keeps watching the client. The receiver can read through the consumer group once a later `registerClient` call succeeds, including when Carbon recreates the client. |
| onDeliveryLatency | `(
		clientId: string,
		latencyMs: number,
		context: { isReplay: boolean }
	) => void` | No | Called for every entry successfully delivered to a client's listeners, with the end-to-end latency (ms) from when the forwarder first received the gateway event (the entry's `ts` field) to right now. `isReplay` is true when the receiver drains its own pending entries or claims an entry via an `XAUTOCLAIM` sweep, rather than reading a fresh entry with `>`. Track replay latency separately from steady-state latency: a high replay latency reflects recovery time after events such as a stalled consumer or a processor restart. |
