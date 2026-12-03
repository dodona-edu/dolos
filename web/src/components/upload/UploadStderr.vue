<script lang="ts" setup>
import { computed } from "vue";

type Props = {
  stderr: string;
};
const props = defineProps<Props>();

// Prefixes that the CLI writes in color, with the CSS class of that color.
const PREFIXES: Record<string, string> = {
  "warning:": "upload-stderr-warning",
  "error:": "upload-stderr-error",
};

// Lines of stderr, with the colored prefix split off.
const lines = computed(() =>
  props.stderr.trimEnd().split("\n").map((line) => {
    const prefix = Object.keys(PREFIXES).find((p) => line.startsWith(p));
    return prefix
      ? { prefix, prefixClass: PREFIXES[prefix], text: line.slice(prefix.length) }
      : { text: line };
  })
);
</script>

<template>
  <pre class="upload-stderr"><span v-for="(line, i) in lines" :key="i" class="upload-stderr-line"><span v-if="line.prefix" :class="line.prefixClass">{{ line.prefix }}</span>{{ line.text }}</span></pre>
</template>

<style lang="scss" scoped>
.upload-stderr {
  max-height: 20em;
  overflow: auto;
  padding: 0.75em 1em;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.05);
  font-size: 0.85em;
  white-space: pre-wrap;
  word-break: break-word;
}

.upload-stderr-line {
  display: block;
  padding-left: 2ch;
  text-indent: -2ch;
}

.upload-stderr-warning {
  color: #c19c00;
  font-weight: bold;
}

.upload-stderr-error {
  color: #c50f1f;
  font-weight: bold;
}
</style>
