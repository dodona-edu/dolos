import { Pair } from "@/api/models";

export function pairsAsNestedMap(
  pairs: Pair[],
): Map<number, Map<number, Pair>> {
  const map = new Map<number, Map<number, Pair>>();

  for (const pair of pairs) {
    const leftPairs = map.get(pair.leftFile.id) ?? new Map<number, Pair>();
    map.set(pair.leftFile.id, leftPairs);
    leftPairs.set(pair.rightFile.id, pair);

    const rightPairs = map.get(pair.rightFile.id) ?? new Map<number, Pair>();
    map.set(pair.rightFile.id, rightPairs);
    rightPairs.set(pair.leftFile.id, pair);
  }
  return map;
}
