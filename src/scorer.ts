export type IconIndexEntry = {
  icon: string;
  tokens: string[];
};

export type ScoreOptions = {
  minScore: number;
  fallbackIcon: string;
};

const PREFERRED_ICON_BY_TOKEN: Record<string, string> = {
  walk: "footprints",
  stroll: "footprints",
  hike: "footprints",
  steps: "footprints",
  trail: "footprints",
  call: "phone",
  dial: "phone",
  phone: "phone",
  telephone: "phone",
  read: "book",
  book: "book",
  study: "book",
  learn: "book",
  groceries: "shopping-cart",
  grocery: "shopping-cart",
  shopping: "shopping-cart",
  shop: "shopping-cart",
  cart: "shopping-cart",
  buy: "shopping-cart",
  purchase: "shopping-cart",
  workout: "dumbbell",
  gym: "dumbbell",
  fitness: "dumbbell",
  exercise: "dumbbell"
};

function getPreferredBoost(tokens: string[], synonymTokens: string[]): Map<string, number> {
  const boosts = new Map<string, number>();
  const all = new Set([...tokens, ...synonymTokens]);
  for (const token of all) {
    const icon = PREFERRED_ICON_BY_TOKEN[token];
    if (!icon) continue;
    boosts.set(icon, (boosts.get(icon) ?? 0) + 30);
  }
  return boosts;
}

function allowPartialMatch(a: string, b: string): boolean {
  return a.length >= 4 && b.length >= 4;
}

function scoreTokenMatch(iconToken: string, inputToken: string): number {
  if (iconToken === inputToken) return 10;
  if (allowPartialMatch(iconToken, inputToken)) {
    if (iconToken.includes(inputToken) || inputToken.includes(iconToken)) return 3;
  }
  return 0;
}

function scoreSynonymMatch(iconToken: string, synonymToken: string): number {
  if (iconToken === synonymToken) return 6;
  if (allowPartialMatch(iconToken, synonymToken)) {
    if (iconToken.includes(synonymToken) || synonymToken.includes(iconToken)) return 3;
  }
  return 0;
}

export function pickBestIcon(
  index: IconIndexEntry[],
  tokens: string[],
  synonymTokens: string[],
  options: ScoreOptions
): string {
  let bestScore = -Infinity;
  let bestIcon = options.fallbackIcon;
  const preferredBoosts = getPreferredBoost(tokens, synonymTokens);

  for (const entry of index) {
    let score = 0;
    let matchedExactOrSynonym = false;
    let matchedIconNamePartial = false;

    for (const token of tokens) {
      let best = 0;
      for (const iconToken of entry.tokens) {
        const add = scoreTokenMatch(iconToken, token);
        if (add > best) best = add;
        if (best === 10) break;
      }
      if (best > 0) {
        score += best;
        matchedExactOrSynonym = matchedExactOrSynonym || best >= 10;
      }
    }

    for (const synonymToken of synonymTokens) {
      let best = 0;
      for (const iconToken of entry.tokens) {
        const add = scoreSynonymMatch(iconToken, synonymToken);
        if (add > best) best = add;
        if (best === 6) break;
      }
      if (best > 0) {
        score += best;
        matchedExactOrSynonym = true;
      }
    }

    const iconName = entry.icon.toLowerCase();
    for (const token of tokens) {
      if (iconName === token) {
        score += 5;
        matchedIconNamePartial = true;
      } else if (allowPartialMatch(iconName, token)) {
        if (iconName.includes(token) || token.includes(iconName)) {
          score += 5;
          matchedIconNamePartial = true;
        }
      }
    }
    for (const synonymToken of synonymTokens) {
      if (iconName === synonymToken) {
        score += 5;
        matchedIconNamePartial = true;
      }
    }

    const boost = preferredBoosts.get(entry.icon) ?? 0;
    const allowBoost = options.minScore <= 30;
    if (boost > 0 && allowBoost) {
      score += boost;
      matchedExactOrSynonym = true;
    }

    if (!matchedExactOrSynonym && !matchedIconNamePartial) {
      score = 0;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIcon = entry.icon;
    }
  }

  if (bestScore < options.minScore) return options.fallbackIcon;
  return bestIcon;
}
