# RS3 Tracker - Obsidian Plugin

An Obsidian plugin specifically built for RuneScape 3 players. It bridges the gap between your game progress and your Obsidian vault by fetching your live character data from RuneMetrics, providing automated templates to log your daily play sessions, and connecting to community tools like the RS3 Wiki and GE APIs.

***

## 🌟 Core Features

### 📈 Live Character Sync
Fetch your live RuneScape 3 character stats directly into Obsidian.
- **Command:** `Fetch RuneMetrics for User`
- Automatically generates or updates a markdown note for your character.
- Generates a full skill table mirroring the in-game skill order and tracks Combat Level, Total Level, Total XP, and your overall Rank.
- Pulls your quest log and formats it as interactable Markdown checkboxes (`- [ ] Quest Name`), perfectly primed for use with community plugins like **Dataview**.

### ⚔️ Automated Session Logging
Keep consistent records of your RS3 play sessions without tabbing out.
- **Command:** `Start RS3 Session`
- Instantly creates a new session note with today's date and a pre-defined template.
- Automatically fetches your current Total XP from RuneMetrics to record your starting point for the session.
- Provides structured sections for session goals, notes, and an empty loot summary table.

### 📚 RS3 Wiki Integration
Instantly access the RuneScape Wiki while typing your notes.
- **Command:** `Search RS3 Wiki`
- Highlighting text in Obsidian directly opens the wiki page for whatever text you currently have highlighted.
- With no text highlighted, it presents a search box where you can type your query, immediately launching the related wiki page in your default browser.

### 🛸 The RS3 Command Center Dashboard
Get a master view of your progress and access tools via a powerful UI widget inside Obsidian.
- **Command:** `Generate RS3 Dataview Dashboard`
- Automatically creates a highly stylized, multi-column "RS3 Command Center" note in your character folder.
- Translates your raw session logs, character goals, and quests into live-updating tables using the Dataview community plugin.
- Uses Obsidian Protocol custom links (`obsidian://rs3`) to trigger plugin actions directly via button clicks on the Dashboard.

### ⚡ Dashboard Quick Actions
Instead of cluttering your global command palette, we built all the utility tools directly into the dashboard as clickable quick actions:
- **💰 Calculate GE Profit:** Type an amount and item name (e.g., `5000 Elder logs`) to instantly calculate the total market value directly inside Obsidian based on live GE API data.
- **🔎 Search GE Price:** Check the real-time Grand Exchange price for any single item.
- **🌎 Find Active Portables:** Instantly opens the community portables tracker spreadsheet to find active worlds for skilling.
- **🎯 Set New XP Goal:** Input a skill name and target level. It automatically appends your goal and the required XP curve directly into your Character note.
- **📜 Solve Clue / Log Tracker:** Type a clue scroll text step to instantly search the Wiki for the solution. It also generates a `Clue Log.md` daily tracker to record your tier-based loot rewards!
- **📅 Generate D&D Tracker:** Spawns an interactive checklist for Dailies (Vis Wax, Reaper), Weeklies (Herby Werby, Meg), and Monthlies (Oyster) locally.

***

## 🛠️ Installation

This plugin is currently in development and can be installed manually into your vault.

You need three files in your Obsidian plugins folder:
1. `main.js` (The compiled plugin code)
2. `manifest.json` (The plugin metadata)
3. `styles.css` (The custom dashboard styling)

**To install:**
1. In your Obsidian vault, navigate to the `.obsidian/plugins/` directory.
2. Create a new folder named `rs3-tracker`.
3. Drop the `main.js`, `manifest.json`, and `styles.css` files into that folder.
4. Open Obsidian, go to **Settings > Community plugins**.
5. Disable "Safe mode" if it is active.
6. Scroll down to "Installed plugins" and toggle on **RS3 Tracker**.

***

## ⚙️ Configuration & Directory Structure

After enabling the plugin, go to the settings tab for "RS3 Tracker":

1. **RS3 Username:** Enter your exact RuneScape 3 character name. This is essential for fetching your specific data.
2. **Root Folder:** Choose a master folder (default: `RuneScape 3 Tracker`) where all your plugin data will be saved. 

The plugin automatically organizes everything by character name, enforcing a strict and clean hierarchy so your vault never gets cluttered!

```text
RootFolder/
└─ Username/
   ├─ RS3 Command Center.md
   ├─ Profile.md
   ├─ Sessions/
   │  └─ 2023-11-20 - Session.md
   └─ DnD/
      ├─ 2023-11-20 - Daily.md
      └─ 2023-11-20 - Clue Log.md
```

*(Note: If the folders you specify don't exist yet, the plugin will automatically create them for you the first time you run a command).*

***

## 🚀 Getting Started

To use the plugin effectively, follow this initial workflow:

1. **Setup your Character:** Open the Command Palette (`Ctrl/Cmd + P`), search for **`Fetch RuneMetrics for User`** and press enter. This generates your core profile.
2. **Generate your Dashboard:** Make sure you have the [Dataview plugin](https://github.com/blacksmithgu/obsidian-dataview) installed. Open the Command Palette and run: **`Generate RS3 Dataview Dashboard`**.
3. **Use the Quick Actions:** Open `RS3 Command Center.md`. You can now run all your daily tools (Checking GE, Starting a Session, Solving Clues) directly by clicking the grid links inside the dashboard!

***

## 💻 Building Locally

If you are a developer and want to modify the plugin, you can build it locally using Node.js:

```bash
# Install dependencies
npm install

# Start development compilation (watches for changes)
npm run dev

# Build for production
npm run build
```

## 🤝 Contributing
Contributions are welcome! If you have ideas for new features, advanced Dataview queries, or improvements to the RuneMetrics fetching, feel free to open an issue or submit a pull request.

## 📝 Disclaimer
This project is an unofficial community tool and is not affiliated with, authorized, or endorsed by Jagex Ltd. RuneScape and RuneMetrics are trademarks of Jagex Ltd.
