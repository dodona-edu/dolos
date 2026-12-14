import { describe, it, expect, beforeAll } from "vitest";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import init from "dolos-core-wasm";
import { AnalysisData, MetadataRow, Region } from "@/api/models";
import { FileRow, parseFiles } from "@/api/utils/csv/parseFiles";
import { parseMetadata } from "@/api/utils/csv/parseMetadata";
import { PairRow } from "@/api/utils/csv/parsePairs";
import { readReportCsv } from "@/test/fixtures";
import { computeFragments } from "./fragments.worker";

// Fingerprint `i` covers line `i`, columns 0 to 10.
const lines = (count: number): Region[] => Array.from({ length: count }, (_, i): Region => [i, 0, i, 10]);

const file = (fingerprints: number[], ignored: AnalysisData["ignored"] = []): AnalysisData => ({
  fingerprints,
  regions: lines(fingerprints.length),
  ignored,
});

describe("computeFragments", () => {
  beforeAll(async () => {
    const require = createRequire(import.meta.url);
    const wasm = await readFile(require.resolve("dolos-core-wasm/dolos_core_wasm_bg.wasm"));
    await init({ module_or_path: wasm });
  });

  it("spans a fragment from the first to the last fingerprint of its match", async () => {
    const { fragments } = await computeFragments(file([1, 2, 3, 4, 5]), file([2, 3, 4]), 1);

    expect(fragments).toEqual([
      {
        left: { startRow: 1, startCol: 0, endRow: 3, endCol: 10 },
        right: { startRow: 0, startCol: 0, endRow: 2, endCol: 10 },
        length: 3,
      },
    ]);
  });

  it("gives one ignored region per non-empty ignored interval", async () => {
    const left = file(
      [1, 2, 3, 4, 5],
      [
        [0, 2],
        [3, 3],
        [4, 5],
      ],
    );
    const { leftIgnored } = await computeFragments(left, file([9]), 1);

    expect(leftIgnored).toEqual([
      { startRow: 0, startCol: 0, endRow: 1, endCol: 10 },
      { startRow: 4, startCol: 0, endRow: 4, endCol: 10 },
    ]);
  });

  it("finds the longest fragment of every pair in a report", async () => {
    const { files } = parseFiles(readReportCsv<FileRow>("with-analysis-data", "files.csv"));
    const pairs = readReportCsv<PairRow>("with-analysis-data", "pairs.csv");
    const { minLengthMatch } = parseMetadata(readReportCsv<MetadataRow>("with-analysis-data", "metadata.csv"));

    for (const pair of pairs) {
      const left = files[+pair.leftFileId].analysisData!;
      const right = files[+pair.rightFileId].analysisData!;
      const { fragments } = await computeFragments(left, right, minLengthMatch);

      expect(Math.max(...fragments.map((f) => f.length))).toBe(+pair.longestFragment);
    }
  });
});
