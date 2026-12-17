import { defineStore } from "pinia";
import { shallowRef } from "vue";
import { refDebounced } from "@vueuse/core";
import { DEFAULT_SIMILARITY_THRESHOLD } from "@/api/utils";

export const useSettingsStore = defineStore("settings", () => {
  const isAnonymous = shallowRef(false);
  const cutoff = shallowRef(DEFAULT_SIMILARITY_THRESHOLD);
  const cutoffDefault = shallowRef(DEFAULT_SIMILARITY_THRESHOLD);
  const cutoffDebounced = refDebounced(cutoff, 100);

  return { isAnonymous, cutoff, cutoffDefault, cutoffDebounced };
});
