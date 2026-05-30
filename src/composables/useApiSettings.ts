import { ref, watch } from "vue";

export interface ApiSettings {
  appKey: string;
  appSecret: string;
  apiUrl: string;
}

const STORAGE_KEY = "api-settings";

function load(): ApiSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ApiSettings;
  } catch { /* ignore */ }
  return { appKey: "", appSecret: "", apiUrl: "https://openapi.youdao.com/api" };
}

export function useApiSettings() {
  const settings = ref<ApiSettings>(load());
  const isConfigured = () => !!settings.value.appKey.trim() && !!settings.value.appSecret.trim();

  watch(settings, (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
  }, { deep: true });

  return { settings, isConfigured };
}
