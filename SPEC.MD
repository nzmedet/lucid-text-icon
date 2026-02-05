# SPEC.md — lucide-text-icon (NPM package)

## Project goal

Create an npm package that selects the most appropriate **Lucide React Native icon** from a free-text task title.

Example:

| Input text      | Output icon     |
| --------------- | --------------- |
| "have a walk"   | `footprints`    |
| "call mom"      | `phone`         |
| "buy groceries" | `shopping-cart` |
| "read a book"   | `book`          |
| "gym workout"   | `dumbbell`      |

The library must work **offline**, be **deterministic**, fast, tiny, and have **no AI or API calls**.

The package will be reused inside React Native apps using **lucide-react-native**.

---

# Package name

`lucide-text-icon`

---

# Dependencies

Runtime dependencies:

* `lucide-static` → source of tags.json
* ZERO heavy NLP libraries
* Keep bundle tiny (<50kb ideal)

Dev dependencies:

* typescript
* vitest
* tsup (or rollup) for build

---

# Public API

The package exposes ONE main function:

```ts
export function getLucideIconNameFromText(
  text: string,
  options?: {
    fallbackIcon?: string
    minScore?: number
  }
): string
```

Example usage:

```ts
import { getLucideIconNameFromText } from "lucide-text-icon"

const iconName = getLucideIconNameFromText("have a walk")
// "footprints"
```

The function returns the **icon name string**, not a component.

Consumer will do:

```ts
import * as Icons from "lucide-react-native"
const Icon = Icons[iconName]
```

---

# Core requirements

## 1) Build-time index generation

At build time, generate a search index from:

```
node_modules/lucide-static/tags.json
```

Each icon contains:

* icon name
* tags array

We must convert this into a fast search index:

```ts
type IconIndexEntry = {
  icon: string
  tokens: string[]
}
```

Tokens must include:

* icon name
* all tags
* normalized tokens (lowercase + stemmed)

This index must be exported as a static JSON file:

```
src/generated/iconIndex.json
```

Generated via script:

```
scripts/generate-index.ts
```

This script runs automatically during build.

---

## 2) Text preprocessing

Create tokenizer:

Pipeline:

1. lowercase
2. remove punctuation
3. split words
4. remove stopwords
5. stem words (very lightweight)

### Stopwords list

Provide built-in English stopword list (~100 words).

Examples:

```
a, the, to, for, and, or, with, have, do, make, go, my, your, our, of, in, on
```

### Stemmer

Implement minimal stemmer:

Remove suffixes:

* ing
* ed
* s

Examples:

```
walking → walk
studies → studie → study (handle ies -> y)
calls → call
```

Do NOT import heavy NLP libs.

---

## 3) Synonym expansion

Include built-in synonym dictionary.

Create:

```
src/data/synonyms.ts
```

Initial seed dictionary (~50 entries):

Examples:

```
walk → stroll, hike, steps, trail
run → jog, sprint
workout → gym, fitness, exercise
call → phone, dial
cook → food, meal, kitchen
eat → food, meal
study → book, school, learn
sleep → bed, moon
shop → cart, groceries, store
drink → water, cup
meditate → brain, calm
music → headphones
drive → car
travel → plane, map
```

When tokenizing text:

* expand tokens with synonyms.

---

## 4) Scoring algorithm

For each icon, compute score:

| Match type               | Score |
| ------------------------ | ----- |
| exact token match        | +10   |
| synonym match            | +6    |
| partial match (includes) | +3    |

Implementation details:

For each token in input:

* compare with each icon token
* accumulate score per icon

Return highest scoring icon.

If no icon score ≥ `minScore`:
return fallback icon (default `"circle"`)

---

## 5) Performance requirements

Target performance:

* <2ms per lookup
* Pure synchronous function
* No async
* No network

---

## 6) Tests (vitest)

Create tests:

```
tests/basic.test.ts
```

Must pass:

```ts
expect(getLucideIconNameFromText("have a walk")).toBe("footprints")
expect(getLucideIconNameFromText("call mom")).toBe("phone")
expect(getLucideIconNameFromText("read a book")).toBe("book")
expect(getLucideIconNameFromText("buy groceries")).toBe("shopping-cart")
expect(getLucideIconNameFromText("gym workout")).toBe("dumbbell")
```

Add ~15 tests.

---

## 7) Package structure

```
/src
  index.ts
  tokenizer.ts
  scorer.ts
  synonyms.ts
  stopwords.ts
  generated/iconIndex.json

/scripts
  generate-index.ts

/tests
  basic.test.ts

package.json
tsconfig.json
README.md
```

---

## 8) Build output

Use `tsup`.

Outputs:

```
dist/index.js
dist/index.d.ts
```

Package must be:

* ESM + CJS compatible

---

## 9) README.md content

Include:

* installation
* usage example
* explanation of scoring
* note that icons must come from lucide-react-native

---

## 10) Quality bar

The generated project must:

* compile successfully
* pass tests
* build successfully
* be publish-ready to npm
* contain no TODOs
* contain no unused files

---

# End goal

A fully working npm package that:

* converts text → Lucide icon name
* is lightweight
* deterministic
* production ready

Build the entire repository now.
