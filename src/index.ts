import iconIndex from "./generated/iconIndex.json";
import { tokenizeText } from "./tokenizer";
import { pickBestIcon, type IconIndexEntry } from "./scorer";

export type GetLucideIconOptions = {
  fallbackIcon?: string;
  minScore?: number;
};

export function getLucideIconNameFromText(
  text: string,
  options: GetLucideIconOptions = {}
): string {
  const fallbackIcon = options.fallbackIcon ?? "circle";
  const minScore = options.minScore ?? 6;

  const { tokens, synonymTokens } = tokenizeText(text);
  if (tokens.length === 0 && synonymTokens.length === 0) return fallbackIcon;

  return pickBestIcon(
    iconIndex as IconIndexEntry[],
    tokens,
    synonymTokens,
    { minScore, fallbackIcon }
  );
}
