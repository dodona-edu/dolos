<template>
  <div class="d-flex fill-height">
    <pair-code-match-editor
      v-model:hovering-match="hoveringMatch"
      v-model:selected-match="selectedMatch"
      class="fill-height w-100"
      side="left"
      :pair="pair"
      :metadata="props.metadata"
    />
    <pair-code-match-editor
      v-model:selected-match="selectedMatch"
      v-model:hovering-match="hoveringMatch"
      class="fill-height w-100"
      side="right"
      :pair="pair"
      :metadata="props.metadata"
    />
  </div>
</template>

<script lang="ts" setup>
import { shallowRef } from "vue";
import { Pair, Metadata, Fragment } from "@/api/models";

interface Props {
  pair: Pair;
  metadata: Metadata;
}

const props = withDefaults(defineProps<Props>(), {});

// Selected match.
const selectedMatch = shallowRef<Fragment | null>(null);
// Hovering match.
const hoveringMatch = shallowRef<Fragment | null>(null);
</script>
