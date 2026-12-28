import {
	Button,
	type ButtonInteraction,
	Collapsible,
	Command,
	type CommandInteraction,
	Container,
	Row,
	Separator,
	TextDisplay
} from "@buape/carbon"

class ItemButton extends Button {
	customId = "collapsible-item"
	label = "Clicked!"

	async run(interaction: ButtonInteraction) {
		await interaction.reply({
			allowedMentions: { parse: [] },
			content: "You clicked a button inside a collapsible!",
			ephemeral: true
		})
	}
}

export default class CollapsibleCommand extends Command {
	name = "collapsible"
	description = "Test the collapsible component"
	defer = true

	async run(interaction: CommandInteraction) {
		await interaction.reply({
			allowedMentions: { parse: [] },
			components: [
				new Container([
					new TextDisplay("Here is a collapsible inside a container:"),
					new Collapsible([
						{
							label: "Getting started",
							description: "How to use the collapsible component",
							expanded: true,
							components: [
								new TextDisplay(
									"This item is expanded by default. Collapsibles can hold text, media and more."
								)
							]
						},
						{
							label: "Interactive components",
							components: [
								new TextDisplay("Buttons work inside collapsible items:"),
								new Row([new ItemButton()])
							]
						},
						{
							label: "Media",
							components: [
								new TextDisplay("Collapsibles can hold anything you like."),
								new Separator()
							]
						}
					])
				])
			]
		})
	}
}
