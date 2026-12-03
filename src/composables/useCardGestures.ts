import { nextTick, onMounted, onUnmounted, ref, type Ref } from "vue";
import type { CurrencyCode } from "../types";

const SWIPE_DISTANCE = 116;
const SWIPE_THRESHOLD = 58;
const GESTURE_THRESHOLD = 8;

export function useCardGestures(
  currencies: Ref<CurrencyCode[]>,
  ready: Ref<boolean>,
  activate: (currency: CurrencyCode) => void,
  haptic: (style: "light" | "medium") => Promise<void>,
) {
  const swipeCurrency = ref<CurrencyCode | null>(null);
  const dragCurrency = ref<CurrencyCode | null>(null);
  const swipeDelta = ref(0);
  type GestureMode = "pending" | "scroll" | "swipe" | "drag";

  interface GestureState {
    currency: CurrencyCode;
    id: number;
    mode: GestureMode;
    startX: number;
    startY: number;
    initialOffset: number;
  }

  let gesture: GestureState | null = null;
  let longPressTimer: number | undefined;

  function startGesture(event: PointerEvent, currency: CurrencyCode) {
    const target = event.target as HTMLElement;
    if (event.pointerType === "touch") return;

    if (
      !ready.value ||
      event.button !== 0 ||
      target.closest("button, input") ||
      gesture
    ) {
      return;
    }

    if (swipeCurrency.value !== currency) {
      swipeCurrency.value = null;
      swipeDelta.value = 0;
    }
    gesture = {
      currency,
      id: event.pointerId,
      mode: "pending",
      startX: event.clientX,
      startY: event.clientY,
      initialOffset: swipeCurrency.value === currency ? swipeDelta.value : 0,
    };

    longPressTimer = window.setTimeout(() => {
      if (!gesture) {
        return;
      }

      gesture.mode = "drag";
      dragCurrency.value = currency;
      swipeCurrency.value = null;
      swipeDelta.value = 0;
      void haptic("medium");

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }, 350);
  }

  function moveGesture(event: PointerEvent) {
    if (
      event.pointerType === "touch" ||
      !gesture ||
      gesture.id !== event.pointerId
    ) {
      return;
    }

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;

    if (
      gesture.mode === "pending" &&
      Math.max(Math.abs(deltaX), Math.abs(deltaY)) > GESTURE_THRESHOLD
    ) {
      window.clearTimeout(longPressTimer);
      gesture.mode = Math.abs(deltaX) > Math.abs(deltaY) ? "swipe" : "scroll";
    }

    if (gesture.mode === "scroll") {
      return;
    }

    if (gesture.mode === "swipe") {
      if (currencies.value.length <= 2) return;
      swipeDelta.value = Math.min(
        0,
        Math.max(-SWIPE_DISTANCE, gesture.initialOffset + deltaX),
      );
      swipeCurrency.value = gesture.currency;
    }

    if (gesture.mode === "drag") {
      // Only an actively dragged card may programmatically scroll the viewport.
      const viewportHeight =
        window.visualViewport?.height ?? window.innerHeight;
      if (event.clientY < 60) window.scrollBy(0, -10);
      else if (event.clientY > viewportHeight - 60) window.scrollBy(0, 10);
      const element = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>("[data-currency]");
      const target = element?.dataset.currency;
      const rect = element?.getBoundingClientRect();

      if (target && target !== gesture.currency) {
        const fromIndex = currencies.value.indexOf(gesture.currency);
        const toIndex = currencies.value.indexOf(target);

        if (
          fromIndex >= 0 &&
          toIndex >= 0 &&
          rect &&
          (fromIndex < toIndex
            ? event.clientY >= rect.top + rect.height / 2
            : event.clientY <= rect.top + rect.height / 2)
        ) {
          const reordered = [...currencies.value];
          reordered.splice(fromIndex, 1);
          reordered.splice(toIndex, 0, gesture.currency);
          const before = new Map(
            Array.from(
              document.querySelectorAll<HTMLElement>(
                ".swipe-action[data-currency]",
              ),
            ).map((el) => [
              el.dataset.currency,
              el.getBoundingClientRect().top,
            ]),
          );
          currencies.value = reordered;
          void nextTick(() => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            for (const el of document.querySelectorAll<HTMLElement>(
              ".swipe-action[data-currency]",
            )) {
              const previous = before.get(el.dataset.currency);
              if (
                previous === undefined ||
                el.dataset.currency === dragCurrency.value
              )
                continue;
              const dy = previous - el.getBoundingClientRect().top;
              if (Math.abs(dy) < 1) continue;
              for (const animation of el.getAnimations()) animation.cancel();
              el.animate(
                [
                  { transform: `translateY(${dy}px)` },
                  { transform: "translateY(0)" },
                ],
                { duration: 180, easing: "ease-out" },
              );
            }
          });
        }
      }
    }
  }

  function endGesture(event: PointerEvent) {
    if (
      event.pointerType === "touch" ||
      !gesture ||
      gesture.id !== event.pointerId
    ) {
      return;
    }

    window.clearTimeout(longPressTimer);
    const completedGesture = gesture;
    gesture = null;

    if (completedGesture.mode === "pending") {
      if (completedGesture.initialOffset < 0) {
        swipeCurrency.value = null;
        swipeDelta.value = 0;
      } else activate(completedGesture.currency);
    }

    if (completedGesture.mode === "swipe") {
      swipeCurrency.value =
        currencies.value.length > 2 &&
        completedGesture.initialOffset +
          event.clientX -
          completedGesture.startX <
          -SWIPE_THRESHOLD
          ? completedGesture.currency
          : null;
      swipeDelta.value = swipeCurrency.value ? -SWIPE_DISTANCE : 0;
      if (swipeCurrency.value) {
        void haptic("light");
      }
    }

    dragCurrency.value = null;
  }

  function pointerCancel(event: PointerEvent) {
    if (event.pointerType !== "touch") cancelGesture();
  }
  function cancelGesture() {
    window.clearTimeout(longPressTimer);
    gesture = null;
    dragCurrency.value = null;
    swipeDelta.value = 0;
    swipeCurrency.value = null;
  }

  function touchPointer(event: TouchEvent, touch: Touch): PointerEvent {
    return {
      target: event.target,
      button: 0,
      pointerType: "touch-adapter",
      pointerId: touch.identifier,
      clientX: touch.clientX,
      clientY: touch.clientY,
    } as PointerEvent;
  }
  function touchStart(event: TouchEvent) {
    if (event.touches.length !== 1) {
      cancelGesture();
      return;
    }
    const card = (event.target as HTMLElement).closest<HTMLElement>(".card");
    const currency =
      card?.closest<HTMLElement>("[data-currency]")?.dataset.currency;
    if (currency)
      startGesture(touchPointer(event, event.changedTouches[0]), currency);
  }
  function touchMove(event: TouchEvent) {
    if (!gesture) return;
    const touch = Array.from(event.changedTouches).find(
      (t) => t.identifier === gesture?.id,
    );
    if (!touch) return;
    moveGesture(touchPointer(event, touch));
    const mode = gesture?.mode;
    if ((mode === "swipe" || mode === "drag") && event.cancelable)
      event.preventDefault();
  }
  function touchEnd(event: TouchEvent) {
    const touch = Array.from(event.changedTouches).find(
      (t) => t.identifier === gesture?.id,
    );
    if (touch) {
      const mode = gesture?.mode;
      if (
        (mode === "pending" || mode === "drag" || mode === "swipe") &&
        event.cancelable
      )
        event.preventDefault();
      endGesture(touchPointer(event, touch));
    }
  }

  onMounted(() => {
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("touchend", touchEnd, { passive: false });
    window.addEventListener("touchcancel", cancelGesture);
    window.addEventListener("pointermove", moveGesture);
    window.addEventListener("pointerup", endGesture);
    window.addEventListener("pointercancel", pointerCancel);
  });
  onUnmounted(() => {
    window.removeEventListener("touchstart", touchStart);
    window.removeEventListener("touchmove", touchMove);
    window.removeEventListener("touchend", touchEnd);
    window.removeEventListener("touchcancel", cancelGesture);
    window.removeEventListener("pointermove", moveGesture);
    window.removeEventListener("pointerup", endGesture);
    window.removeEventListener("pointercancel", pointerCancel);
    cancelGesture();
  });
  return {
    swipeCurrency,
    dragCurrency,
    swipeDelta,
    startGesture,
    cancelGesture,
  };
}
