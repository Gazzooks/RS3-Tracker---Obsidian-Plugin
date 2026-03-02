export interface RS3PluginSettings {
	rs3Username: string;
	rootFolder: string;
}

export const DEFAULT_SETTINGS: RS3PluginSettings = {
	rs3Username: 'Player',
	rootFolder: 'RuneScape 3 Tracker'
};
