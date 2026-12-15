import { describe, it, expect } from "vitest";
import { monacoLanguage } from "./MonacoLanguage";

describe("monacoLanguage", () => {
  it("returns the language id", () => {
    expect(monacoLanguage("python")).toBe("python");
    expect(monacoLanguage("csharp")).toBe("csharp");
    expect(monacoLanguage("cpp")).toBe("cpp");
  });

  it("maps the ids that differ from the Monaco id", () => {
    expect(monacoLanguage("bash")).toBe("shell");
    expect(monacoLanguage("tsx")).toBe("typescript");
  });

  it("ignores case", () => {
    expect(monacoLanguage("Javascript")).toBe("javascript");
    expect(monacoLanguage("Tsx")).toBe("typescript");
  });
});
