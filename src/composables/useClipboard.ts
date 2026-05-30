import { ref } from "vue";

interface Notification {
  id: number;
  message: string;
}

let nextId = 0;
const notifications = ref<Notification[]>([]);

export function useClipboard() {
  async function copyText(text: string, label?: string) {
    // 执行复制
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }

    // 显示通知
    const msg = label ? `已复制 ${label}` : "已复制到剪贴板";
    const id = ++nextId;
    notifications.value = [...notifications.value, { id, message: msg }];
    setTimeout(() => {
      notifications.value = notifications.value.filter((n) => n.id !== id);
    }, 1500);
  }

  return { copyText, notifications };
}
