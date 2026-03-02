import { App, Notice, TFile } from 'obsidian';
import { RS3PluginSettings } from './settings';

export async function generateRS3Dashboard(app: App, settings: RS3PluginSettings) {
	new Notice('Generating RS3 Dashboard...');

	if (!settings.rs3Username) {
		new Notice('Please set a RuneScape 3 username in the settings first.');
		return;
	}

	const cleanRoot = settings.rootFolder.replace(/\/$/, '');
	const playerFolder = `${cleanRoot}/${settings.rs3Username}`;

	// Ensure folder exists
	try {
		if (cleanRoot && !app.vault.getAbstractFileByPath(cleanRoot)) {
			await app.vault.createFolder(cleanRoot);
		}
		if (!app.vault.getAbstractFileByPath(playerFolder)) {
			await app.vault.createFolder(playerFolder);
		}
	} catch (e) {
		console.log("Folder creation error (might already exist):", e);
	}

	const dashboardPath = `${playerFolder}/RS3 Command Center.md`;
	const fileAbstract = app.vault.getAbstractFileByPath(dashboardPath);

	const rootQueryFolder = `"${playerFolder}"`;

	const content = `---
type: dashboard
cssclasses: [dashboard-layout]
---

# ⚔️ RuneScape 3 Command Center ⚔️

> [!rs3-header] Welcome back to Gielinor, ${settings.rs3Username}!
> This interactive dashboard connects your Obsidian vault to your RS3 adventures. Use the **Quick Actions** below or view your synced data.

***

## ⚡ Quick Actions

> [!rs3-grid]
> > [!rs3-action-col] Active Skilling & Wealth
> > - 💰 [Calculate GE Profit](obsidian://rs3?cmd=profit)
> > - 🔎 [Search GE Price](obsidian://rs3?cmd=ge)
> > - 🌎 [Find Active Portables](obsidian://rs3?cmd=portables)
> > - 📈 [Update Character Stats](obsidian://rs3?cmd=runemetrics)
>
> > [!rs3-action-col] Sessions & Adventures
> > - ⏱️ [Start New Session](obsidian://rs3?cmd=session)
> > - 🎯 [Set New XP Goal](obsidian://rs3?cmd=goal)
> > - 📜 [Solve Clue / Log Tracker](obsidian://rs3?cmd=cluelog)
> > - 📅 [Generate D&D Tracker](obsidian://rs3?cmd=dnd)
> > - 📚 [Search RS3 Wiki](obsidian://rs3?cmd=wiki)

***

## 🎯 Active Goals
> [!todo] Your Targeted Skill Milestones
\`\`\`dataview
TABLE 
  item.text AS "Goal", 
  file.mtime AS "Last Updated"
FROM ${rootQueryFolder}
WHERE file.name = "Profile" 
FLATTEN file.lists AS item
WHERE contains(item.text, "Target") OR contains(item.text, "Goal")
\`\`\`

***

## 📝 Recent Sessions
> [!abstract] Your Latest Adventures & Loot
\`\`\`dataview
TABLE 
  date AS "Date",
  length(file.inlinks) AS "Linked Entries"
FROM ${rootQueryFolder}
WHERE type = "session"
SORT date DESC
LIMIT 5
\`\`\`

***

## 🗺️ Incomplete Quests
> [!bug] Awaiting Completion
\`\`\`dataview
TASK
FROM ${rootQueryFolder}
WHERE file.name = "Profile"
WHERE !completed
LIMIT 10
\`\`\`
`;

	try {
		if (fileAbstract instanceof TFile) {
			await app.vault.modify(fileAbstract, content);
			new Notice(`Updated RS3 Dashboard`);
			app.workspace.getLeaf(false).openFile(fileAbstract);
		} else {
			const newFile = await app.vault.create(dashboardPath, content);
			new Notice(`Created RS3 Dashboard`);
			app.workspace.getLeaf(false).openFile(newFile);
		}
	} catch (e) {
		console.error("Failed to construct dashboard note", e);
		new Notice("Failed to construct dashboard note. Check console for details.");
	}
}
