import { Pair } from "@/api/models";

/**
 * Return a copy of the pair with the left and right side swapped.
 */
export function swapPair(pair: Pair): Pair {
  return {
    ...pair,
    leftFile: pair.rightFile,
    rightFile: pair.leftFile,
    leftCovered: pair.rightCovered,
    rightCovered: pair.leftCovered,
    leftTotal: pair.rightTotal,
    rightTotal: pair.leftTotal,
    leftIgnoredKgrams: pair.rightIgnoredKgrams,
    rightIgnoredKgrams: pair.leftIgnoredKgrams,
    fragments: pair.fragments
      ? pair.fragments.map((fragment) => ({ ...fragment, left: fragment.right, right: fragment.left }))
      : null,
  };
}
