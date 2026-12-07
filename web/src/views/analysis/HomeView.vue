<script lang="ts" setup>
import { usePairStore } from "@/stores/report";
import OverviewView from "./OverviewView.vue";
import PairView from "./PairView.vue";

const pair = usePairStore();
</script>

<template>
  <PairView v-if="pair.hasOnlyOnePair" :pair-id="String(pair.onlyPair?.id)" />
  <OverviewView v-else />   
</template>
