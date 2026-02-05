import { STOPWORDS } from "./stopwords";
import { SYNONYMS } from "./synonyms";

const NON_WORD_RE = /[^a-z0-9]+/g;

function buildSynonymMap(): Record<string, string[]> {
  const map: Record<string, Set<string>> = {};

  const addPair = (key: string, value: string) => {
    if (!map[key]) map[key] = new Set();
    map[key].add(value);
  };

  for (const [key, values] of Object.entries(SYNONYMS)) {
    const keyLower = key.toLowerCase();
    for (const value of values) {
      const valueLower = value.toLowerCase();
      addPair(keyLower, valueLower);
      addPair(valueLower, keyLower);
    }
  }

  const flattened: Record<string, string[]> = {};
  for (const [key, set] of Object.entries(map)) {
    flattened[key] = Array.from(set);
  }
  return flattened;
}

const SYNONYM_MAP = buildSynonymMap();

export function stemToken(token: string): string {
  if (token.length <= 3) return token;

  if (token.endsWith("ies") && token.length > 4) {
    return token.slice(0, -3) + "y";
  }

  if (token.endsWith("ing") && token.length > 5) {
    return token.slice(0, -3);
  }

  if (token.endsWith("ed") && token.length > 4) {
    return token.slice(0, -2);
  }

  if (token.endsWith("s") && token.length > 3) {
    return token.slice(0, -1);
  }

  return token;
}

export function tokenizeText(text: string): { tokens: string[]; synonymTokens: string[] } {
  const lower = text.toLowerCase();
  const cleaned = lower.replace(NON_WORD_RE, " ").trim();
  if (!cleaned) return { tokens: [], synonymTokens: [] };

  const rawParts = cleaned.split(/\s+/).filter(Boolean);
  const tokenSet = new Set<string>();

  for (const raw of rawParts) {
    if (STOPWORDS.has(raw)) continue;
    const stemmed = stemToken(raw);
    tokenSet.add(raw);
    tokenSet.add(stemmed);
  }

  const synonymSet = new Set<string>();
  for (const token of tokenSet) {
    const synonyms = SYNONYM_MAP[token] ?? SYNONYM_MAP[stemToken(token)];
    if (!synonyms) continue;
    for (const syn of synonyms) {
      const synLower = syn.toLowerCase();
      if (STOPWORDS.has(synLower)) continue;
      const synStem = stemToken(synLower);
      if (!tokenSet.has(synLower)) synonymSet.add(synLower);
      if (!tokenSet.has(synStem)) synonymSet.add(synStem);
    }
  }

  return {
    tokens: Array.from(tokenSet),
    synonymTokens: Array.from(synonymSet)
  };
}

export function normalizeToTokens(text: string): string[] {
  const lower = text.toLowerCase();
  const cleaned = lower.replace(NON_WORD_RE, " ").trim();
  if (!cleaned) return [];

  const rawParts = cleaned.split(/\s+/).filter(Boolean);
  const tokenSet = new Set<string>();

  for (const raw of rawParts) {
    const stemmed = stemToken(raw);
    tokenSet.add(raw);
    tokenSet.add(stemmed);
  }

  return Array.from(tokenSet);
}
