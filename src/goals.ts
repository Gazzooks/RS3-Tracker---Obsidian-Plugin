import { App, Notice, TFile, Modal, Setting } from 'obsidian';
import { RS3PluginSettings } from './settings';
import { SKILL_NAMES } from './runemetrics';

// Standard RS3 XP table formulation up to 120
const XP_TABLE: number[] = [0];
let total = 0;
for (let i = 1; i <= 120; i++) {
	total += Math.floor(i + 300 * Math.pow(2, i / 7.0));
	const xp = Math.floor(total / 4);
	XP_TABLE.push(xp);
}
// Manually setting level 1 to 0 for index mapping convenience.
// XP_TABLE[level] will return the XP required for that level.
XP_TABLE[1] = 0;

export class RS3GoalModal extends Modal {
	skillName: string = '';
	targetLevel: string = '';
	onSubmit: (skill: string, level: number) => void;

	constructor(app: App, onSubmit: (skill: string, level: number) => void) {
		super(app);
		this.onSubmit = onSubmit;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'Set RS3 XP Goal' });

		new Setting(contentEl)
			.setName('Skill Name')
			.setDesc('e.g., Herblore, Attack, Fishing')
			.addText((text) =>
				text.onChange((value) => {
					this.skillName = value;
				})
			);

		new Setting(contentEl)
			.setName('Target Level')
			.setDesc('e.g., 99 or 120')
			.addText((text) =>
				text.onChange((value) => {
					this.targetLevel = value;
				})
			);

		new Setting(contentEl)
			.addButton((btn) =>
				btn
					.setButtonText('Set Goal')
					.setCta()
					.onClick(() => {
						const level = parseInt(this.targetLevel);
						if (!this.skillName || isNaN(level)) {
							new Notice("Invalid input. Please provide a skill and a numeric level.");
							return;
						}
						
						const formattedSkill = this.skillName.charAt(0).toUpperCase() + this.skillName.slice(1).toLowerCase();
						if (!SKILL_NAMES.includes(formattedSkill)) {
							new Notice(`${formattedSkill} is not a valid RS3 skill.`);
							return;
						}

						if (level < 2 || level > 120) {
							new Notice("Target level must be between 2 and 120.");
							return;
						}

						this.close();
						this.onSubmit(formattedSkill, level);
					})
			);
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}

export async function setRS3Goal(app: App, settings: RS3PluginSettings, skill: string, targetLevel: number) {
	if (!settings.rs3Username) {
		new Notice('Please set a RuneScape 3 username in the settings first.');
		return;
	}

	const cleanRoot = settings.rootFolder.replace(/\/$/, '');
	const filePath = `${cleanRoot}/${settings.rs3Username}/Profile.md`;
	const fileAbstract = app.vault.getAbstractFileByPath(filePath);

	if (!(fileAbstract instanceof TFile)) {
		new Notice(`Character note for ${settings.rs3Username} not found. Please fetch RuneMetrics first!`);
		return;
	}

	let fileContent = await app.vault.read(fileAbstract);
	
	const targetXP = XP_TABLE[targetLevel];
	const goalString = `- **${skill}**: Target Level ${targetLevel} (${targetXP.toLocaleString()} XP)\n`;

	// Inject the goal into the Character note
	if (fileContent.includes('## Goals')) {
		// Append to existing goals section
		fileContent = fileContent.replace('## Goals\n', `## Goals\n${goalString}`);
	} else {
		// Create new goals section before Skills
		fileContent = fileContent.replace('## Skills', `## Goals\n${goalString}\n## Skills`);
	}

	await app.vault.modify(fileAbstract, fileContent);
	new Notice(`Goal set: ${skill} level ${targetLevel}`);
}
