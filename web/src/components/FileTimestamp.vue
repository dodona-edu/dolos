<template>
  <span>
    <span v-if="props.long">
      {{ timeLong }}
    </span>

    <v-tooltip v-else location="top">
      <template #activator="{ props: activatorProps }">
        <span class="short-timestamp" v-bind="activatorProps">
          {{ timeShort }}
        </span>
      </template>

      {{ timeLong }}
    </v-tooltip>
  </span>
</template>

<script lang="ts" setup>
import { File } from "@/api/models";
import { formatLongDateTime, formatShortDateTime } from "@/util/TimeFormatter";
import { computed } from "vue";

interface Props {
  file?: File;
  timestamp?: Date | string;
  long?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  file: undefined,
  timestamp: undefined,
});

const timestamp = computed(
  () => props.file?.extra?.timestamp ?? props.timestamp ?? new Date()
);
const timeShort = computed(() => formatShortDateTime(timestamp.value));
const timeLong = computed(() => formatLongDateTime(timestamp.value));
</script>

<style lang="scss" scoped>
.short-timestamp {
  text-decoration: underline dotted;
  text-decoration-color: rgba(0, 0, 0, 0.5);
}
</style>
