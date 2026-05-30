<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";

const input = ref("");
const result = ref("");
const loading = ref(false);
const error = ref("");

async function doTranslate() {
  const text = input.value.trim();
  if (!text) return;

  loading.value = true;
  error.value = "";
  result.value = "";

  try {
    result.value = await invoke("translate", { q: text });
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
</script>

<template>
  <main class="container">
    <h1>🔤 有道翻译</h1>
    <p class="subtitle">输入中文词汇或句子，翻译为英文</p>

    <div class="input-area">
      <textarea
        v-model="input"
        placeholder="请输入中文..."
        rows="4"
        @keydown.ctrl.enter="doTranslate"
        :disabled="loading"
      ></textarea>
    </div>

    <div class="actions">
      <button
        class="btn-primary"
        @click="doTranslate"
        :disabled="loading || !input.trim()"
      >
        {{ loading ? "翻译中..." : "翻译" }}
      </button>
      <button class="btn-secondary" @click="clearAll" :disabled="loading">
        清空
      </button>
    </div>

    <div v-if="error" class="result error">
      <span class="label">❌ </span>{{ error }}
    </div>

    <div v-if="result" class="result success">
      <div class="label">翻译结果</div>
      <div class="translation">{{ result }}</div>
    </div>
  </main>
</template>

<style>
:root {
  font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  font-weight: 400;

  color: #1a1a1a;
  background-color: #f0f2f5;

  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.container {
  max-width: 560px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  min-height: 100vh;
}

h1 {
  text-align: center;
  font-size: 1.8rem;
  margin-bottom: 0.3rem;
}

.subtitle {
  text-align: center;
  color: #888;
  font-size: 0.95rem;
  margin-bottom: 2rem;
}

.input-area textarea {
  width: 100%;
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  padding: 0.9rem 1rem;
  font-size: 1rem;
  font-family: inherit;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
  background: #fff;
}

.input-area textarea:focus {
  border-color: #4a90d9;
  box-shadow: 0 0 0 3px rgba(74, 144, 217, 0.12);
}

.actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  justify-content: center;
}

button {
  border: none;
  border-radius: 8px;
  padding: 0.6em 1.8em;
  font-size: 1rem;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.2s, opacity 0.2s;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #4a90d9;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background-color: #3a7bc8;
}

.btn-secondary {
  background-color: #e8e8e8;
  color: #555;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #d5d5d5;
}

.result {
  margin-top: 1.5rem;
  padding: 1rem 1.2rem;
  border-radius: 10px;
  font-size: 0.95rem;
}

.result .label {
  font-weight: 600;
  margin-bottom: 0.4rem;
  font-size: 0.85rem;
  color: #666;
}

.result.error {
  background-color: #fff2f0;
  color: #cf1322;
  border: 1px solid #ffccc7;
}

.result.success {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.translation {
  font-size: 1.2rem;
  font-weight: 600;
  color: #333;
}

@media (prefers-color-scheme: dark) {
  :root {
    color: #e0e0e0;
    background-color: #1e1e1e;
  }

  .input-area textarea {
    background: #2a2a2a;
    border-color: #444;
    color: #e0e0e0;
  }

  .input-area textarea:focus {
    border-color: #5a9fd9;
    box-shadow: 0 0 0 3px rgba(90, 159, 217, 0.2);
  }

  .btn-secondary {
    background-color: #3a3a3a;
    color: #bbb;
  }

  .btn-secondary:hover:not(:disabled) {
    background-color: #4a4a4a;
  }

  .result.error {
    background-color: #2c1a1a;
    border-color: #5c2a2a;
  }

  .result.success {
    background-color: #1a2c1a;
    border-color: #2a5c2a;
  }

  .translation {
    color: #e0e0e0;
  }
}
</style>
