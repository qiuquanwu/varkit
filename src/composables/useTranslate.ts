import { ref, computed, type Ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import type { ApiSettings } from "@/composables/useApiSettings";

export const MAX_CHARS = 50;

export function useTranslate(apiSettings: Ref<ApiSettings>) {
  const input = ref("");
  const result = ref("");
  const loading = ref(false);
  const error = ref("");

  const charCount = computed(() => input.value.length);

  async function doTranslate() {
    const text = input.value.trim();
    if (!text) return;

    loading.value = true;
    error.value = "";
    result.value = "";

    try {
      result.value = await invoke("translate", {
        q: text,
        appKey: apiSettings.value.appKey,
        appSecret: apiSettings.value.appSecret,
        apiUrl: apiSettings.value.apiUrl,
      });
    } catch (e: any) {
      error.value = typeof e === "string" ? e : e?.message ?? "未知错误";
    } finally {
      loading.value = false;
    }
  }

  function clearAll() {
    input.value = "";
    result.value = "";
    error.value = "";
  }

  return { input, result, loading, error, charCount, doTranslate, clearAll };
}
