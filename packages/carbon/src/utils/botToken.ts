const botTokenPrefixPattern = /^Bot\s+/i
const snowflakePattern = /^\d{17,20}$/

export const deriveClientIdFromBotToken = (token: string): string => {
	const encodedId = token.replace(botTokenPrefixPattern, "").split(".")[0]
	const clientId = encodedId ? decodeBase64Url(encodedId) : ""
	if (!snowflakePattern.test(clientId)) {
		throw new Error(
			"Provide a client ID or a bot token containing a valid client ID"
		)
	}

	return clientId
}

const decodeBase64Url = (value: string): string => {
	const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
	const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")

	if (typeof atob === "function") {
		return atob(padded)
	}

	if (typeof Buffer !== "undefined") {
		return Buffer.from(padded, "base64").toString("utf8")
	}

	throw new Error("No base64 decoder available")
}
