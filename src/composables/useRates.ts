import { computed, watch, type Ref } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { frankfurterProvider } from "../data/exchange/frankfurter";

const DAY = 24 * 60 * 60 * 1000;

export function useRates(
  rates: { value: Record<string, string> },
  updatedAt: { value: number | null },
  ready: Ref<boolean>,
) {
  const query = useQuery({
    queryKey: ["exchange-rates", "USD"],
    queryFn: () => frankfurterProvider.fetchRates(),
    enabled: ready,
    staleTime: 0,
    gcTime: 7 * DAY,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  watch(
    () => query.data.value,
    (snapshot) => {
      if (
        !snapshot ||
        (updatedAt.value !== null && snapshot.updatedAt < updatedAt.value)
      ) {
        return;
      }

      rates.value = snapshot.rates;
      updatedAt.value = snapshot.updatedAt;
    },
    { immediate: true },
  );

  async function refresh() {
    await query.refetch();
  }

  return {
    error: computed(() => query.isError.value),
    loading: computed(() => query.isFetching.value),
    refresh,
  };
}
