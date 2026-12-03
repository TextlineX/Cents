<script setup lang="ts">
import { CURRENCY_REGIONS } from "../constants/currencies";
import type { CurrencyCode } from "../types";

const props = defineProps<{
  currency: CurrencyCode;
}>();

const region = CURRENCY_REGIONS[props.currency] || "UN";
</script>

<template>
  <span
    class="flag"
    :class="`flag:${region}`"
    :aria-label="`${currency} flag`"
    role="img"
  />
</template>
