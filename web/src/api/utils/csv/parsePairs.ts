import { File, Pair } from "@/api/models";

/**
 * A row of `pairs.csv`.
 */
export interface PairRow {
  id: string;
  leftFileId: string;
  rightFileId: string;
  similarity: string;
  longestFragment: string;
  overlapLeft: string;
  overlapRight: string;
  totalLeft: string;
  totalRight: string;
  totalOverlap: string;
}

export function parsePairs(pairData: PairRow[], files: File[]): Pair[] {
  const pairs: Pair[] = [];
  for (const row of pairData) {
    const id = parseInt(row.id);
    pairs[id] = {
      id,
      similarity: parseFloat(row.similarity),
      longestFragment: parseInt(row.longestFragment),
      totalOverlap: parseInt(row.totalOverlap),
      leftCovered: parseInt(row.overlapLeft),
      rightCovered: parseInt(row.overlapRight),
      leftTotal: parseInt(row.totalLeft),
      rightTotal: parseInt(row.totalRight),
      leftFile: files[parseInt(row.leftFileId)],
      rightFile: files[parseInt(row.rightFileId)],
      fragments: null,
      leftIgnoredKgrams: [],
      rightIgnoredKgrams: [],
    };
  }
  return pairs;
}
