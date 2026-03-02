import { App, Notice, TFile } from 'obsidian';
import { RS3PluginSettings } from './settings';
import { fetchRuneMetrics } from './runemetrics';

export async function startRS3Session(app: App, settings: RS3PluginSettings) {
	new Notice('Starting RS3 Session...');

	const date = new Date();
	const dateString = date.toISOString().split('T')[0];
	const timeString = date.toTimeString().split(' ')[0].substring(0, 5);
	const sessionTitle = `Session - ${dateString}`;

	const { rootFolder, rs3Username } = settings;
	
	if (!rs3Username) {
		new Notice('Please set a RuneScape 3 username in the settings first.');
		return;
	}

	const cleanRoot = rootFolder.replace(/\/$/, '');
	const sessionFolder = `${cleanRoot}/${rs3Username}/Sessions`;

	// Ensure folder hierarchy exists recursively
	try {
		if (cleanRoot && !app.vault.getAbstractFileByPath(cleanRoot)) {
			await app.vault.createFolder(cleanRoot);
		}
		if (!app.vault.getAbstractFileByPath(`${cleanRoot}/${rs3Username}`)) {
			await app.vault.createFolder(`${cleanRoot}/${rs3Username}`);
		}
		if (!app.vault.getAbstractFileByPath(sessionFolder)) {
			await app.vault.createFolder(sessionFolder);
		}
	} catch (e) {
		console.log("Folder creation error (might already exist):", e);
	}

	const filePath = `${sessionFolder}/${sessionTitle}.md`;
	const fileAbstract = app.vault.getAbstractFileByPath(filePath);

	if (fileAbstract instanceof TFile) {
		new Notice(`Session note for ${dateString} already exists! Opening it...`);
		app.workspace.getLeaf(false).openFile(fileAbstract);
		return;
	}

	let startingXP = 'Unknown';
	try {
		if (rs3Username) {
			const { profile } = await fetchRuneMetrics(rs3Username);
			startingXP = profile.totalxp.toLocaleString();
		}
	} catch (e) {
		console.log('Failed to fetch starting XP for session', e);
	}

	const content = `---
date: ${dateString}
time: ${timeString}
type: session
starting_xp: ${startingXP}
---

# RS3 Session: ${dateString}

## Goals
- [ ] 

## Notes
- 

## Loot Summary
| Item | Quantity | Estimated Value |
| ---- | -------- | --------------- |
|      |          |                 |

## Ending Stats
- **Ending XP**: 
- **XP Gained**: 
`;

	try {
		const newFile = await app.vault.create(filePath, content);
		new Notice(`Created session note for ${dateString}`);
		app.workspace.getLeaf(false).openFile(newFile);
	} catch (e) {
		console.error("Failed to create session note", e);
		new Notice("Failed to create session note. Check console for details.");
	}
}
