---
title: RedisStreamGatewayForwarderPlugin
description: Forwards gateway events to a Redis Stream (one stream per client) instead of
hidden: true
---

## class `RedisStreamGatewayForwarderPlugin`

Forwards gateway events to a Redis Stream (one stream per client) instead of
a signed HTTP webhook. Intended for trusted, internal delivery between a
gateway-connected forwarder process and a processor that consumes the
stream with `RedisStreamGatewayReceiverPlugin`.

Subscribe to `plugin.emitter.on("error", (error) => ...)` for delivery
and message-parsing failures. `GatewayPlugin` uses the same event for
WebSocket errors, and `ForwarderRuntime.attachForwarderErrorHandler`
subscribes to it for the base gateway connection. These failures occur in
a WebSocket message handler or a bounded executor's background retry loop.
Neither has an awaiting caller, so throwing there would produce an
unhandled promise rejection.

### Properties

| Name | Type | Required | Description |
|------|------|----------|-------------|
| id | `unknown` | Yes |  |
| options | `RedisStreamGatewayForwarderPluginOptions` | Yes |  |
| streamKey | `string` | No |  |
| guildAvailabilityCache | `Map<string, boolean>` | Yes |  |
| deliveryPolicy | `Required<RedisStreamDeliveryOptions>` | Yes |  |
| deliveryExecutor | `ReturnType<
		typeof createBoundedExecutor<DeliveryTask>
	>` | Yes |  |
| deliveryMetrics | `unknown` | Yes |  |
| failureReasons | `unknown` | Yes |  |
| registerClient | `(client: Client) => Promise<void>` | Yes |  |
| setupWebSocket | `() => void` | Yes |  |
| getDeliveryMetrics | `() => void` | Yes |  |
| enqueueDelivery | `(task: DeliveryTask) => void` | Yes |  |
| deliver | `(task: DeliveryTask) => void` | Yes |  |
| sendWithTimeout | `(task: DeliveryTask) => void` | Yes |  |
| getRetryDelay | `(attempt: number) => void` | Yes |  |
| trackFailure | `(reason: string, eventType: string) => void` | Yes |  |
