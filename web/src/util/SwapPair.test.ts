import { describe, it, expect } from "vitest";
import { swapPair } from "./SwapPair";
import { createFile, createPair } from "@/test/fixtures";

describe("swapPair", () => {
  it("swaps every left and right field", () => {
    const leftRegion = { startRow: 1, startCol: 0, endRow: 2, endCol: 0 };
    const rightRegion = { startRow: 5, startCol: 0, endRow: 6, endCol: 0 };
    const pair = createPair(1, createFile(1), createFile(2), 0.5, {
      leftCovered: 10,
      rightCovered: 20,
      leftTotal: 30,
      rightTotal: 40,
      leftIgnoredKgrams: [leftRegion],
      rightIgnoredKgrams: [rightRegion],
      fragments: [{ left: leftRegion, right: rightRegion }],
    });

    expect(swapPair(pair)).toEqual({
      ...pair,
      leftFile: pair.rightFile,
      rightFile: pair.leftFile,
      leftCovered: 20,
      rightCovered: 10,
      leftTotal: 40,
      rightTotal: 30,
      leftIgnoredKgrams: [rightRegion],
      rightIgnoredKgrams: [leftRegion],
      fragments: [{ left: rightRegion, right: leftRegion }],
    });
  });
});
