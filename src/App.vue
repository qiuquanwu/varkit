<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import Button from "@/components/ui/button/Button.vue";
import SettingsDialog from "@/components/SettingsDialog.vue";
import ApiSettingsDialog from "@/components/ApiSettingsDialog.vue";
import FormatCard from "@/components/FormatCard.vue";
import { useTranslate, MAX_CHARS } from "@/composables/useTranslate";
import { useFormats } from "@/composables/useFormats";
import { useClipboard } from "@/composables/useClipboard";
import { useHistory } from "@/composables/useHistory";
import { useApiSettings } from "@/composables/useApiSettings";

const api = useApiSettings();
const { input, result, loading, error, charCount, doTranslate, clearAll } = useTranslate(api.settings);
const { allFormats, enabledIds, toggleFormat, extractWords } = useFormats();
const { copyText, notifications } = useClipboard();
const { items: history, add: addHistory, remove: removeHistory, clearAll: clearHistory } = useHistory();

const showSettings = ref(false);
const showApiSettings = ref(false);

// 首次启动无配置时自动弹出
onMounted(() => {
  if (!api.isConfigured()) showApiSettings.value = true;
});

// ── 可见格式 ──
const visibleFormats = computed(() => {
  const words = extractWords(result.value);
  if (!words.length) return [];

  const en = new Set(enabledIds.value);
  return allFormats
    .filter((f) => en.has(f.id))
    .map((f) => ({ id: f.id, label: f.label, value: f.generate(words) }));
});

// ── 当前历史项匹配 ──
const activeHistoryIndex = computed(() => {
  if (!result.value || !input.value.trim()) return -1;
  return history.value.findIndex(
    (h) => h.input === input.value.trim() && h.result === result.value
  );
});

// ── 相对时间 ──
function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "刚刚";
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)} 小时前`;
  return `${Math.floor(diff / 86400_000)} 天前`;
}

// ── 翻译 ──
async function onTranslate() {
  await doTranslate();
  if (result.value) {
    addHistory(input.value.trim(), result.value);
  }
}

function onClear() {
  clearAll();
}

function copyAll() {
  const text = visibleFormats.value
    .map((f) => `${f.label}: ${f.value}`)
    .join("\n");
  copyText(text, "全部格式");
}

function onCopyFormat(value: string, label: string) {
  copyText(value, label);
}

function onApiSave(s: typeof api.settings.value) {
  api.settings.value = { ...s };
}

function restoreHistoryAndRefresh(item: { input: string; result: string }) {
  input.value = item.input;
  result.value = item.result;
  addHistory(item.input, item.result);
}
</script>

<template>
  <!-- 通知提示 -->
  <TransitionGroup
    tag="div"
    name="notify"
    class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none"
  >
    <div
      v-for="n in notifications"
      :key="n.id"
      class="rounded-lg bg-foreground px-4 py-2 text-sm text-background shadow-lg pointer-events-auto"
    >
      {{ n.message }}
    </div>
  </TransitionGroup>

  <div class="flex min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
    <!-- ═══ 左侧历史栏 ═══ -->
    <aside class="w-60 shrink-0 border-r border-border/60 bg-card/40 backdrop-blur-sm flex flex-col">
      <!-- 标题 -->
      <div class="flex items-center justify-between px-4 py-3.5 border-b border-border/40">
        <div class="flex items-center gap-2">
          <svg viewBox="0 0 1024 1024" class="size-4 text-muted-foreground" fill="currentColor">
            <path d="M512 128a384 384 0 0 0-384 384h-85.333333l110.933333 128 110.933334-128H179.2a332.8 332.8 0 0 1 332.8-332.8 332.8 332.8 0 0 1 332.8 332.8 332.8 332.8 0 0 1-332.8 332.8 340.266667 340.266667 0 0 1-217.6-76.8l-38.4 38.4a384 384 0 0 0 256 89.6 384 384 0 0 0 384-384 384 384 0 0 0-384-384z m-51.2 256v204.8l170.666667 102.4 25.6-42.666667-145.066667-85.333333V384h-51.2z"/>
          </svg>
          <span class="text-sm font-semibold text-foreground/80">翻译历史</span>
        </div>
        <button
          v-if="history.length"
          class="text-[11px] text-muted-foreground/50 hover:text-destructive/70 cursor-pointer transition-colors"
          @click="clearHistory"
        >
          清空
        </button>
      </div>

      <!-- 空状态 -->
      <div
        v-if="!history.length"
        class="flex-1 flex flex-col items-center justify-center px-6 py-12"
      >
        <div class="text-3xl mb-3 opacity-20">📋</div>
        <p class="text-xs text-muted-foreground/70 text-center leading-relaxed">
          暂无历史记录
        </p>
        <p class="text-[11px] text-muted-foreground/40 text-center mt-1">
          翻译后自动保存在此
        </p>
      </div>

      <!-- 历史列表 -->
      <div v-else class="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        <div
          v-for="(item, i) in history"
          :key="item.time"
          class="rounded-lg px-3 py-2.5 cursor-pointer transition-all duration-200 group"
          :class="i === activeHistoryIndex
            ? 'bg-accent/80 ring-1 ring-border/60'
            : 'hover:bg-accent/50'"
          @click="restoreHistoryAndRefresh(item)"
        >
          <div class="flex items-start justify-between gap-1">
            <div class="min-w-0 flex-1">
              <div class="text-[13px] text-foreground/90 truncate leading-snug">{{ item.input }}</div>
              <div class="text-[11px] text-muted-foreground/60 truncate mt-0.5">{{ item.result }}</div>
            </div>
            <button
              class="text-muted-foreground/20 hover:text-destructive/60 cursor-pointer opacity-0 group-hover:opacity-100 transition-all shrink-0 text-xs mt-0.5"
              @click.stop="removeHistory(i)"
              title="删除"
            >
              ✕
            </button>
          </div>
          <div class="text-[10px] text-muted-foreground/35 mt-1">{{ relativeTime(item.time) }}</div>
        </div>
      </div>
    </aside>

    <!-- ═══ 右侧主区域 ═══ -->
    <main class="flex-1 min-w-0 px-8 py-10 flex flex-col items-center">
      <div class="w-full max-w-2xl">
        <!-- 标题栏 -->
        <div class="flex items-start justify-between mb-7">
          <div>
            <h1 class="text-[26px] font-bold tracking-tight text-foreground">
              <span class="text-2xl mr-1.5">🔤</span>变量名神器
            </h1>
            <p class="text-[13px] text-muted-foreground/70 mt-1.5">
              输入中文词汇，一键生成多种命名格式
            </p>
          </div>
          <div class="flex items-center gap-2 mt-1">
            <Button
              variant="outline"
              size="sm"
              @click="showApiSettings = true"
              :class="!api.isConfigured() ? 'border-amber-400/50 text-amber-600 dark:text-amber-400' : ''"
            >
              <svg viewBox="0 0 1024 1024" class="size-4 mr-1.5" fill="currentColor">
                <path d="M512 128a85.333333 85.333333 0 0 1 85.333333 85.333333v85.333334h256a42.666667 42.666667 0 0 1 42.666667 42.666666v512a42.666667 42.666667 0 0 1-42.666667 42.666667H170.666667a42.666667 42.666667 0 0 1-42.666667-42.666667V341.333333a42.666667 42.666667 0 0 1 42.666667-42.666666h256v-85.333334a85.333333 85.333333 0 0 1 85.333333-85.333333z m-85.333333 256v298.666667h170.666666V384H426.666667z m256 0v298.666667h170.666666V384H682.666667z"/>
              </svg>
              密钥
            </Button>
            <Button
              variant="outline"
              size="sm"
              @click="showSettings = true"
            >
              <svg viewBox="0 0 1024 1024" class="size-4 mr-1.5" fill="currentColor">
                <path d="M469.333333 60.693333a85.333333 85.333333 0 0 1 85.333334 0l326.826666 188.714667a85.333333 85.333333 0 0 1 42.666667 73.898667v377.386666a85.333333 85.333333 0 0 1-42.666667 73.898667L554.666667 963.306667a85.333333 85.333333 0 0 1-85.333334 0L142.506667 774.592a85.333333 85.333333 0 0 1-42.666667-73.898667v-377.386666a85.333333 85.333333 0 0 1 42.666667-73.898667z m42.666667 73.898667L185.173333 323.306667v377.386666L512 889.408l326.826667-188.714667v-377.386666L512 134.592zM512 341.333333a170.666667 170.666667 0 1 1 0 341.333334 170.666667 170.666667 0 0 1 0-341.333334z m0 85.333334a85.333333 85.333333 0 1 0 0 170.666666 85.333333 85.333333 0 0 0 0-170.666666z"/>
              </svg>
              格式
            </Button>
          </div>
        </div>

        <!-- 设置弹窗 -->
        <SettingsDialog
          :show="showSettings"
          :formats="allFormats"
          :enabledIds="enabledIds"
          @close="showSettings = false"
          @toggle="toggleFormat"
        />

        <!-- API 设置弹窗 -->
        <ApiSettingsDialog
          :show="showApiSettings"
          :settings="api.settings.value"
          @close="showApiSettings = false"
          @save="onApiSave"
        />

        <!-- API 未配置提示 -->
        <div
          v-if="!api.isConfigured()"
          class="mb-4 rounded-xl border border-amber-400/30 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-2.5 flex items-center gap-2 text-[13px] text-amber-700 dark:text-amber-400"
        >
          <span>⚠️</span>
          <span class="flex-1">请先配置有道翻译 API 密钥</span>
          <button
            class="text-amber-600 dark:text-amber-400 underline cursor-pointer text-[12px] hover:text-amber-800 dark:hover:text-amber-300"
            @click="showApiSettings = true"
          >
            去配置
          </button>
        </div>

        <!-- ═══ 输入卡片 ═══ -->
        <div class="rounded-2xl border border-border/60 bg-card/60 shadow-sm p-5 pb-4">
          <div class="relative">
            <textarea
              v-model="input"
              placeholder="请输入中文词汇或短句…"
              rows="3"
              :maxlength="MAX_CHARS"
              :disabled="loading"
              class="flex w-full rounded-xl border-0 bg-transparent px-0 py-0 text-[15px] placeholder:text-muted-foreground/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              @keydown.ctrl.enter="onTranslate"
            ></textarea>
            <span
              class="absolute right-0 bottom-0 text-[11px] tabular-nums"
              :class="charCount >= MAX_CHARS ? 'text-destructive font-semibold' : 'text-muted-foreground/40'"
            >
              {{ charCount }}/{{ MAX_CHARS }}
            </span>
          </div>

          <div class="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
            <span class="text-[11px] text-muted-foreground/40">
              <kbd class="inline-flex items-center rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground/60">Ctrl</kbd>
              <span class="mx-0.5 text-[10px]">+</span>
              <kbd class="inline-flex items-center rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground/60">Enter</kbd>
              <span class="ml-1">快速翻译</span>
            </span>
            <div class="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                :disabled="loading || !input.trim()"
                @click="onClear"
              >
                清空
              </Button>
              <Button
                :disabled="loading || !input.trim() || !api.isConfigured()"
                @click="onTranslate"
                size="sm"
                :title="!api.isConfigured() ? '请先配置 API 密钥' : ''"
              >
                {{ loading ? "翻译中..." : "翻译" }}
              </Button>
            </div>
          </div>
        </div>

        <!-- 错误提示 -->
        <div
          v-if="error"
          class="mt-5 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-[13px] text-destructive/80"
        >
          ❌ {{ error }}
        </div>

        <!-- ═══ 翻译结果 ═══ -->
        <Transition name="result">
          <div v-if="result && visibleFormats.length" class="mt-7">
            <!-- 原始翻译 -->
            <div class="flex items-center gap-3 mb-5 px-1">
              <span class="text-[11px] font-semibold text-muted-foreground/60 tracking-wide uppercase shrink-0">翻译结果</span>
              <span class="h-px flex-1 bg-border/40" />
              <code class="text-sm text-foreground/70">{{ result }}</code>
              <button
                class="shrink-0 text-[11px] text-muted-foreground/50 hover:text-primary transition-colors cursor-pointer"
                @click="copyText(result, '原始翻译')"
              >
                复制
              </button>
            </div>

            <!-- 格式卡片网格 -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <FormatCard
                v-for="fmt in visibleFormats"
                :key="fmt.id"
                :format-id="fmt.id"
                :label="fmt.label"
                :value="fmt.value"
                @copy="onCopyFormat"
              />
            </div>

            <!-- 复制全部 -->
            <div class="flex justify-end mt-5">
              <button
                class="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground/50 hover:text-primary transition-colors cursor-pointer"
                @click="copyAll"
              >
                <svg viewBox="0 0 1024 1024" class="size-3.5" fill="currentColor">
                  <path d="M682.666667 341.333333h128v469.333334H341.333333v-128H213.333333V213.333333h469.333334v128z m0 85.333334v256h-256v42.666666h298.666666v-298.666666h-42.666666zM298.666667 298.666667v298.666666h298.666666V298.666667H298.666667z"/>
                </svg>
                复制全部格式
              </button>
            </div>
          </div>
        </Transition>

        <!-- 空状态 / 未翻译 -->
        <div
          v-if="!result && !loading && !error && !input.trim()"
          class="flex flex-col items-center justify-center mt-16 text-center"
        >
          <div class="text-5xl mb-4 opacity-10">✨</div>
          <p class="text-sm text-muted-foreground/50">输入中文，一键生成各种变量命名格式</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.result-enter-active {
  transition: all 0.35s ease;
}
.result-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

/* 通知提示动画 */
.notify-enter-active {
  transition: all 0.25s ease;
}
.notify-leave-active {
  transition: all 0.2s ease;
}
.notify-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}
.notify-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.95);
}
</style>
