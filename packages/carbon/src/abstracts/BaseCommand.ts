import {
	ApplicationCommandType,
	ApplicationIntegrationType,
	type EntryPointCommandHandlerType,
	InteractionContextType,
	type RESTPostAPIApplicationCommandsJSONBody,
	type RESTPostAPIChatInputApplicationCommandsJSONBody
} from "discord-api-types/v10"
import type { Client } from "../classes/Client.js"
import type { Permission } from "../permissions.js"
import type { CommandMiddleware } from "../types/commandMiddleware.js"
import type {
	ApplicationCommandId,
	ArrayOrSingle,
	BrandedAPIApplicationCommand,
	ConditionalCommandOption,
	GuildId,
	GuildIdLike
} from "../types/index.js"
import type { BaseMessageInteractiveComponent } from "./BaseMessageInteractiveComponent.js"

/**
 * Represents the base data of a command that the user creates
 */
export abstract class BaseCommand {
	id?: ApplicationCommandId
	/**
	 * The name of the command (e.g. "ping" for /ping)
	 */
	abstract name: string
	/**
	 * A description of the command
	 */
	description?: string
	/**
	 * The localized name of the command
	 * @see https://discord.com/developers/docs/interactions/application-commands#localization
	 */
	nameLocalizations?: Record<string, string>
	/**
	 * The localized description of the command
	 * @see https://discord.com/developers/docs/interactions/application-commands#localization
	 */
	descriptionLocalizations?: Record<string, string>
	/**
	 * Whether the command response should be automatically deferred.
	 * Can be a boolean or a function that receives the interaction and returns a boolean.
	 */
	defer: boolean | ConditionalCommandOption = false
	/**
	 * Whether the command response should be ephemeral.
	 * Can be a boolean or a function that receives the interaction and returns a boolean.
	 */
	ephemeral: boolean | ConditionalCommandOption = false
	/**
	 * The type of the command
	 */
	abstract type: ApplicationCommandType
	/**
	 * Whether the command is age-restricted.
	 * @default false
	 */
	nsfw?: boolean
	/**
	 * The places this command can be used in
	 */
	integrationTypes: ApplicationIntegrationType[] = [
		ApplicationIntegrationType.GuildInstall,
		ApplicationIntegrationType.UserInstall
	]
	/**
	 * The contexts this command can be used in
	 */
	contexts: InteractionContextType[] = [
		InteractionContextType.Guild,
		InteractionContextType.BotDM,
		InteractionContextType.PrivateChannel
	]

	/**
	 * The default permission that a user needs to have to use this command.
	 * This can be overridden by server admins.
	 */
	permission?: ArrayOrSingle<(typeof Permission)[keyof typeof Permission]>

	/**
	 * The components that this command uses.
	 * These will be registered with the client when the command is initialized.
	 */
	components?: BaseMessageInteractiveComponent[]

	/**
	 * Middleware hooks that run around this command's lifecycle.
	 *
	 * - `before` runs before `defer`, `preCheck`, and `run`
	 * - `after` runs in a `finally` block with status and timing metadata
	 */
	middlewares?: CommandMiddleware[]

	/**
	 * The guild IDs this command should be deployed to (guild-specific deployment).
	 * If not set, the command is deployed globally.
	 */
	guildIds?: GuildIdLike[]

	/**
	 * The handler for an entry point command.
	 * Only used for command type `PrimaryEntryPoint`.
	 */
	handler?: EntryPointCommandHandlerType

	/**
	 * Serializes the command into a JSON object that can be sent to Discord
	 * @internal
	 */
	serialize() {
		if (
			this.type === ApplicationCommandType.PrimaryEntryPoint &&
			this.guildIds &&
			this.guildIds.length > 0
		) {
			throw new Error("Primary Entry Point commands cannot be guild-scoped")
		}

		if (this.type === ApplicationCommandType.ChatInput) {
			const data: RESTPostAPIApplicationCommandsJSONBody = {
				name: this.name,
				name_localizations: this.nameLocalizations,
				description: this.description ?? "",
				description_localizations: this.descriptionLocalizations,
				type: this.type,
				options: this.serializeOptions(),
				nsfw: this.nsfw,
				integration_types: this.integrationTypes,
				contexts: this.contexts,
				default_member_permissions: Array.isArray(this.permission)
					? this.permission.reduce((a, p) => a | p, 0n).toString()
					: this.permission
						? `${this.permission}`
						: null
			}

			return data
		}

		if (this.type === ApplicationCommandType.PrimaryEntryPoint) {
			const data: RESTPostAPIApplicationCommandsJSONBody = {
				name: this.name,
				name_localizations: this.nameLocalizations,
				type: this.type,
				handler: this.handler,
				nsfw: this.nsfw,
				integration_types: this.integrationTypes,
				contexts: this.contexts,
				default_member_permissions: Array.isArray(this.permission)
					? this.permission.reduce((a, p) => a | p, 0n).toString()
					: this.permission
						? `${this.permission}`
						: null
			}

			return data
		}

		const data: RESTPostAPIApplicationCommandsJSONBody = {
			name: this.name,
			name_localizations: this.nameLocalizations,
			type: this.type,
			nsfw: this.nsfw,
			integration_types: this.integrationTypes,
			contexts: this.contexts,
			default_member_permissions: Array.isArray(this.permission)
				? this.permission.reduce((a, p) => a | p, 0n).toString()
				: this.permission
					? `${this.permission}`
					: null
		}

		return data
	}

	/**
	 * Serializes the options of the command into a JSON object that can be sent to Discord
	 * @internal
	 */
	abstract serializeOptions(): RESTPostAPIChatInputApplicationCommandsJSONBody["options"]

	async getMention(client: Client): Promise<string> {
		if (this.id) return `</${this.name}:${this.id}>`
		const commands = await client.getDiscordCommands()
		const match = this.findMatchingCommand(commands)
		if (!match) return `/${this.name}`
		this.id = match.id
		return `</${this.name}:${this.id}>`
	}

	private findMatchingCommand(commands: BrandedAPIApplicationCommand[]) {
		return commands.find((cmd) => {
			if (cmd.name !== this.name) return false
			if (cmd.type !== this.type) return false
			if (!cmd.guild_id) {
				return !this.guildIds || this.guildIds.length === 0
			}
			return this.guildIds?.includes(cmd.guild_id as GuildId) ?? true
		})
	}
}
