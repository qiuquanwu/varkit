import { ref } from "vue";

export interface HistoryItem {
  input: string;
  result: string;
  time: number; // unix ms
}

const STORAGE_KEY = "translate-history";
const MAX_ITEMS = 20;

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HistoryItem[];
  } catch { /* ignore */ }
  return [];
}

function saveHistory(items: HistoryItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useHistory() {
  const items = ref<HistoryItem[]>(loadHistory());

  function add(input: string, result: string) {
    // 去重：相同 input 只保留最新
    const filtered = items.value.filter((h) => h.input !== input);
    filtered.unshift({ input, result, time: Date.now() });
    if (filtered.length > MAX_ITEMS) filtered.length = MAX_ITEMS;
    items.value = filtered;
    saveHistory(filtered);
  }

  function remove(index: number) {
    items.value = items.value.filter((_, i) => i !== index);
    saveHistory(items.value);
  }

  function clearAll() {
    items.value = [];
    saveHistory([]);
  }

  return { items, add, remove, clearAll };
}
