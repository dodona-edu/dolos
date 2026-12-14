import { describe, it, expect } from "vitest";
import { isInBin } from "./HistogramBins";

describe("isInBin", () => {
  it("puts a value on a bin edge in the upper bin", () => {
    expect(isInBin(0.25, 0.2, 0.25)).toBe(false);
    expect(isInBin(0.25, 0.25, 0.3)).toBe(true);
  });

  it("puts 1 in the last bin", () => {
    expect(isInBin(1, 0.95, 1)).toBe(true);
  });
});
