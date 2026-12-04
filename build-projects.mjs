import fs from "fs";
import path from "path";

const GH = path.join(process.env.USERPROFILE || "", "Documents", "GitHub");
const dirs = fs
  .readdirSync(GH, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== ".vscode")
  .map((d) => d.name)
  .sort((a, b) => a.localeCompare(b));

/** Folder names under GitHub to omit from the portfolio list. */
const EXCLUDE = new Set([
  "AFKRewardsLite",
  "SkyblockCore",
  "GetOffMyChest",
  "DanceParty",
]);

/**
 * Portfolio order (GitHub folder names). Display titles come from displayTitle().
 */
const PROJECT_ORDER = [
  "CrazyMinions",
  "SkyBlockItems",
  "NPCQuests",
  "SuperDuels",
  "LuckyDrop",
  "BoatRace",
  "CrazyTemperatures",
  "CrazyVaults",
  "ZipLine",
  "CrazySounds",
  "CrazyParticles",
  "Birthday",
  "CrazyItemTags",
  "MythicMobsAddon",
  "MMOItemsAddon",
];

/** External plugin root (not under Documents/GitHub). */
const APRIL_FOOLS_DIR = path.join(
  process.env.USERPROFILE || "",
  ".gemini",
  "antigravity",
  "scratch",
  "AprilFools"
);

/** English: what the plugin does (not build stack). */
const DESC = {
  Birthday:
    "Multi-stage birthday quest for one player at a time: admins drive stages from a GUI with reload and per-player reset.",
  BoatRace:
    "Boat race minigame with editable tracks, race flow, and PlaceholderAPI hooks for timers and messaging.",
  CrazyItemTags:
    "Scans inventories for configured items and applies scoreboard tags automatically for quests or other logic.",
  CrazyMinions:
    "Skyblock-style minions for SuperiorSkyblock2 with MMOItems, skills, and custom drops integrated into minion output.",
  CrazyParticles:
    "Define 3D regions and play configurable particle effects inside them on a schedule or trigger.",
  CrazySounds:
    "Per-region background music with per-player playback so only people in the area hear the right track.",
  CrazyTemperatures:
    "Items gain or lose temperature over time; players use deposit boxes and cooling zones as part of gameplay.",
  CrazyVaults:
    "Block-linked vault storage: create vaults, set prices, link chests, and manage everything from admin commands. Integrates with a dedicated ANVIL GUI.",
  LuckyDrop:
    "Scheduled custom loot drops inside wand-defined map areas with per-map drop tables and pickup rules.",
  MMOItemsAddon:
    "Extra behaviors and integrations on top of MMOItems and MythicLib for RPG-style items on your server.",
  MythicMobsAddon:
    "Location-aware MythicMobs spawn eggs with fine-grained rules for where and how custom mobs appear.",
  NPCQuests:
    "NPC quest lines via Citizens: multi-step objectives, YAML-defined flows, and hooks for economy and dialogue.",
  SkyBlockItems:
    "Core items plugin for the skyblock server: rarity, reforge, anvil, enchant, blacksmith, and more integrated with 8+ other plugins across the stack.",
  SuperDuels:
    "Player duels with challenge flow and admin tools for arenas and rules; kept modular with few hard dependencies.",
  ZipLine:
    "Ride ziplines along particle wires in minecarts: save routes, gate with permissions, and smooth hybrid movement.",
};

function displayTitle(folder) {
  if (folder === "Birthday") return "BirthdayParty";
  if (folder.startsWith("Crazy") && folder.length > 5) return folder.slice(5);
  return folder;
}

function readText(p) {
  try {
    const buf = fs.readFileSync(p);
    if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) return buf.slice(2).toString("utf16le");
    if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) return buf.slice(2).toString("utf16be");
    return buf.toString("utf8");
  } catch {
    return "";
  }
}

function descFromPlugin(dir) {
  const yml = readText(path.join(dir, "src", "main", "resources", "plugin.yml"));
  if (!yml) return "";
  const m = yml.match(/^description:\s*(.+)$/m);
  if (m) return m[1].trim().slice(0, 280);
  return "";
}

function descFromReadme(text) {
  if (!text) return "";
  const lines = text.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (
      t === "" ||
      t.startsWith("#") ||
      t.startsWith("[!") ||
      t.startsWith("<") ||
      t.startsWith("```") ||
      t.startsWith("---")
    ) {
      i++;
      continue;
    }
    break;
  }
  if (i >= lines.length) return "";
  let out = lines[i].trim();
  out = out.replace(/\*\*/g, "").replace(/`/g, "");
  if (out.length > 280) out = out.slice(0, 277) + "…";
  return out;
}

const techDefault = '["Java","Spigot","Maven","YAML"]';

/** Title + description from an on-disk plugin folder (e.g. scratch projects). */
function itemFromPluginRoot(dir) {
  if (!fs.existsSync(dir)) return null;
  const ymlPath = path.join(dir, "src", "main", "resources", "plugin.yml");
  const yml = readText(ymlPath);
  if (!yml) return null;
  const nameM = yml.match(/^name:\s*(.+)$/m);
  const title = nameM ? nameM[1].trim() : path.basename(dir);
  const descM = yml.match(/^description:\s*(.+)$/m);
  const desc = descM ? descM[1].trim().slice(0, 280) : "Spigot plugin for Minecraft servers.";
  return { title, desc, tech: techDefault };
}

const onDisk = new Set(dirs.filter((n) => !EXCLUDE.has(n)));
const items = [];

for (const name of PROJECT_ORDER) {
  if (!onDisk.has(name)) continue;
  const dir = path.join(GH, name);
  let readme = descFromReadme(readText(path.join(dir, "README.md")));
  if (readme && (readme.includes("<") || readme.length < 12)) readme = "";
  if (readme && (readme.includes("pom.xml") || readme.includes("build.gradle"))) readme = "";
  const fromYml = descFromPlugin(dir);
  const desc =
    DESC[name] ||
    (readme && readme.length >= 28 ? readme : null) ||
    fromYml ||
    readme ||
    "Spigot plugin for Minecraft servers.";
  items.push({ title: displayTitle(name), desc });
}

const aprilFools = itemFromPluginRoot(APRIL_FOOLS_DIR);
if (aprilFools) {
  items.push(aprilFools);
} else {
  console.warn("AprilFools plugin folder not found:", APRIL_FOOLS_DIR);
}

const arrayInner = items
  .map(
    (p) =>
      `{title:${JSON.stringify(p.title)},desc:${JSON.stringify(p.desc)},tech:${p.tech ?? techDefault},links:[]}`
  )
  .join(",");

const bundlePath = path.join(process.cwd(), "site", "main.js");
let s = fs.readFileSync(bundlePath, "utf8");
const start = s.indexOf("py=()=>{const a=[");
const end = s.indexOf('];return b.jsx("section",{id:"projects"', start);
if (start === -1 || end === -1) throw new Error("py block not found");
const newBlock = `py=()=>{const a=[${arrayInner}`;
s = s.slice(0, start) + newBlock + s.slice(end);
fs.writeFileSync(bundlePath, s);
console.log("Projects:", items.length);
items.forEach((p) => console.log(" -", p.title));
