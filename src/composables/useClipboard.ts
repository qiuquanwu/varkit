import { toast } from "vue-sonner";

export function useClipboard() {
  async function copyText(text: string, label?: string) {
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
    toast.success(label ? `已复制 ${label}` : "已复制到剪贴板");
  }

  return { copyText };
}
