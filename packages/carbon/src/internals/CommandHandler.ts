import {
	type APIApplicationCommandAutocompleteInteraction,
	type APIApplicationCommandInteraction,
	type APIApplicationCommandSubcommandGroupOption,
	ApplicationCommandOptionType,
	ApplicationCommandType
} from "discord-api-types/v10"
import { Base } from "../abstracts/Base.js"
import type { BaseMessageInteractiveComponent } from "../abstracts/BaseMessageInteractiveComponent.js"
import { Command } from "../classes/Command.js"
import { CommandWithSubcommandGroups } from "../classes/CommandWithSubcommandGroups.js"
import { CommandWithSubcommands } from "../classes/CommandWithSubcommands.js"
import type {
	CommandExecutionStatus,
	CommandMiddleware
} from "../types/commandMiddleware.js"
import { defaultLogger } from "../utils/logger.js"
import { AutocompleteInteraction } from "./AutocompleteInteraction.js"
import { CommandInteraction } from "./CommandInteraction.js"

export class CommandHandler extends Base {
	private getSubcommand(
		command: CommandWithSubcommands,
		rawInteraction:
			| APIApplicationCommandAutocompleteInteraction
			| APIApplicationCommandInteraction
	): Command {
		if (rawInteraction.data.type !== ApplicationCommandType.ChatInput) {
			throw new Error("Subcommands must be used with ChatInput")
		}
		const data = rawInteraction.data
		const subcommand = command.subcommands.find(
			(x) => x.name === data.options?.[0]?.name
		)
		if (!subcommand) throw new Error("Subcommand not found")

		return subcommand
	}

	private getCommand(
		rawInteraction:
			| APIApplicationCommandAutocompleteInteraction
			| APIApplicationCommandInteraction
	): Command {
		let command = this.client.commands.find(
			(x) => x.name === rawInteraction.data.name
		)
		if (!command) command = this.client.commands.find((x) => x.name === "*")
		if (!command) throw new Error("Command not found")

		if (command instanceof CommandWithSubcommandGroups) {
			if (rawInteraction.data.type !== ApplicationCommandType.ChatInput) {
				throw new Error("Subcommand groups must be used with ChatInput")
			}
			const data = rawInteraction.data
			const subcommandGroupName = data.options?.find(
				(x) => x.type === ApplicationCommandOptionType.SubcommandGroup
			)?.name
			if (!subcommandGroupName) {
				try {
					return this.getSubcommand(command, rawInteraction)
				} catch {
					throw new Error("No subcommand group name or subcommand found")
				}
			}

			const subcommandGroup = command.subcommandGroups.find(
				(x) => x.name === subcommandGroupName
			)

			if (!subcommandGroup) throw new Error("Subcommand group not found")

			const subcommandGroupOption = data.options?.find(
				(x) => x.type === ApplicationCommandOptionType.SubcommandGroup
			) as APIApplicationCommandSubcommandGroupOption | undefined
			if (!subcommandGroupOption) throw new Error("No subcommand group option")

			const subcommandName = subcommandGroupOption.options?.find(
				(x) => x.type === ApplicationCommandOptionType.Subcommand
			)?.name
			if (!subcommandName) throw new Error("No subcommand name")

			const subcommand = subcommandGroup.subcommands.find(
				(x) => x.name === subcommandName
			)

			if (!subcommand) throw new Error("Subcommand not found")

			return subcommand
		}

		if (command instanceof CommandWithSubcommands) {
			return this.getSubcommand(command, rawInteraction)
		}

		if (command instanceof Command) {
			return command
		}

		throw new Error("Command is not a valid command type")
	}
	/**
	 * Handle a command interaction
	 * @internal
	 */
	async handleCommandInteraction(
		rawInteraction: APIApplicationCommandInteraction
	) {
		return await this.client.instrumentation.run(
			"discord.interaction.command",
			{
				"discord.command.name": rawInteraction.data.name,
				"discord.command.type": rawInteraction.data.type
			},
			() => this.handleCommandInteractionInternal(rawInteraction)
		)
	}

	private async handleCommandInteractionInternal(
		rawInteraction: APIApplicationCommandInteraction
	) {
		const command = this.getCommand(rawInteraction)
		if (!command) return false

		if (command.components) {
			for (const component of command.components as BaseMessageInteractiveComponent[]) {
				this.client.componentHandler.registerComponent(component)
			}
		}

		const interaction = new CommandInteraction({
			client: this.client,
			data: rawInteraction,
			defaults: {
				ephemeral:
					typeof command.ephemeral === "function"
						? false // Will be resolved later after interaction is created
						: command.ephemeral
			},
			processingCommand: command
		})

		const middlewares: CommandMiddleware[] = [
			...this.client.commandMiddlewares,
			...(command.middlewares ?? [])
		]
		const startedAt = Date.now()
		let status: CommandExecutionStatus = "success"
		let error: unknown

		try {
			// Resolve ephemeral setting if it's a function
			if (typeof command.ephemeral === "function") {
				interaction.setDefaultEphemeral(command.ephemeral(interaction))
			}

			for (const middleware of middlewares) {
				const middlewareResult = await middleware.before?.({
					client: this.client,
					command,
					interaction,
					startedAt,
					phase: "before",
					status: "running"
				})

				if (middlewareResult === false) {
					status = "middleware-blocked"
					return false
				}
			}

			// Resolve defer setting if it's a function
			const shouldDefer =
				typeof command.defer === "function"
					? command.defer(interaction)
					: command.defer

			if (shouldDefer) {
				await interaction.defer()
			}
			if ((await command.preCheck(interaction)) !== true) {
				status = "precheck-failed"
				return false
			}

			const run = () => command.run(interaction)
			const execute = this.client.cooldowns
				? await this.client.cooldowns.prepare(command, interaction, run)
				: run
			if (!execute) {
				status = "precheck-failed"
				return false
			}

			const result = await execute()
			status = "success"
			return result
		} catch (e: unknown) {
			status = "error"
			error = e
			this.client.instrumentation.emit("carbon.interaction.handler.error", {
				handler: "command"
			})
			this.client.options?.testHooks?.emit?.({
				type: "handler:error",
				handler: "command",
				error: e
			})
			if (this.client.options?.testHooks?.throwHandlerErrors) throw e
			;(this.client.logger ?? defaultLogger).error(e)
		} finally {
			const endedAt = Date.now()
			this.client.instrumentation?.emit("carbon.interaction.command.outcome", {
				command: command.name,
				status
			})
			for (const middleware of middlewares) {
				try {
					await middleware.after?.({
						client: this.client,
						command,
						interaction,
						startedAt,
						endedAt,
						durationMs: endedAt - startedAt,
						phase: "after",
						status,
						error
					})
				} catch (middlewareError: unknown) {
					;(this.client.logger ?? defaultLogger).error(middlewareError)
				}
			}
		}
	}
	async handleAutocompleteInteraction(
		rawInteraction: APIApplicationCommandAutocompleteInteraction
	) {
		return await this.client.instrumentation.run(
			"discord.interaction.autocomplete",
			{ "discord.command.name": rawInteraction.data.name },
			() => this.handleAutocompleteInteractionInternal(rawInteraction)
		)
	}

	private async handleAutocompleteInteractionInternal(
		rawInteraction: APIApplicationCommandAutocompleteInteraction
	) {
		const command = this.getCommand(rawInteraction)
		if (!command) return false

		const interaction = new AutocompleteInteraction({
			client: this.client,
			data: rawInteraction,
			defaults: {
				ephemeral:
					typeof command.ephemeral === "function"
						? false // Autocomplete interactions don't use ephemeral typically, but resolve for consistency
						: command.ephemeral
			},
			processingCommand: command
		})

		try {
			const command = this.getCommand(rawInteraction)
			if ((await command.preCheck(interaction)) !== true) return false

			// Check if the focused option has its own autocomplete function
			const focusedOption = interaction.options.getFocused()
			if (focusedOption && command.options) {
				const optionDefinition = command.options.find(
					(opt) => opt.name === focusedOption.name
				)
				if (
					optionDefinition &&
					"autocomplete" in optionDefinition &&
					typeof optionDefinition.autocomplete === "function"
				) {
					return await optionDefinition.autocomplete(interaction)
				}
			}

			// Fall back to command-level autocomplete
			return await command.autocomplete(interaction)
		} catch (e: unknown) {
			this.client.instrumentation.emit("carbon.interaction.handler.error", {
				handler: "autocomplete"
			})
			this.client.options?.testHooks?.emit?.({
				type: "handler:error",
				handler: "autocomplete",
				error: e
			})
			if (this.client.options?.testHooks?.throwHandlerErrors) throw e
			;(this.client.logger ?? defaultLogger).error(e)
		}
	}
}
