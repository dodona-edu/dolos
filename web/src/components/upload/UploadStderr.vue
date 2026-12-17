<script lang="ts" setup>
import { computed } from "vue";

type Props = {
  stderr: string;
};
const props = defineProps<Props>();

// Prefixes that the CLI writes in color, with the class of that color.
const PREFIXES: Record<string, string> = {
  "warning:": "text-warning",
  "error:": "text-error",
};

// Lines of stderr, with the colored prefix split off.
const lines = computed(() =>
  props.stderr
    .trimEnd()
    .split("\n")
    .map((line) => {
      const prefix = Object.keys(PREFIXES).find((p) => line.startsWith(p));
      return prefix ? { prefix, prefixClass: PREFIXES[prefix], text: line.slice(prefix.length) } : { text: line };
    }),
);
</script>

<template>
  <v-sheet color="grey-lighten-4" rounded max-height="20em" class="pa-3 overflow-y-auto">
    <pre class="text-pre-wrap text-break text-mono text-body-small"><span
      v-for="(line, i) in lines"
      :key="i"
      class="d-block"
    ><span v-if="line.prefix" class="font-weight-bold" :class="line.prefixClass">{{ line.prefix }}</span>{{ line.text }}</span></pre>
  </v-sheet>
</template>
