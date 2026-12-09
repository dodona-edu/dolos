<template>
    <span class="label" :style="style">
      {{ label }}
    </span>
</template>

<script lang="ts" setup>
import { computed } from "vue";

interface Props {
  label?: string;
  color?: string;
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  color: undefined,
});

const label = computed(() => props.label || "No label");

const style = computed(() => ({
  color: props.color ?? "",
}));
</script>
