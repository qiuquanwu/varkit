# 🔤 VarKit

> 输入中文词汇，一键翻译并生成多种编程命名格式。

基于 [Tauri v2](https://v2.tauri.app/) + [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/) + [Tailwind CSS](https://tailwindcss.com/) 构建的桌面翻译工具，使用有道智云文本翻译 API。

## 📸 界面截图

![软件截图](image.png)

---

## ✨ 功能

- **中→英翻译** — 调用有道翻译 API，输入中文即时翻译为英文
- **8 种命名格式** — 自动生成常用变量命名风格

  | 格式 | 示例 |
  |---|---|
  | 大驼峰 PascalCase | `HelloWorld` |
  | 小驼峰 camelCase | `helloWorld` |
  | 下划线 snake_case | `hello_world` |
  | 短横线 kebab-case | `hello-world` |
  | 常量 CONSTANT_CASE | `HELLO_WORLD` |
  | 首字大写横线 Train-Case | `Hello-World` |
  | 点分隔 dot.case | `hello.world` |
  | 数组 ['array'] | `['hello', 'world']` |

- **点击复制** — 任意格式卡片单击复制，顶部弹出提示
- **一键复制全部** — 一次性复制所有格式为键值对文本
- **格式筛选** — 设置面板勾选需要的格式，未勾选的不显示
- **翻译历史** — 左侧侧边栏常驻显示最近 20 条记录，点击回填
- **API 密钥配置** — 密钥通过界面弹窗配置，不做代码硬编码，未配置时禁用翻译
- **自适应暗色主题** — 跟随系统自动切换亮色/暗色
- **字符计数 + 快捷键** — 输入框实时显示 `12/50`，`Ctrl + Enter` 快速翻译

---

## 🛠 技术栈

| 层 | 技术 |
|---|---|
| 桌面框架 | Tauri v2 (Rust) |
| 前端框架 | Vue 3 + TypeScript |
| 构建工具 | Vite 6 |
| CSS | Tailwind CSS v4 |
| UI 组件 | reka-ui (headless) + 手写 shadcn-vue 风格组件 |
| 状态管理 | Vue Composition API (composables) |
| 通知提示 | 自实现 TransitionGroup 气泡 |
| 翻译 API | 有道智云文本翻译 (SHA-256 签名) |

---

## 📦 前置条件

- [Node.js](https://nodejs.org/) ≥ 18
- [pnpm](https://pnpm.io/) ≥ 8
- [Rust](https://www.rust-lang.org/tools/install) (via rustup)
- Windows: 需要 [Microsoft Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe)
- macOS: Xcode Command Line Tools (`xcode-select --install`)

更多系统依赖参考 [Tauri 官方文档](https://v2.tauri.app/start/prerequisites/)。

---

## 🚀 开发

```bash
# 安装依赖
pnpm install

# 启动开发模式（热更新）
pnpm tauri dev
```

仅调试前端（浏览器打开，不含原生功能）：

```bash
pnpm dev
```

---

## 📦 打包

```bash
pnpm tauri build
```

产物位置：

| 平台 | 安装包 |
|---|---|
| Windows | `src-tauri\target\release\bundle\nsis\VarKit_0.1.0_x64-setup.exe` |
| macOS | `src-tauri/target/release/bundle/dmg/VarKit_0.1.0_x64.dmg` |

> 打包前请修改 `src-tauri/tauri.conf.json` 中的 `version` 字段。

---

## 🔑 API 配置

1. 前往 [有道智云](https://ai.youdao.com/) 注册并创建应用
2. 开通「文本翻译」服务，获取 **AppKey** 和 **AppSecret**
3. 首次启动应用会自动弹出配置窗口，填写保存即可

配置保存在本地浏览器存储中，不会上传。

---

## 📁 项目结构

```
src/
├── App.vue                         # 主界面（编排层）
├── main.ts                         # 入口
├── style.css                       # Tailwind + 主题 CSS 变量
├── components/
│   ├── FormatCard.vue              # 单张格式卡片
│   ├── SettingsDialog.vue          # 格式设置弹窗
│   ├── ApiSettingsDialog.vue       # API 密钥配置弹窗
│   └── ui/button/Button.vue        # shadcn-vue 风格 Button
├── composables/
│   ├── useTranslate.ts             # 翻译逻辑 + invoke
│   ├── useFormats.ts               # 格式定义 + 设置 + localStorage
│   ├── useClipboard.ts             # 剪贴板 + 通知
│   ├── useHistory.ts               # 翻译历史管理
│   └── useApiSettings.ts           # API 密钥管理
└── lib/utils.ts                    # cn() 工具函数

src-tauri/
├── src/lib.rs                      # Rust 后端（翻译命令 + 窗口初始化）
├── tauri.conf.json                 # Tauri 配置
└── icons/                          # 应用图标
```

## 📄 许可

MIT
