import { Command, type CommandInteraction } from "@buape/carbon"

export default class EmojiCommand extends Command {
	name = "emoji"
	description = "Application Emoji Test"
	defer = true

	async run(interaction: CommandInteraction) {
		const emoji = await interaction.client.emoji.getByName("carbon")
		await interaction.reply({
			allowedMentions: { parse: [] },
			content: `${emoji ?? "No emoji found"}`
		})
	}
}
