<template>
  <v-table class="graph-list" fixed-header :height="props.maxHeight" density="compact">
    <thead>
      <tr>
        <th>Submission</th>
        <th v-if="hasTimestamps">Timestamp</th>
      </tr>
    </thead>

    <tbody class="graph-list-body">
      <router-link
        v-for="file in files"
        :id="`file-${file.id}`"
        :key="file.id"
        v-slot="{ navigate }"
        class="graph-list-row"
        :class="{ selected: selectedFiles?.includes(file) }"
        :to="{ name: 'Submission', params: { fileId: String(file.id) } }"
        custom
      >
        <tr @click="navigate">
          <td class="d-flex align-center">
            <label-dot :file="file" />

            <span class="ml-2">{{ file.extra.fullName ?? file.shortPath }}</span>
          </td>

          <td v-if="hasTimestamps">
            <file-timestamp :file="file" />
          </td>
        </tr>
      </router-link>
    </tbody>
  </v-table>
</template>

<script lang="ts" setup>
import { computed, watch } from "vue";
import { File } from "@/api/models";
import { Cluster } from "@/util/clustering-algorithms/ClusterTypes";
import { getClusterElementsArray } from "@/util/clustering-algorithms/ClusterFunctions";
import { timestampSort } from "@/util/SortingFunctions";
import { useFileStore } from "@/stores/report";
import { storeToRefs } from "pinia";

interface Props {
  cluster: Cluster;
  selectedFiles?: File[];
  maxHeight?: string;
  scroll?: boolean;
  clickable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  selectedFiles: undefined,
  maxHeight: undefined,
});
const { hasTimestamps } = storeToRefs(useFileStore());

// List of files in the cluster.
// Sorted by timestamp.
const files = computed(() => {
  return getClusterElementsArray(props.cluster).sort(
    timestampSort<File>((f) => f.extra.timestamp || new Date())
  );
});

watch(
  () => props.selectedFiles,
  () => {
    if (props.selectedFiles && props.selectedFiles.length > 0 && props.scroll) {
      // const file = props.selectedFiles[0];
      // TODO: find a suitable replacement
      // vuetify.goTo(`#file-${file.id}`, {
      //   container: ".graph-list-body",
      // });
    }
  }
);
</script>

<style lang="scss" scoped>
.graph-list {
  max-height: v-bind("props.maxHeight");

  // No wrapping of columns
  td {
    white-space: nowrap;
  }

  &-body tr:hover {
    cursor: pointer;
    background-color: rgba(0, 0, 0, 0.03);
  }
}
</style>
