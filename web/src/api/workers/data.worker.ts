import init from "dolos-core-wasm";
import { AnalysisData } from "@/api/models";
import { comparePair, PairFragments } from "@/api/utils/fragments";

// Initialisation of the WebAssembly module, started on the first comparison.
let ready: ReturnType<typeof init> | undefined;

// Compare two files and return their fragments and ignored regions.
export async function compareFiles(
  left: AnalysisData,
  right: AnalysisData,
  minMatchLength: number,
): Promise<PairFragments> {
  ready ??= init();
  await ready;
  return comparePair(left, right, minMatchLength);
}
