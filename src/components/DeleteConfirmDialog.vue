<script setup lang="ts">
import { motion } from "motion-v";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";

defineProps<{
  currency: string | null;
  open: boolean;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  closeLabel: string;
}>();

const emit = defineEmits<{
  cancel: [];
  confirm: [];
}>();
</script>

<template>
  <DialogRoot :open="open" @update:open="(value) => !value && emit('cancel')">
    <DialogPortal>
      <DialogOverlay class="shade" />
      <DialogContent class="confirm-dialog">
        <motion.div
          :initial="{ opacity: 0, scale: 0.96, y: 8 }"
          :animate="{ opacity: 1, scale: 1, y: 0 }"
          :transition="{ duration: 0.18 }"
        >
          <DialogTitle>{{ title }} {{ currency }}?</DialogTitle>
          <DialogDescription>{{ description }}</DialogDescription>
          <div class="confirm-actions">
            <DialogClose as-child>
              <button
                class="confirm-button secondary"
                type="button"
                :aria-label="cancelLabel"
                @click="emit('cancel')"
              >
                {{ cancelLabel }}
              </button>
            </DialogClose>
            <button
              class="confirm-button danger"
              type="button"
              :aria-label="confirmLabel"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
          <button
            class="confirm-close"
            type="button"
            :aria-label="closeLabel"
            @click="emit('cancel')"
          >
            ×
          </button>
        </motion.div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
