<script setup lang="ts">
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronDown,
  Settings,
  X,
} from "@lucide/vue";
import { computed } from "vue";

const props = defineProps<{
  name: "arrow" | "back" | "chevron" | "close" | "settings";
}>();

const icons = {
  arrow: ArrowLeftRight,
  back: ArrowLeft,
  chevron: ChevronDown,
  close: X,
  settings: Settings,
};

const icon = computed(() => icons[props.name]);
</script>

<template>
  <component :is="icon" aria-hidden="true" />
</template>
