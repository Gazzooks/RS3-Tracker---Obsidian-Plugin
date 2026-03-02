import { App, Notice, requestUrl } from 'obsidian';
import { RS3PluginSettings } from './settings';

export async function fetchActivePortables(app: App, settings: RS3PluginSettings) {
	new Notice('Fetching Active Portables data...');

	// The Portables/CoreHunting community doesn't have a reliable long-term open API. 
	// The most robust way for an Obsidian plugin to handle this without maintaining a dedicated proxy server 
	// is to open the live Portables spreadsheet or Wiki page which has real-time embeds.
	// 
	// Alternatively, we can construct a nice Dataview-ready table layout for the user 
	// and pop open the browser to the Portables page for them to transcribe.
	
	try {
		// Open the Portables community tracking spreadsheet
		window.open('https://docs.google.com/spreadsheets/d/16Yp-eLHQtgY05q6WBYA2MDyvQPmZ4Yr3RHYiBCBj2Hc/edit#gid=915793480');
		
		// Optionally, append a local Portables Tracking list to their daily D&D
		const cleanRoot = settings.rootFolder.replace(/\/$/, '');
		const playerFolder = `${cleanRoot}/${settings.rs3Username}`;
		const dndFolder = `${playerFolder}/DnD`;

		const dateStr = window.moment().format('YYYY-MM-DD');
		const fileName = `${dndFolder}/${dateStr} - Daily.md`; // Target the generated D&D tracker if it exists
		
		const fileAbstract = app.vault.getAbstractFileByPath(fileName);
		
		if (fileAbstract) {
			new Notice('Opened Portables Sheet. You can transcribe locations into your D&D tracker!');
		} else {
			new Notice('Opened Portables Sheet. (Generate a D&D Tracker first to log them locally!)');
		}

	} catch (e) {
		console.error("Failed to fetch portables", e);
		new Notice("Failed to open Portables Sheet. Check console.");
	}
}
