<script setup lang="ts">
import { ref } from "vue";
import type { ApiSettings } from "@/composables/useApiSettings";

const props = defineProps<{
  show: boolean;
  settings: ApiSettings;
}>();

const emit = defineEmits<{
  close: [];
  save: [settings: ApiSettings];
}>();

const appKey = ref(props.settings.appKey);
const appSecret = ref(props.settings.appSecret);
const apiUrl = ref(props.settings.apiUrl);

function onSave() {
  emit("save", {
    appKey: appKey.value.trim(),
    appSecret: appSecret.value.trim(),
    apiUrl: apiUrl.value.trim() || "https://openapi.youdao.com/api",
  });
  emit("close");
}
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
            <h2 class="text-base font-semibold text-foreground">API 设置</h2>
            <button
              class="text-muted-foreground/60 hover:text-foreground text-lg leading-none cursor-pointer rounded-full size-7 flex items-center justify-center hover:bg-accent transition-colors"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="text-[13px] font-medium text-foreground/80">AppKey</label>
              <input
                v-model="appKey"
                type="text"
                placeholder="请输入应用 ID"
                class="mt-1.5 flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label class="text-[13px] font-medium text-foreground/80">AppSecret</label>
              <input
                v-model="appSecret"
                type="password"
                placeholder="请输入应用密钥"
                class="mt-1.5 flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label class="text-[13px] font-medium text-foreground/80">API 地址</label>
              <input
                v-model="apiUrl"
                type="text"
                placeholder="https://openapi.youdao.com/api"
                class="mt-1.5 flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div class="mt-6 pt-4 border-t flex justify-end gap-2">
            <button
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 px-4 bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 cursor-pointer"
              @click="emit('close')"
            >
              取消
            </button>
            <button
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 px-5 bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 cursor-pointer"
              @click="onSave"
            >
              保存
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
