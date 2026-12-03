# BlueTodo Monitor · 中英双语桌面悬浮待办与目标追踪

> **简体中文** · 轻量 Windows 离线桌面悬浮待办（开源 WinForms + WebView2），支持 **专注模式与 `40%–95%` 自定义透明度**、**待办分支进度直览**、6 款渐变皮肤（含极夜暗黑）、板块钉选至横栏直接打卡、四边四角自由缩放与 Win10 圆角/DPI V2，集成「每日目标」、「天数追踪」、每月自动归档、3 步新手引导与双通道更新检测。  
> **English** · A lightweight, offline-first bilingual Windows floating desktop todo widget (open-source WinForms + WebView2) featuring **Focus Mode & Live Opacity Slider (40%–95%)**, **Subtask Branch Expansion**, **6 Gradient Themes (with Midnight Dark)**, **Compact Bar Section Pinning**, **8-Direction Free Resize + Win10 Rounded Corners & HiDPI V2**, **Daily Goals**, **Day Trackers**, **Auto-Archiving**, and a **Dual-Channel GitHub Updater**.

<p align="center">
  <a href="#简体中文">简体中文</a> &nbsp;|&nbsp; <a href="#english">English</a>
</p>

<p align="center">
  <img src="docs/banner.png" alt="BlueTodo Monitor Bilingual Banner" width="100%" />
</p>

<p align="center">
  <img src="docs/demo.gif" alt="BlueTodo Monitor v1.9.1 Live Demo" width="760" />
</p>

<details>
  <summary align="center">点击展开查看静态界面 1:1 截图（主面板 / 极夜暗黑 / 钉选横栏）· Click to expand static 1:1 screenshots</summary>
  <br />
  <p align="center">
    <img src="docs/preview-compact.png" alt="BlueTodo Monitor Compact Bar Preview" width="380" />
  </p>
  <p align="center">
    <img src="docs/preview-main.png" alt="BlueTodo Monitor 简体中文主面板" width="380" />
    &nbsp;&nbsp;
    <img src="docs/preview-main-en.png" alt="BlueTodo Monitor English Main Panel" width="380" />
  </p>
</details>

---

<a id="简体中文"></a>

## 简体中文

### 授权说明

本项目以 **MIT License** 开源。

- 作者与维护：马欣
- 项目仓库：[github.com/CodeCoreLab/BlueTodo-Monitor](https://github.com/CodeCoreLab/BlueTodo-Monitor)
- 开源协议：[MIT License](LICENSE)

---

### 核心功能亮点（v1.9.1）

- **启动失败不再静默消失（v1.9.1 新增）**：
  - 缺 DLL、类型加载失败、数据目录不可达等启动期异常，原先会让进程无声退出、零日志；现在统一写入 `data\error.log`（`startup crashed:` / `ui thread exception:`），数据目录本身不可用时退到 `%TEMP%\BlueTodo\crash.log`，保证「启动即死」也留证。
- **数据目录不可达自动降级（v1.9.1 新增）**：
  - `BLUETODO_DATA_DIR` 指向不存在的盘符、超长路径或含非法字符时不再崩溃（原报 `0xE0434352`），自动回落到默认数据目录正常启动。
- **自启动开关修复 + 备份可直接运行（v1.9.1 新增）**：
  - `BlueTodo.exe --enable-autostart` / `--disable-autostart` 原先被丢弃、完全不生效，现解析并**读回校验**实际注册表状态，成功退出码 `0`、失败 `1`；`backup/` 备份补齐 WebView2 DLL 与 `web/` 资源，成为真正可独立启动的回滚点。
- **专注模式 + 自定义透明度滑块（v1.9.0 新增）**：
  - 点击筛选栏右侧「专注」进入极简专注视图，只聚焦当前选中标签的待办与目标，避免杂项干扰（支持在「设置」或按 `Esc` 快捷退出）。
  - 点击专注栏「透明化」即可开启半透浮窗（默认 **78%**）；开启后再次点击百分比按钮（如 `78%`）可弹出实时滑块在 **`40% – 95%`** 之间拖动调光，或一键 **恢复不透明（100%）**；退出专注模式时自动恢复不透明并记住你的偏好透明度。
- **待办分支直接展开与进度徽章（v1.9.0 新增）**：
  - 带子步骤的任务在锁定与解锁态下均直接显示 `已完成/总数` 进度徽章（如 `1/2 ▾`，全部勾选自动转为青绿色完成态 `2/2`），点击徽章即可随时展开/收起分支勾选，兼容历史旧数据。
- **Win10 原生圆角 + `unslop` 视觉精修（v1.9.0 新增）**：
  - 开源 C# 桌面宿主在 Windows 10 自动应用 `CreateRoundRectRgn` 平滑圆角（缩放窗体即时贴合重算）并支持 `opacity:<float>` 实时透明指令；前端卡片层阶、间距、等宽数字（`tabular-nums`）与极夜暗黑模式同步精修。
- **6 款渐变皮肤切换 · 含极夜暗黑模式（v1.8.0）**：
  - 设置页顶部内置 6 款渐变皮肤即时预览：**晴空蓝（默认） / 薄荷青 / 日落橘 / 星云紫 / 樱花粉 / 极夜暗黑（`midnight`）**。
  - 暗黑模式启用原生 `color-scheme: dark` 与高对比度文字/控件配色，完整覆盖主面板、横栏、弹窗与滚动条。
- **板块独立钉选至横栏（v1.8.0）**：
  - 在「待办清单」「每日目标」「天数追踪」三处提供独立小钉子按钮（锁定态也可直接点击切换）。
  - 收起为精简横栏后可直接交互：**钉选目标**时横栏展示可滚轮横向滑动的目标胶囊，不展开窗口即可直接点 `+` 打卡；**钉选待办**可直接勾选首条未完成任务并显示剩余数；**钉选追踪**实时展示 `Day N / 剩 N 天`。
- **四边四角自由缩放 + 高分屏 DPI V2（开源 C# 宿主）**：
  - 全新开源 WinForms + WebView2 桌面宿主（`src/`），支持鼠标拖拽窗口四边与四角平滑缩放（`340×460` ~ `620×920`），横栏模式锁定高度仅允许左右拉宽并与展开宽度同步持久化至 `window.ini`。
  - 原生启用 **Per-Monitor V2 高分屏 DPI 感知**，在 125% / 150% / 200% 缩放屏幕下文字与图标锐利清晰。
- **双布局切换 + 可拖拽高度分割条**：
  - **上下分栏（默认）**：上半区待办清单 + 下半区目标与追踪，中间配备 **可拖拽高度分割条**（自动记住比例，双击重置默认）；极简去套娃布局，统一 `+ 新建 ▾` 与行内 `···` 渐进式菜单。
  - **双页切换**：设置页「界面布局」一键切为顶部两段式胶囊 Tab（「待办清单 (N)」与「目标与追踪 (N)」），互不干扰。
- **全界面中英双语（`state.lang`）、纯本地存储与日常追踪**：
  - 系统语言自动识别 + 一键双语切换；桌面默认置顶防误触；每日目标支持 6 色标识与 4 种周期自动归档快照；天数追踪支持正/倒计时与单条归档；支持每月自动归档、图片附件（`Ctrl+V` 粘贴与拖拽排序）、四档字号、`Ctrl+Alt+L` 全局热键与 GitHub 双通道免限流更新检测。

---

### 快速开始（Releases 下载运行）

1. 在下方版本表格中下载对应绿色压缩包（推荐最新版 `BlueTodo-Monitor-v1.9.1.zip`）；
2. 解压到任意固定目录；
3. 双击运行 `BlueTodo.exe`（需 Windows 10/11 及系统自带 Microsoft Edge WebView2 Runtime）；
4. 首次打开会弹出 **3 步新手教程**（右上角可直接切换中文 / English）；平时保持锁定即可勾选、打卡与拖动窗口边缘自由缩放，点击右上角 **解锁编辑** 或按 `Ctrl+Alt+L` 即可自由编辑，在 **设置** 中可随时切换 6 款皮肤与「上下分栏 / 双页切换」。

#### 版本选择与历史下载

| 版本 | 定位说明 | 核心功能摘要 | Release 详情 | 绿色包直接下载 |
|---|---|---|---|---|
| **v1.9.1** | **最新推荐** | **启动失败不再静默消失（统一落盘 + `%TEMP%` 兜底）** + **数据目录不可达自动降级** + **自启动开关修复并读回校验** + **`backup/` 补齐为可独立运行的回滚点** | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.9.1) | [BlueTodo-Monitor-v1.9.1.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.9.1/BlueTodo-Monitor-v1.9.1.zip) |
| **v1.9.0** | 专注模式与圆角版 | **专注模式 + 40%–95% 自定义透明度** + **待办分支进度直览与展开** + **Win10 原生圆角 & `unslop` 视觉精修** | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.9.0) | [BlueTodo-Monitor-v1.9.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.9.0/BlueTodo-Monitor-v1.9.0.zip) |
| **v1.8.0** | 皮肤与自由缩放版 | **6 款渐变皮肤（含极夜暗黑）** + **板块独立钉选至横栏（收纳直接打卡）** + **上下分栏拖拽分割条** + **开源 C# 宿主四边四角自由缩放 & DPI V2** | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.8.0) | [BlueTodo-Monitor-v1.8.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.8.0/BlueTodo-Monitor-v1.8.0.zip) |
| **v1.7.0** | 经典分栏版 | **双布局重构**（上下分栏默认 + 双页切换可选）+ 监控区 **去套娃极简重构**、统一 `+ 新建 ▾` / `···` 菜单与四档字号对齐（中英双语） | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.7.0) | [BlueTodo-Monitor-v1.7.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.7.0/BlueTodo-Monitor-v1.7.0.zip) |
| **v1.6.0** | 经典双语版 | 全界面 **中英双语版本**（系统语言自动检测 + 设置/引导页一键切换 + 双语预设模板与更新摘要） | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
| **v1.5.1** | 单语更新版 | 在 v1.5.0 基础上新增双通道免限流更新检测 + 软件内一键下载新版压缩包（仅简体中文） | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | 完整离线版 | 通用自定义「每日目标」+「天数追踪」（正/倒计时与归档）+ 待办手动/每月自动归档 + 3 步引导 | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | 初版精简版 | 专注推特每日输出计数 + 项目开发天数追踪，适合只需要极简界面的用户 | [查看说明](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [查看全部历史版本](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases) · 📝 [完整更新日志 (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **升级 / 回退提示**：从旧版本升级至 `v1.9.1` 解压覆盖程序目录即可（自动保留并无损迁移本地 `todos.json`）；跨版本回退前请先备份本地 `todos.json`。

---

<a id="english"></a>

## English

### License

This project is open-sourced under the **MIT License**.

- Author & maintainer: **马欣**
- Repository: [github.com/CodeCoreLab/BlueTodo-Monitor](https://github.com/CodeCoreLab/BlueTodo-Monitor)
- License: [MIT License](LICENSE)

---

### Key Features (v1.9.1)

- **Startup Failures No Longer Vanish Silently (New in v1.9.1)**:
  - Missing DLLs, type-load failures, and unreachable data directories used to kill the process with zero logging. They now land in `data\error.log` (`startup crashed:` / `ui thread exception:`); when the data directory itself is unusable the line goes to `%TEMP%\BlueTodo\crash.log`, so even "dies on launch" leaves evidence.
- **Automatic Fallback for Unreachable Data Directories (New in v1.9.1)**:
  - Pointing `BLUETODO_DATA_DIR` at a missing drive, an over-long path, or a path with illegal characters no longer crashes the app (previously `0xE0434352`) — it falls back to the default data directory and starts normally.
- **Autostart Switches Fixed + Runnable Backup (New in v1.9.1)**:
  - `BlueTodo.exe --enable-autostart` / `--disable-autostart` were silently dropped and had no effect; they are now parsed with a **read-back** verification of the actual registry state, exiting `0` on success and `1` on failure. `backup/` now carries the WebView2 DLLs and `web/` assets, making it a rollback point that really starts.
- **Focus Mode & Custom Live Opacity Slider (New in v1.9.0)**:
  - Click **Focus** next to the tag filters to lock onto a single workflow without distractions (`Esc` or top button exits cleanly).
  - Toggle window translucency directly from the focus bar (defaults to **78%**), then tap the percentage pill (e.g., `78%`) for a smooth inline **`40% – 95%`** opacity slider or one-click **Opaque (100%)** restore. Exiting Focus Mode automatically restores 100% opacity while remembering your slider preference.
- **Direct Subtask Branch Expansion & Progress Badges (New in v1.9.0)**:
  - Tasks with subtasks show a live `done/total` branch pill (`1/2 ▾`, turning teal at 100%) in both locked and unlocked modes—click directly to expand or collapse subtasks and check steps off, with full backward compatibility for legacy string subtasks.
- **Windows 10 Native Rounded Corners & `unslop` UI Polish (New in v1.9.0)**:
  - Rebuilt C# host applies automatic `CreateRoundRectRgn` 16px rounded corners on Windows 10 (updated seamlessly on resize) and accepts live `opacity:<float>` commands, paired with refined card hierarchy, spacing, `tabular-nums` counters, and Midnight dark contrast polish.
- **6 Gradient Themes + Midnight Dark Mode (v1.8.0)**:
  - Live-preview 6 curated themes at the top of Settings: **Sky Blue (Default), Mint, Sunset, Lavender, Sakura, and Midnight Dark** (`color-scheme: dark` with high-contrast surfaces across the panel, compact bar, modals, and scrollbars).
- **Pin Any Section to the Compact Bar (v1.8.0)**:
  - Independent pin buttons on **Tasks**, **Daily Goals**, and **Day Trackers** (interactive even while locked).
  - Collapse into a slim bar without losing utility: tap `+` directly on scrollable goal capsules, check off the next undone task right in the bar, or glance at live `Day N` / countdown pills.
- **Open-Source C# Host & 8-Direction Free Resize**:
  - Rewritten WinForms + WebView2 host (`src/`) with smooth borderless 8-direction window resizing (`340×460` – `620×920`), horizontal-only resize in compact mode synced & persisted in `window.ini`, and **Per-Monitor V2 HiDPI awareness** for crisp rendering at 125%–200% scaling.
- **Dual-Layout Modes + Draggable Split Divider**:
  - **Split View (Default)** with a smooth draggable height divider (persisted automatically, double-click to reset) and flat edge-to-edge monitor lists (`+ New ▾` & per-row `···` popovers), plus optional **Tabbed View** in **Settings → Layout**.
- **Complete Bilingual UI (EN / ZH), Goals, Trackers & Pure Local Privacy**:
  - OS language auto-detection, customizable goal reset cycles (**Daily / Weekly / Monthly / No Reset**), `Day N` / Countdown trackers with Pause/Resume & Archive foldout, manual & monthly **Auto-Archive**, dual-channel GitHub updater, subtasks, pasted images (`Ctrl+V`), 4 font scales, system tray, and `Ctrl+Alt+L` global hotkey. All data stays local in `todos.json` and `images/`.

---

### Quick Start & Downloads

1. Download the latest portable archive from the table below (`BlueTodo-Monitor-v1.9.1.zip` recommended).
2. Extract it into any permanent folder.
3. Run `BlueTodo.exe` (Windows 10/11 + Microsoft Edge WebView2 Runtime).
4. On first launch, use the **3-step Quick Tutorial** (`中文 / EN` toggle in the top-right corner). Keep **Locked** to check tasks, tap counters, and freely resize any window edge/corner; click **Unlock** / press `Ctrl+Alt+L` to edit, and switch themes, Focus Mode, or Split/Tabbed layouts anytime in **Settings**.

| Release | Notes | Highlights | Release Page | Direct Download |
|---|---|---|---|---|
| **v1.9.1** | **Recommended** | **Startup failures now logged instead of dying silently (with `%TEMP%` fallback)**, **automatic fallback for unreachable data directories**, **autostart switches fixed with read-back verification**, **`backup/` completed into a self-contained rollback point** | [Release v1.9.1](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.9.1) | [BlueTodo-Monitor-v1.9.1.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.9.1/BlueTodo-Monitor-v1.9.1.zip) |
| **v1.9.0** | Focus Mode Edition | **Focus Mode + 40%–95% Live Opacity Slider**, **Direct Subtask Branch Expansion**, **Win10 Native Rounded Corners & `unslop` UI Polish** | [Release v1.9.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.9.0) | [BlueTodo-Monitor-v1.9.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.9.0/BlueTodo-Monitor-v1.9.0.zip) |
| **v1.8.0** | Themes & Resize | **6 Gradient Themes (incl. Midnight Dark)**, **Compact Bar Section Pinning**, **Draggable Split Divider** & **Open-Source C# Host (8-Dir Free Resize + HiDPI V2)** | [Release v1.8.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.8.0) | [BlueTodo-Monitor-v1.8.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.8.0/BlueTodo-Monitor-v1.8.0.zip) |
| **v1.7.0** | Dual-Layout Edition | **Dual-Layout Refactor** (Split default + Tabbed view), **Flat Monitor Slimming**, unified **+ New ▾** / **···** menus & aligned 4-tier typography | [Release v1.7.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.7.0) | [BlueTodo-Monitor-v1.7.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.7.0/BlueTodo-Monitor-v1.7.0.zip) |
| **v1.6.0** | Bilingual Edition | Full **Bilingual UI (EN / ZH)** with OS auto-detection, live Settings/Onboarding language switch, bilingual presets & release notes | [Release v1.6.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
| **v1.5.1** | Updater Edition | Added dual-channel GitHub update checker & in-app `.zip` downloader (Simplified Chinese UI) | [Release v1.5.1](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | Offline Full | Generic Daily Goals + Day Trackers (Up/Down/Archive) + Manual & Monthly Auto-Archive + 3-Step Guide | [Release v1.5.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | Minimal Edition | Initial version focused on Twitter daily counters & project day trackers | [Release v1.4.0](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [All Releases](https://github.com/CodeCoreLab/BlueTodo-Monitor/releases) · 📝 [Full Changelog (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **Upgrade Tip**: Extract the new archive over your existing folder—your local `todos.json` and `images/` will be preserved and migrated losslessly. Always back up `todos.json` before downgrading.

---

## 本地二次开发与编译 / Local Development

前端源码位于 [`app/web/`](app/web/)（**纯原生 HTML + CSS + ES5 JavaScript**，零构建工具依赖）；Windows 桌面宿主 C# 源码位于 [`src/`](src/)（直接使用系统自带 `.NET Framework 4.x` `csc.exe` 一键编译）：  
The UI layer lives in [`app/web/`](app/web/) (**vanilla HTML + CSS + ES5 JavaScript**, zero build steps), and the WinForms + WebView2 desktop host source lives in [`src/`](src/) (compiled directly via built-in `.NET Framework 4.x` `csc.exe`):

```text
BlueTodo/
├── src/                                  # Open-source C# WinForms + WebView2 host
│   ├── Program.cs                        # Entry point, single-instance wakeup & Per-Monitor V2 DPI
│   ├── WidgetForm.cs                     # Borderless 8-dir resize, Win10 rounded corners, opacity, hotkey & tray
│   ├── StorageHelper.cs                  # todos.json atomic save, window.ini & image management
│   ├── NativeMethods.cs                  # Win32 P/Invoke (WM_NCHITTEST, WM_GETMINMAXINFO, CreateRoundRectRgn, DPI)
│   ├── app.manifest                      # Per-Monitor V2 DPI awareness manifest
│   └── build.ps1                         # One-click csc.exe build script -> app/BlueTodo.exe
├── app/
│   ├── BlueTodo.exe                      # Compiled Windows WinForms + WebView2 desktop host
│   ├── Microsoft.Web.WebView2.*.dll      # WebView2 runtime dependencies
│   ├── WebView2Loader.dll
│   ├── web/                              # Frontend source (edit & restart to apply)
│   │   ├── index.html                    # Layout, i18n markers, resize handles & monitor mounts
│   │   ├── styles.css                    # 6 gradient themes (incl. midnight), Focus UI, .bt-mon-* & compact pin
│   │   └── app.js                        # Bilingual dictionary, subtasks, Focus opacity, state migration & updater
│   └── 使用说明.txt
├── docs/
│   ├── banner.png                        # Bilingual promotional banner
│   ├── demo.gif                          # 14.5s interactive feature demo (Subtasks, 6 Themes, Focus Opacity, Compact)
│   ├── preview-main.png                  # Simplified Chinese 2x UI preview (Sky)
│   ├── preview-main-en.png               # English 2x UI preview (Midnight Dark)
│   └── preview-compact.png               # Compact bar 2x preview (Pinned Goals)
├── CHANGELOG.md
├── LICENSE
└── README.md
```

### 调试与编译 / Debugging & Building
1. **Desktop Frontend**：编辑 `app/web/` 下的文件后重启 `app/BlueTodo.exe` 即可生效 / Edit files under `app/web/` and relaunch `app/BlueTodo.exe`.
2. **Rebuild Host (`BlueTodo.exe`)**：运行 `powershell -ExecutionPolicy Bypass -File src/build.ps1` 即可重新编译 `app/BlueTodo.exe` / Run `powershell -ExecutionPolicy Bypass -File src/build.ps1` to rebuild `app/BlueTodo.exe`.
3. **Browser Preview**：静态服务器打开 `app/web/index.html`（无宿主时自动使用 `localStorage['bluetodo.state.v1']`，支持 `?demo=1&lang=en` / `?demo=1&lang=zh`）/ Serve `app/web/index.html` via any HTTP server (`?demo=1&lang=en` or `?demo=1&lang=zh`).
