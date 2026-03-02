import { requestUrl } from 'obsidian';

export interface RuneMetricsProfile {
    name: string;
    rank: string;
    totalskill: number;
    totalxp: number;
    combatlevel: number;
    magic: number;
    melee: number;
    ranged: number;
    questsstarted: number;
    questscomplete: number;
    questsnotstarted: number;
    skillvalues: Array<{
        level: number;
        xp: number;
        rank: number;
        id: number;
    }>;
}

export interface QuestData {
    title: string;
    status: string;
    difficulty: number;
    members: boolean;
    questPoints: number;
    userEligible: boolean;
}

export const SKILL_NAMES = [
    "Attack", "Defence", "Strength", "Constitution", "Ranged", "Prayer", 
    "Magic", "Cooking", "Woodcutting", "Fletching", "Fishing", "Firemaking", 
    "Crafting", "Smithing", "Mining", "Herblore", "Agility", "Thieving", 
    "Slayer", "Farming", "Runecrafting", "Hunter", "Construction", 
    "Summoning", "Dungeoneering", "Divination", "Invention", "Archaeology", "Necromancy"
];

export async function fetchRuneMetrics(username: string): Promise<{profile: RuneMetricsProfile, quests: QuestData[]}> {
    const profileUrl = `https://apps.runescape.com/runemetrics/profile/profile?user=${encodeURIComponent(username)}&activities=0`;
    const questsUrl = `https://apps.runescape.com/runemetrics/quests?user=${encodeURIComponent(username)}`;

    try {
        const [profileRes, questsRes] = await Promise.all([
            requestUrl({ url: profileUrl, method: 'GET' }),
            requestUrl({ url: questsUrl, method: 'GET' })
        ]);

        if (profileRes.status !== 200 || profileRes.json?.error) {
            throw new Error(profileRes.json?.error || "Failed to fetch profile");
        }
        
        const profile = profileRes.json as RuneMetricsProfile;
        const quests = (questsRes.status === 200 && questsRes.json?.quests) ? questsRes.json.quests : [];

        return { profile, quests };
    } catch (error) {
        throw new Error(`RuneMetrics API Error: ${error}`);
    }
}

export function generateCharacterNoteContent(username: string, data: {profile: RuneMetricsProfile, quests: QuestData[]}): string {
    const { profile, quests } = data;
    
    let content = `---\n`;
    content += `username: ${username}\n`;
    content += `totalLevel: ${profile.totalskill}\n`;
    content += `totalXP: ${profile.totalxp}\n`;
    content += `combatLevel: ${profile.combatlevel}\n`;
    content += `rank: ${profile.rank}\n`;
    content += `updated: ${new Date().toISOString()}\n`;
    content += `---\n\n`;

    content += `# ${username}\n\n`;
    content += `**Combat Level**: ${profile.combatlevel}\n`;
    content += `**Total Level**: ${profile.totalskill}\n`;
    content += `**Total XP**: ${profile.totalxp.toLocaleString()}\n`;
    content += `**Rank**: ${profile.rank}\n\n`;

    content += `## Skills\n\n`;
    content += `| Skill | Level | XP | Rank |\n`;
    content += `|---|---|---|---|\n`;

    // Sort skills by ID to match ingame order
    const sortedSkills = [...(profile.skillvalues || [])].sort((a, b) => a.id - b.id);
    
    for (const skill of sortedSkills) {
        const skillName = SKILL_NAMES[skill.id] || `Unknown (${skill.id})`;
        content += `| ${skillName} | ${skill.level} | ${skill.xp.toLocaleString()} | ${skill.rank.toLocaleString()} |\n`;
    }

    content += `\n## Quests\n\n`;
    content += `Completed: ${profile.questscomplete}, Started: ${profile.questsstarted}, Not Started: ${profile.questsnotstarted}\n\n`;

    if (quests && quests.length > 0) {
        for (const quest of quests) {
            const isCompleted = quest.status === 'COMPLETED';
            const statusChar = isCompleted ? 'x' : ' ';
            content += `- [${statusChar}] ${quest.title} (QP: ${quest.questPoints})\n`;
        }
    } else {
        content += `*Quest data not available (Profile might be private for quests)*\n`;
    }

    content += `\n## Bossing (Manual Track)\n\n`;
    content += `| Boss Name | Kill Count | Notes / Drops |\n`;
    content += `|---|---|---|\n`;
    content += `| Examples | 0 |  |\n`;
    content += `| Araxxor | 0 |  |\n`;
    content += `| Telos | 0 |  |\n`;
    content += `| Kerapac | 0 |  |\n`;
    content += `| Rasial | 0 |  |\n`;

    return content;
}
