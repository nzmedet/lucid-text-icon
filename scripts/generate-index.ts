import fs from "node:fs";
import path from "node:path";
import { normalizeToTokens, stemToken } from "../src/tokenizer";

const root = process.cwd();
const tagsPath = path.join(root, "node_modules", "lucide-static", "tags.json");
const outputPath = path.join(root, "src", "generated", "iconIndex.json");

type RawEntry = { icon: string; tags: string[] };

function loadTags(): RawEntry[] {
  if (!fs.existsSync(tagsPath)) {
    return [
      { icon: "footprints", tags: ["walk", "steps", "trail"] },
      { icon: "phone", tags: ["call", "dial", "phone"] },
      { icon: "book", tags: ["read", "book", "study"] },
      { icon: "shopping-cart", tags: ["shop", "shopping", "groceries", "cart"] },
      { icon: "dumbbell", tags: ["workout", "gym", "fitness", "exercise"] }
    ];
  }

  const raw = JSON.parse(fs.readFileSync(tagsPath, "utf8"));
  const entries: RawEntry[] = [];

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== "object") continue;
      const icon = (item.name ?? item.icon ?? item.key) as string | undefined;
      const tags = (item.tags ?? item.keywords ?? []) as string[];
      if (!icon || !Array.isArray(tags)) continue;
      entries.push({ icon, tags });
    }
  } else if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw)) {
      if (Array.isArray(value)) {
        entries.push({ icon: key, tags: value as string[] });
        continue;
      }
      if (value && typeof value === "object") {
        const tags = (value as { tags?: string[]; keywords?: string[] }).tags ??
          (value as { tags?: string[]; keywords?: string[] }).keywords ??
          [];
        entries.push({ icon: key, tags });
      }
    }
  }

  return entries;
}

function buildTokens(icon: string, tags: string[]): string[] {
  const tokenSet = new Set<string>();
  const iconLower = icon.toLowerCase();
  tokenSet.add(iconLower);
  tokenSet.add(stemToken(iconLower));

  for (const token of normalizeToTokens(iconLower)) {
    tokenSet.add(token);
  }

  for (const tag of tags) {
    const tagLower = String(tag).toLowerCase();
    tokenSet.add(tagLower);
    tokenSet.add(stemToken(tagLower));

    for (const token of normalizeToTokens(tagLower)) {
      tokenSet.add(token);
    }
  }

  return Array.from(tokenSet);
}

const rawEntries = loadTags();
const index = rawEntries.map((entry) => ({
  icon: entry.icon,
  tokens: buildTokens(entry.icon, entry.tags)
}));

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(index, null, 2));

if (!fs.existsSync(tagsPath)) {
  console.warn(
    "lucide-static/tags.json not found. Generated a minimal fallback index."
  );
}
