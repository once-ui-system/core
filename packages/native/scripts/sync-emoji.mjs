// Packs core's emoji (packages/core/src/data/emoji-data.json) into
// src/data/emoji.ts for EmojiPicker: a line per emoji, `char|name|word|word`,
// with the short names and tags search looks through. A fifth of the JSON's
// size, and nothing is parsed until a picker opens. `--check` fails while the
// copy is stale.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "src/data/emoji.ts");
const data = JSON.parse(readFileSync(join(root, "../core/src/data/emoji-data.json"), "utf8"));

const line = ({ char, description, aliases = [], tags = [] }) => {
  const words = [...aliases, ...tags].map((word) => word.replaceAll("_", " "));
  const extra = [...new Set(words)].filter((word) => !description.toLowerCase().includes(word));
  return [char, description, ...extra].join("|");
};
const packed = Object.entries(data)
  .map(([category, items]) => `  ${category}: \`\n${items.map(line).join("\n")}\`,\n`)
  .join("");
if (/[\\$]/.test(packed)) throw new Error("An emoji's words need escaping in a template string");

const file = `// Packed from packages/core/src/data/emoji-data.json by scripts/sync-emoji.mjs — do not edit by hand.
export const EMOJI = {
${packed}};
`;

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(target, "utf8").replaceAll("\r\n", "\n");
  } catch {}
  if (current !== file) {
    console.error("src/data/emoji.ts is stale: run `pnpm sync:emoji`.");
    process.exit(1);
  }
} else {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, file);
  console.log("src/data/emoji.ts packed from core");
}
