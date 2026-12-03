<script setup lang="ts">
import { ref } from "vue";
import { getFlagUrl } from "../utils/currencyFlags";
import type { CurrencyCode } from "../types";

const props = defineProps<{
  currency: CurrencyCode;
}>();

const flagUrl = getFlagUrl(props.currency);
const imageFailed = ref(false);
</script>

<template>
  <img
    v-if="flagUrl && !imageFailed"
    class="currency-flag"
    :src="flagUrl"
    :alt="`${currency} flag`"
    @error="imageFailed = true"
  />
  <span v-else class="currency-flag currency-fallback" aria-hidden="true">
    ¤
  </span>
</template>
