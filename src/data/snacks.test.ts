import { describe, expect, it } from "vitest";
import { snacks } from "./snacks";

describe("snacks", () => {
  it("has exactly 10 snacks", () => {
    expect(snacks).toHaveLength(10);
  });

  it("each snack has id, title, and image", () => {
    for (const snack of snacks) {
      expect(typeof snack.id).toBe("string");
      expect(snack.id.length).toBeGreaterThan(0);
      expect(typeof snack.title).toBe("string");
      expect(snack.title.length).toBeGreaterThan(0);
      expect(typeof snack.image).toBe("string");
      expect(snack.image.length).toBeGreaterThan(0);
    }
  });

  it("all snack ids are unique", () => {
    const ids = snacks.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("all snacks use the placeholder image", () => {
    for (const snack of snacks) {
      expect(snack.image).toBe("/images/placeholder-snack.png");
    }
  });

  it("contains the expected snack ids", () => {
    const ids = snacks.map((s) => s.id);
    expect(ids).toContain("milka_white_chocolate");
    expect(ids).toContain("haribo_goldbears");
    expect(ids).toContain("pringles_original");
    expect(ids).toContain("oreo_classic");
    expect(ids).toContain("snickers_bar");
    expect(ids).toContain("lays_salted");
    expect(ids).toContain("kitkat_original");
    expect(ids).toContain("doritos_nacho_cheese");
    expect(ids).toContain("twix_caramel");
    expect(ids).toContain("skittles_original");
  });
});
