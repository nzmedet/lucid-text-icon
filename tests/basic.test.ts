import { describe, expect, it } from "vitest";
import { getLucideIconNameFromText } from "../src/index";

describe("getLucideIconNameFromText", () => {
  it("matches provided examples", () => {
    expect(getLucideIconNameFromText("have a walk")).toBe("footprints");
    expect(getLucideIconNameFromText("call mom")).toBe("phone");
    expect(getLucideIconNameFromText("read a book")).toBe("book");
    expect(getLucideIconNameFromText("buy groceries")).toBe("shopping-cart");
    expect(getLucideIconNameFromText("gym workout")).toBe("dumbbell");
  });

  it("handles synonyms and stemming", () => {
    expect(getLucideIconNameFromText("strolling outside")).toBe("footprints");
    expect(getLucideIconNameFromText("dial the doctor")).toBe("phone");
    expect(getLucideIconNameFromText("studies at night")).toBe("book");
    expect(getLucideIconNameFromText("shopping for snacks")).toBe("shopping-cart");
    expect(getLucideIconNameFromText("fitness session")).toBe("dumbbell");
  });

  it("handles partial matches", () => {
    expect(getLucideIconNameFromText("bookish vibes")).toBe("book");
    expect(getLucideIconNameFromText("telephone call")).toBe("phone");
  });

  it("respects fallback and minScore", () => {
    expect(getLucideIconNameFromText("unknown task"))
      .toBe("circle");
    expect(getLucideIconNameFromText("unknown task", { fallbackIcon: "square" }))
      .toBe("square");
    expect(getLucideIconNameFromText("walk", { minScore: 100 }))
      .toBe("circle");
  });

  it("ignores stopwords", () => {
    expect(getLucideIconNameFromText("the walk and the stroll"))
      .toBe("footprints");
  });
});
