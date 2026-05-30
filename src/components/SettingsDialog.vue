<script setup lang="ts">
import type { FormatDef } from "@/composables/useFormats";

defineProps<{
  show: boolean;
  formats: readonly FormatDef[];
  enabledIds: string[];
}>();

const emit = defineEmits<{
  close: [];
  toggle: [id: string];
}>();
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center"
        @click.self="emit('close')"
      >
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <div class="relative z-10 w-full max-w-sm mx-4 rounded-2xl border bg-card p-6 shadow-2xl">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-base font-semibold text-foreground">选择需要的格式</h2>
            <button
              class="text-muted-foreground/60 hover:text-foreground text-lg leading-none cursor-pointer rounded-full size-7 flex items-center justify-center hover:bg-accent transition-colors"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>

          <div class="space-y-1">
            <label
              v-for="fmt in formats"
              :key="fmt.id"
              class="flex items-center gap-3 text-sm text-foreground/85 cursor-pointer select-none py-2 px-3 rounded-lg hover:bg-accent/60 transition-colors"
            >
              <input
                type="checkbox"
                :checked="enabledIds.includes(fmt.id)"
                @change="emit('toggle', fmt.id)"
                class="h-4 w-4 shrink-0 rounded border-primary text-primary cursor-pointer accent-primary"
              />
              <span class="text-sm">{{ fmt.label }}</span>
            </label>
          </div>

          <div class="mt-6 pt-4 border-t flex justify-end">
            <button
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 px-5 bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 cursor-pointer"
              @click="emit('close')"
            >
              完成
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active { transition: all 0.2s ease; }
.modal-leave-active { transition: all 0.15s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from :deep(> :last-child),
.modal-leave-to :deep(> :last-child) { transform: scale(0.95); opacity: 0; }
.modal-enter-active :deep(> :last-child) { transition: all 0.2s ease; }
.modal-leave-active :deep(> :last-child) { transition: all 0.15s ease; }
</style>
