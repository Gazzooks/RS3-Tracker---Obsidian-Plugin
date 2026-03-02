import { App, Notice, Plugin, TFile } from 'obsidian';
import { RS3SettingTab } from './settingsTab';
import { RS3PluginSettings, DEFAULT_SETTINGS } from './settings';
import { fetchRuneMetrics, generateCharacterNoteContent } from './runemetrics';
import { startRS3Session } from './session';
import { fetchGEPrice, RS3ItemSearchModal } from './ge';
import { setRS3Goal, RS3GoalModal } from './goals';
import { generateDnDTracker } from './dnd';
import { generateRS3Dashboard } from './dashboard';
import { solveClueScroll, generateClueTracker } from './clues';
import { calculateGeProfit } from './ge';
import { fetchActivePortables } from './portables';

export default class RS3Plugin extends Plugin {
	settings: RS3PluginSettings;

	async onload() {
		await this.loadSettings();

		// This adds a settings tab so the user can configure various aspects of the plugin
		this.addSettingTab(new RS3SettingTab(this.app, this));

		// Command: Fetch RuneMetrics
		this.addCommand({
			id: 'fetch-runemetrics',
			name: 'Fetch RuneMetrics for User',
			callback: () => {
				this.handleFetchRuneMetrics(this.settings.rs3Username);
			}
		});

		// Command: Start Session
		this.addCommand({
			id: 'start-rs3-session',
			name: 'Start RS3 Session',
			callback: () => {
				startRS3Session(this.app, this.settings);
			}
		});



		// Command: Search RS3 Wiki
		this.addCommand({
			id: 'search-rs3-wiki',
			name: 'Search RS3 Wiki',
			editorCallback: (editor) => {
				const selection = editor.getSelection();
				if (selection) {
					window.open('https://runescape.wiki/w/Special:Search?search=' + encodeURIComponent(selection.trim()));
				} else {
					new RS3ItemSearchModal(this.app, 'Enter search term for RS3 Wiki', (searchTerm) => {
						if (searchTerm) {
							window.open('https://runescape.wiki/w/Special:Search?search=' + encodeURIComponent(searchTerm.trim()));
						}
					}).open();
				}
			}
		});



		// Command: Generate Dashboard
		this.addCommand({
			id: 'generate-rs3-dashboard',
			name: 'Generate RS3 Dataview Dashboard',
			callback: () => {
				generateRS3Dashboard(this.app, this.settings);
			}
		});



		// Custom Protocol Handler for Dashboard Links (obsidian://rs3?cmd=...)
		this.registerObsidianProtocolHandler('rs3', (params) => {
			if (params.cmd === 'ge') {
				new RS3ItemSearchModal(this.app, 'Enter Item Name for GE Lookup', (itemName) => {
					fetchGEPrice(itemName);
				}).open();
			} else if (params.cmd === 'wiki') {
				new RS3ItemSearchModal(this.app, 'Enter search term for RS3 Wiki', (searchTerm) => {
					if (searchTerm) {
						window.open('https://runescape.wiki/w/Special:Search?search=' + encodeURIComponent(searchTerm.trim()));
					}
				}).open();
			} else if (params.cmd === 'session') {
				startRS3Session(this.app, this.settings);
			} else if (params.cmd === 'goal') {
				if (!this.settings.rs3Username) {
					new Notice('Please set a RuneScape 3 username in the settings first.');
					return;
				}
				new RS3GoalModal(this.app, (skill, level) => {
					setRS3Goal(this.app, this.settings, skill, level);
				}).open();
			} else if (params.cmd === 'runemetrics') {
				this.handleFetchRuneMetrics(this.settings.rs3Username);
			} else if (params.cmd === 'dnd') {
				generateDnDTracker(this.app, this.settings);
			} else if (params.cmd === 'profit') {
				new RS3ItemSearchModal(this.app, 'Enter Amount & Item (e.g. "1000 Noxious scythe")', (inputStr) => {
					calculateGeProfit(inputStr);
				}).open();
			} else if (params.cmd === 'portables') {
				fetchActivePortables(this.app, this.settings);
			} else if (params.cmd === 'cluelog') {
				generateClueTracker(this.app, this.settings);
			}
		});
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async handleFetchRuneMetrics(username: string) {
		if (!username) {
			new Notice('Please set a RuneScape 3 username in the settings first.');
			return;
		}

		new Notice(`Fetching RuneMetrics for ${username}...`);
		try {
			const data = await fetchRuneMetrics(username);
			const content = generateCharacterNoteContent(username, data);
			
			const { rootFolder } = this.settings;
			const cleanRoot = rootFolder.replace(/\/$/, '');
			const playerFolder = `${cleanRoot}/${username}`;
			
			// Ensure folder hierarchy exists recursively
			try {
				if (cleanRoot && !this.app.vault.getAbstractFileByPath(cleanRoot)) {
					await this.app.vault.createFolder(cleanRoot);
				}
				if (!this.app.vault.getAbstractFileByPath(playerFolder)) {
					await this.app.vault.createFolder(playerFolder);
				}
			} catch (e) {
				console.log("Folder creation error (might already exist):", e);
			}

			const filePath = `${playerFolder}/Profile.md`;
			const fileAbstract = this.app.vault.getAbstractFileByPath(filePath);

			if (fileAbstract instanceof TFile) {
				await this.app.vault.modify(fileAbstract, content);
				new Notice(`Updated character note for ${username}`);
			} else {
				await this.app.vault.create(filePath, content);
				new Notice(`Created character note for ${username}`);
			}
		} catch (error) {
			console.error("Failed to fetch RuneMetrics:", error);
			new Notice(`Failed to fetch RuneMetrics for ${username}. Check console for details.`);
		}
	}
}
