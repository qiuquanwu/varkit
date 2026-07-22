<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  label: string;
  value: string;
  formatId: string;
}>();

const emit = defineEmits<{
  copy: [value: string, label: string];
}>();

const colors: Record<string, string> = {
  pascal:   "border-l-blue-400",
  camel:    "border-l-emerald-400",
  snake:    "border-l-amber-400",
  kebab:    "border-l-orange-400",
  constant: "border-l-rose-400",
  train:    "border-l-violet-400",
  dot:      "border-l-cyan-400",
  array:    "border-l-pink-400",
  url:      "border-l-sky-400",
};

const bgColors: Record<string, string> = {
  pascal:   "hover:bg-blue-50/50 dark:hover:bg-blue-950/20",
  camel:    "hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20",
  snake:    "hover:bg-amber-50/50 dark:hover:bg-amber-950/20",
  kebab:    "hover:bg-orange-50/50 dark:hover:bg-orange-950/20",
  constant: "hover:bg-rose-50/50 dark:hover:bg-rose-950/20",
  train:    "hover:bg-violet-50/50 dark:hover:bg-violet-950/20",
  dot:      "hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20",
  array:    "hover:bg-pink-50/50 dark:hover:bg-pink-950/20",
  url:      "hover:bg-sky-50/50 dark:hover:bg-sky-950/20",
};

const accentClass = computed(() => colors[props.formatId] || "border-l-muted-foreground/30");
const hoverClass = computed(() => bgColors[props.formatId] || "");
</script>

<template>
  <div
    class="flex flex-col justify-between rounded-lg border border-l-2 bg-card px-4 py-3 cursor-pointer select-none transition-all duration-200 hover:shadow-md active:scale-[0.98] group"
    :class="[accentClass, hoverClass]"
    @click="emit('copy', value, label)"
    title="点击复制"
  >
    <div class="flex items-center justify-between mb-1.5">
      <span class="text-[11px] text-muted-foreground font-medium">{{ label }}</span>
      <svg
        viewBox="0 0 1024 1024"
        class="size-3.5 shrink-0 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors"
        fill="currentColor"
      >
        <path d="M682.666667 341.333333h128v469.333334H341.333333v-128H213.333333V213.333333h469.333334v128z m0 85.333334v256h-256v42.666666h298.666666v-298.666666h-42.666666zM298.666667 298.666667v298.666666h298.666666V298.666667H298.666667z"/>
      </svg>
    </div>
    <code class="text-sm font-semibold font-mono text-foreground truncate">
      {{ value }}
    </code>
  </div>
</template>
