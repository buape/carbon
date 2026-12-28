import {
	type APIApplicationCommandBasicOption,
	ApplicationCommandType
} from "discord-api-types/v10"
import { BaseCommand } from "../abstracts/BaseCommand.js"
import { enforceChoicesLimit } from "../functions/enforceChoicesLimit.js"
import type { AutocompleteInteraction } from "../internals/AutocompleteInteraction.js"
import type { CommandInteraction } from "../internals/CommandInteraction.js"

export type CommandOption =
	| APIApplicationCommandBasicOption
	| (Omit<APIApplicationCommandBasicOption, "autocomplete"> & {
			autocomplete: (interaction: AutocompleteInteraction) => Promise<void>
	  })

export type CommandOptions = CommandOption[]

/**
 * Represents a standard command that the user creates
 */
export abstract class Command extends BaseCommand {
	/**
	 * The options that the user passes along with the command in Discord
	 */
	options?: CommandOptions

	/**
	 * The type of command, either ChatInput, User, or Message. User and Message are context menu commands.
	 * @default ChatInput
	 */
	type: ApplicationCommandType = ApplicationCommandType.ChatInput

	/**
	 * The function that is called when the command is ran
	 * @param interaction The interaction that triggered the command
	 */
	abstract run(interaction: CommandInteraction): unknown | Promise<unknown>

	/**
	 * The function that is called when the command's autocomplete is triggered.
	 * @param interaction The interaction that triggered the autocomplete
	 * @remarks You are expected to `override` this function to provide your own autocomplete functionality.
	 */
	public async autocomplete(
		interaction: AutocompleteInteraction
	): Promise<void> {
		throw new Error(
			`The ${interaction.rawData.data.name} command does not support autocomplete`
		)
	}

	/**
	 * The function that is called before the command runs or handles autocomplete.
	 * You can use this to run things such as cooldown checks, extra permission checks, etc.
	 * If this returns anything other than `true`, the command or autocomplete handler will not run.
	 * @param interaction The interaction that triggered the command
	 * @returns Whether the command should continue to run
	 */
	public async preCheck(
		interaction: CommandInteraction | AutocompleteInteraction
	): Promise<true | unknown> {
		return !!interaction
	}

	/**
	 * @internal
	 */
	serializeOptions() {
		const processedOptions = this.options?.map((option) => {
			if (
				"autocomplete" in option &&
				typeof option.autocomplete === "function"
			) {
				const { autocomplete, ...rest } = option
				return {
					...rest,
					autocomplete: true
				} as APIApplicationCommandBasicOption
			}

			return option as APIApplicationCommandBasicOption
		})

		return enforceChoicesLimit(processedOptions)
	}
}
