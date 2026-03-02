import { App, PluginSettingTab, Setting, Plugin } from 'obsidian';
import { RS3PluginSettings } from './settings';

export class RS3SettingTab extends PluginSettingTab {
	plugin: any;

	constructor(app: App, plugin: any) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();
		containerEl.createEl('h2', {text: 'Settings for RS3 Tracker'});

		new Setting(containerEl)
			.setName('RS3 Username')
			.setDesc('Your default RuneScape 3 character name. This is used to create specific folders for your character.')
			.addText(text => text
				.setPlaceholder('Enter your username')
				.setValue(this.plugin.settings.rs3Username)
				.onChange(async (value) => {
					this.plugin.settings.rs3Username = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Root Folder')
			.setDesc('The top-level folder where all generated notes (Profiles, Sessions, D&D Trackers) will be saved.')
			.addText(text => text
				.setPlaceholder('RuneScape 3 Tracker')
				.setValue(this.plugin.settings.rootFolder)
				.onChange(async (value) => {
					this.plugin.settings.rootFolder = value;
					await this.plugin.saveSettings();
				}));
	}
}
