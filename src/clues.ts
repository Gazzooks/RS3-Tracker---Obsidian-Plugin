import { App, Notice, requestUrl } from 'obsidian';
import { RS3PluginSettings } from './settings';
import { RS3ItemSearchModal } from './ge';

/**
 * Searches the RS3 Wiki for a clue scroll solution and opens it
 * or attempts to parse the quick-solution if possible.
 */
export async function solveClueScroll(app: App, settings: RS3PluginSettings, clueText: string) {
	if (!clueText) return;

	new Notice(`Searching wiki for clue: ${clueText}...`);
	
	// Open the wiki search page directly for the clue text
	// The wiki is usually smart enough to redirect exact anagrams/coordinates
	const searchUrl = `https://runescape.wiki/w/Special:Search?search=${encodeURIComponent(clueText.trim())}`;
	window.open(searchUrl);
}

/**
 * Generates a blank Clue Log template table in the user's folder
 */
export async function generateClueTracker(app: App, settings: RS3PluginSettings) {
	new Notice('Generating Clue Tracker...');

	if (!settings.rs3Username) {
		new Notice('Please set a RuneScape 3 username in the settings first.');
		return;
	}

	const cleanRoot = settings.rootFolder.replace(/\/$/, '');
	const playerFolder = `${cleanRoot}/${settings.rs3Username}`;
	const dndFolder = `${playerFolder}/DnD`;

	// Ensure folders exist
	try {
		if (cleanRoot && !app.vault.getAbstractFileByPath(cleanRoot)) {
			await app.vault.createFolder(cleanRoot);
		}
		if (!app.vault.getAbstractFileByPath(playerFolder)) {
			await app.vault.createFolder(playerFolder);
		}
		if (!app.vault.getAbstractFileByPath(dndFolder)) {
			await app.vault.createFolder(dndFolder);
		}
	} catch (e) {
		console.log("Folder creation error (might already exist):", e);
	}

	const dateStr = window.moment().format('YYYY-MM-DD');
	const fileName = `${dndFolder}/${dateStr} - Clue Log.md`;

	const content = `---
type: cluelog
date: ${dateStr}
---

# 📜 Clue Scroll Log - ${dateStr}

Log your rewards for today's clue hunting session here!

## 🟢 Easy Clues
| Clue # | Value | Notable Loot |
| :--- | :--- | :--- |
| 1 | | |
| 2 | | |
| 3 | | |

## 🔵 Medium Clues
| Clue # | Value | Notable Loot |
| :--- | :--- | :--- |
| 1 | | |
| 2 | | |

## 🟣 Hard/Elite Clues
| Tier | Value | Notable Loot |
| :--- | :--- | :--- |
| Hard | | |
| Elite | | |

## 🟠 Master Clues
| Clue # | Value | Notable Loot / Broadcast? |
| :--- | :--- | :--- |
| 1 | | |
`;

	try {
		const newFile = await app.vault.create(fileName, content);
		new Notice(`Created Clue Tracker for ${dateStr}`);
		app.workspace.getLeaf(false).openFile(newFile);
	} catch (e) {
		console.error("Failed to create Clue Tracker", e);
		new Notice("A Clue Tracker for today already exists!");
	}
}
