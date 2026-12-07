<template>
  <div class="d-flex align-center ga-1">
    <v-btn
      color="primary"
      variant="text"
      icon="mdi-chevron-left"
      size="x-small"
      exact
      :to="backItem"
    />
    <v-breadcrumbs class="pa-0" :items="items" color="primary" />
  </div>
</template>

<script lang="ts" setup>
import { useBreadcrumbStore } from "@/stores";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import { RouteLocationRaw, useRoute } from "vue-router";

interface Props {
  currentText?: string;
  currentTo?: RouteLocationRaw;
  previousFallbackText?: string;
  previousFallbackTo?: RouteLocationRaw;
}

const props = withDefaults(defineProps<Props>(), {
  currentText: undefined,
  currentTo: undefined,
  previousFallbackText: undefined,
  previousFallbackTo: undefined,
});
const route = useRoute();
const breadcrumbs = useBreadcrumbStore();
const { previousPage } = storeToRefs(breadcrumbs);

interface BreadcrumbItem {
  exact: boolean;
  title: string;
  to: RouteLocationRaw;
  disabled?: boolean;
}

// Breadcrumb items
const items = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [];

  if (previousPage.value) {
    items.push({
      exact: true,
      title: previousPage.value.name?.toString() ?? "",
      to: previousPage.value,
    });
  } else if (props.previousFallbackText && props.previousFallbackTo) {
    items.push({
      exact: true,
      title: props.previousFallbackText,
      to: props.previousFallbackTo,
    });
  }

  if (route) {
    items.push({
      exact: true,
      title: props.currentText ?? route.name?.toString() ?? "#",
      to: props.currentTo ?? route,
      disabled: true,
    });
  }

  return items;
});

// Back navigation
const backItem = computed(() => {
  return items?.value?.[items.value.length - 2]?.to;
});
</script>
