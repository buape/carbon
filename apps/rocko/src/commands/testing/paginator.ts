import {
	Command,
	type CommandInteraction,
	Container,
	Paginator,
	TextDisplay
} from "@buape/carbon"

export default class PaginatorCommand extends Command {
	name = "paginator"
	description = "Test the paginator with go-to-page functionality"

	async run(interaction: CommandInteraction) {
		const pageCount = 10
		const pages = Array.from({ length: pageCount }, (_, index) => ({
			allowedMentions: { parse: [] },
			components: [
				new Container(
					[
						new TextDisplay(
							`## Page ${index + 1}\nThis is page ${index + 1} out of ${pageCount} pages.`
						),
						new TextDisplay(
							"Use the buttons below to navigate. Click the page number to jump to a specific page."
						)
					],
					{ accentColor: 0x3498db }
				)
			]
		}))

		const paginator = new Paginator(pages, {
			client: interaction.client,
			userId: interaction.user?.id // Restrict to the user who ran the command
		})

		await paginator.send(interaction)
	}
}
