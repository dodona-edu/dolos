import init, { analyzePair, type Match } from "dolos-core-wasm";
import { AnalysisData, Fragment, Interval, Region, Selection } from "@/api/models";

// The fragments and the ignored regions of a pair.
export interface PairFragments {
  fragments: Fragment[];
  leftIgnored: Selection[];
  rightIgnored: Selection[];
}

// Initialisation of the WebAssembly module, started on the first call.
let ready: ReturnType<typeof init> | undefined;

// Selection that covers the fingerprints in the half-open interval `[start, end)`.
function spanSelection(regions: Region[], start: number, end: number): Selection {
  const [startRow, startCol, _endRow, _endCol] = regions[start];
  const [_startRow, _startCol, endRow, endCol] = regions[end - 1];
  return { startRow, startCol, endRow, endCol };
}

function matchToFragment(match: Match, leftRegions: Region[], rightRegions: Region[]): Fragment {
  return {
    left: spanSelection(leftRegions, match.leftStart, match.leftStart + match.length),
    right: spanSelection(rightRegions, match.rightStart, match.rightStart + match.length),
  };
}

// One selection per non-empty ignored interval of a file.
function ignoredSelections(intervals: Interval[], regions: Region[]): Selection[] {
  return intervals.filter(([start, end]) => start < end).map(([start, end]) => spanSelection(regions, start, end));
}

// Compare two files and return their fragments and ignored regions.
export async function computeFragments(
  left: AnalysisData,
  right: AnalysisData,
  minMatchLength: number,
): Promise<PairFragments> {
  ready ??= init();
  await ready;

  const toSequence = (data: AnalysisData) => ({
    fingerprints: data.fingerprints,
    ignored: data.ignored.map(([start, end]) => ({ start, end })),
  });
  const { matches } = analyzePair(toSequence(left), toSequence(right), { minMatchLength });

  return {
    fragments: matches.map((match) => matchToFragment(match, left.regions, right.regions)),
    leftIgnored: ignoredSelections(left.ignored, left.regions),
    rightIgnored: ignoredSelections(right.ignored, right.regions),
  };
}
