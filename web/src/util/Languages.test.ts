import { describe, it, expect } from "vitest";
import { languageName } from "./Languages";

describe("languageName", () => {
  it("returns the display name, ignoring case", () => {
    expect(languageName("CSharp")).toBe("C#");
    expect(languageName("Char")).toBe("Text / Markdown");
  });

  it("returns an unknown name unchanged", () => {
    expect(languageName("Brainfuck")).toBe("Brainfuck");
  });
});
