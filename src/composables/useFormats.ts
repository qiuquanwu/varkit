import { ref, watch } from "vue";

export interface FormatDef {
  id: string;
  label: string;
  generate: (words: string[]) => string;
}

const ALL_FORMATS: FormatDef[] = [
  {
    id: "pascal",
    label: "大驼峰 PascalCase",
    generate: (w) => w.map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join(""),
  },
  {
    id: "camel",
    label: "小驼峰 camelCase",
    generate: (w) => {
      const pascal = w.map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join("");
      return pascal.charAt(0).toLowerCase() + pascal.slice(1);
    },
  },
  {
    id: "snake",
    label: "下划线 snake_case",
    generate: (w) => w.map((x) => x.toLowerCase()).join("_"),
  },
  {
    id: "kebab",
    label: "短横线 kebab-case",
    generate: (w) => w.map((x) => x.toLowerCase()).join("-"),
  },
  {
    id: "constant",
    label: "常量 CONSTANT_CASE",
    generate: (w) => w.map((x) => x.toUpperCase()).join("_"),
  },
  {
    id: "train",
    label: "首字大写横线 Train-Case",
    generate: (w) => w.map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join("-"),
  },
  {
    id: "dot",
    label: "点分隔 dot.case",
    generate: (w) => w.map((x) => x.toLowerCase()).join("."),
  },
  {
    id: "array",
    label: "数组 ['array']",
    generate: (w) => `[${w.map((x) => `'${x.toLowerCase()}'`).join(", ")}]`,
  },
  {
    id: "url",
    label: "URL 路径 url/path",
    generate: (w) => "/" + w.map((x) => x.toLowerCase()).join("/"),
  },
];

export interface FormatItem {
  id: string;
  label: string;
  value: string;
}

export function useFormats() {
  function loadSettings(): string[] {
    try {
      const raw = localStorage.getItem("translate-formats");
      if (raw) return JSON.parse(raw) as string[];
    } catch { /* ignore */ }
    return ALL_FORMATS.map((f) => f.id);
  }

  const enabledIds = ref<string[]>(loadSettings());

  watch(enabledIds, (ids) => {
    localStorage.setItem("translate-formats", JSON.stringify(ids));
  }, { deep: true });

  function isEnabled(id: string) {
    return enabledIds.value.includes(id);
  }

  function toggleFormat(id: string) {
    if (enabledIds.value.includes(id)) {
      enabledIds.value = enabledIds.value.filter((x) => x !== id);
    } else {
      enabledIds.value = [...enabledIds.value, id];
    }
  }

  /** 从翻译结果中提取单词列表 */
  function extractWords(text: string): string[] {
    return text
      .replace(/[^\w\s\-]/g, "")
      .split(/[\s\-]+/)
      .filter(Boolean);
  }

  return {
    allFormats: ALL_FORMATS,
    enabledIds,
    isEnabled,
    toggleFormat,
    extractWords,
  };
}
