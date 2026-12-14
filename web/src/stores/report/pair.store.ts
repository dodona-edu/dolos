import { defineStore } from "pinia";
import { PairRow, parseCsv, parsePairs } from "@/api/utils";
import { shallowRef, computed } from "vue";
import { Cluster } from "@/util/clustering-algorithms/ClusterTypes";
import { singleLinkageCluster } from "@/util/clustering-algorithms/SingleLinkageClustering";
import { useSettingsStore, useFileStore, useMetadataStore } from "@/stores/report";
import { useAppMode } from "@/composables";
import { AnalysisData, File, Pair } from "@/api/models";
import { getClusterElements } from "@/util/clustering-algorithms/ClusterFunctions";
import type { PairFragments } from "@/api/workers/fragments.worker";
import { endpointSymbol } from "vite-plugin-comlink/symbol";

// Time after which the comparison of a pair is rejected.
const COMPARE_TIMEOUT_MS = 60_000;

/**
 * Store containing the pair data & helper functions.
 */
export const usePairStore = defineStore("pairs", () => {
  // List of pairs.
  const pairsById = shallowRef<Pair[]>([]);
  const pairsList = computed<Pair[]>(() => Object.values(pairsById.value));

  // If only one pair is available.
  const hasOnlyOnePair = computed<boolean>(() => pairsList.value.length === 1);
  // Get the only pair.
  const onlyPair = computed<Pair | null>(() => {
    if (hasOnlyOnePair.value) {
      return pairsList.value[0];
    }
    return null;
  });

  // Reference to the other stores.
  const settingsStore = useSettingsStore();
  const fileStore = useFileStore();
  const metadataStore = useMetadataStore();
  const { dataUrl } = useAppMode();

  // List of pairs to display (with active labels)
  const pairsActiveById = computed<Pair[]>(() => {
    if (!fileStore.hasLabels) {
      return pairsById.value;
    }
    const activeFilesById = fileStore.filesActiveById;
    const pairs: Pair[] = [];
    // Add all pairs that have both files active

    for (const pair of pairsList.value) {
      if (activeFilesById[pair.leftFile.id] && activeFilesById[pair.rightFile.id]) {
        pairs[pair.id] = pair;
      }
    }
    return pairs;
  });
  const pairsActiveList = computed<Pair[]>(() => {
    return Object.values(pairsActiveById.value).sort((a, b) => b.similarity - a.similarity);
  });

  // If this store has been hydrated.
  const hydrated = shallowRef(false);

  // Fragments worker
  type FragmentsWorker = typeof import("../../api/workers/fragments.worker");
  const fragmentsWorker = new ComlinkWorker<FragmentsWorker>(
    new URL("../../api/workers/fragments.worker.ts", import.meta.url),
  );

  // Rejects when the fragments worker does not load or throws an uncaught error.
  const fragmentsWorkerFailed = new Promise<never>((_, reject) => {
    fragmentsWorker[endpointSymbol].addEventListener(
      "error",
      (event) => reject(new Error("The fragments worker failed.", { cause: event })),
      { once: true },
    );
  });
  // Prevent an unhandled rejection before a comparison waits on this promise.
  fragmentsWorkerFailed.catch(() => {});

  // Compute the fragments of two files in the fragments worker. Reject on a worker error or after the timeout.
  async function computeFragments(
    left: AnalysisData,
    right: AnalysisData,
    minMatchLength: number,
  ): Promise<PairFragments> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("The comparison of the pair timed out.")), COMPARE_TIMEOUT_MS);
    });
    try {
      return await Promise.race([
        fragmentsWorker.computeFragments(left, right, minMatchLength),
        fragmentsWorkerFailed,
        timeout,
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  // Fetch the pairs from the CSV file.
  async function fetch(): Promise<PairRow[]> {
    const url = dataUrl.value + "/pairs.csv";
    return await parseCsv<PairRow>(url);
  }

  // Hydrate the store
  async function hydrate(): Promise<void> {
    // Make sure the file store is hydrated.
    if (!fileStore.hydrated) {
      throw new Error("The file store must be hydrated before the pair store.");
    }

    pairsById.value = parsePairs(await fetch(), fileStore.filesActiveById);
    hydrated.value = true;
  }

  // Populate the fragments and the ignored regions for a given pair.
  async function populateFragments(pair: Pair): Promise<Pair> {
    const left = pair.leftFile.analysisData;
    const right = pair.rightFile.analysisData;
    if (!left || !right) {
      throw new Error("The report has no analysis data for the files of this pair.");
    }

    const minMatchLength = metadataStore.metadata.minLengthMatch;
    const result = await computeFragments(left, right, minMatchLength);
    const pairWithFragments = { ...pair, ...result };
    // Skip the store update when the store was hydrated with another report in the meantime.
    if (pairsById.value[pair.id] === pair) pairsById.value[pair.id] = pairWithFragments;
    return pairWithFragments;
  }

  // Get a pair by its ID.
  function getPair(id: number): Pair {
    return pairsActiveById.value[id];
  }

  // Get a list of pairs for a given file.
  function getPairs(file: File): Pair[] {
    return pairsActiveList.value.filter((pair) => pair.leftFile === file || pair.rightFile === file) ?? [];
  }

  // Clustering
  const clustering = computed(() =>
    singleLinkageCluster(pairsActiveList.value, fileStore.filesActiveList, settingsStore.cutoffDebounced),
  );

  // Sorted Clustering
  const sortedClustering = computed(() => {
    const sortFn = (a: Cluster, b: Cluster): number => getClusterElements(b).size - getClusterElements(a).size;
    return [...clustering.value].sort(sortFn);
  });

  // Get the cluster for a given file.
  function getCluster(file: File | undefined): Cluster | undefined {
    if (!file) return undefined;

    // Find a cluster that contains a pair that contains the file.
    return clustering.value.find((cluster) =>
      [...cluster].some((pair) => pair.leftFile === file || pair.rightFile === file),
    );
  }

  // Get the index of the cluster for a given cluster.
  function getClusterIndex(cluster: Cluster | undefined): number {
    return sortedClustering.value.findIndex((c) => c === cluster);
  }

  // Get a cluster by its id.
  function getClusterById(id: number | string): Cluster | undefined {
    if (typeof id === "string") {
      return sortedClustering.value[parseInt(id)];
    } else {
      return sortedClustering.value[id];
    }
  }

  return {
    pairs: pairsById,
    pairsList,
    pairsActive: pairsActiveById,
    pairsActiveList,
    hasOnlyOnePair,
    onlyPair,
    hydrated,
    hydrate,
    populateFragments,
    getPair,
    getPairs,
    clustering,
    sortedClustering,
    getCluster,
    getClusterIndex,
    getClusterById,
  };
});
