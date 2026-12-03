# 更新日志 / Changelog

本项目由马欣开发与维护。以下按版本号从新到旧记录各发布版本的变更明细。  
Developed and maintained by **马欣**. Release notes are listed below from newest to oldest.  

---

## [v1.9.1] - 2026-12-03

### 中文
- **新增：CDP 调试端口（开发用，环境变量门控）**。设置 `BLUETODO_DEVTOOLS_PORT=9222` 后通过 `CoreWebView2EnvironmentOptions.AdditionalBrowserArguments` 开启 WebView2 调试端口，可接入 Chrome DevTools 远程调试；只接受 `1024–65535`，非法值或不设置则完全不开启，生产默认关闭。实测确认 `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` 环境变量与注册表策略在本项目所用的 WebView2 SDK `1.0.2903.40` / Loader 上均不生效，唯一有效路径是 API 传参。
- **新增：`BLUETODO_NO_DIALOG=1` 抑制错误弹窗**。自动化测试会刻意制造启动失败，此时模态框无人点击既阻塞进程、又会弹到用户桌面。该开关只抑制弹窗，日志照常写入，诊断信息零损失；启动失败、WebView2 初始化失败两处弹窗均走统一出口。
- **修复：启动失败与未捕获异常不再静默消失**。`Main` 原先只有 `finally` 没有 `catch`，`WidgetForm` 构造期间的类型加载失败（缺 `Microsoft.Web.WebView2.WinForms.dll`，报 `FileNotFoundException: 未能加载文件或程序集… HRESULT:0x80070003`）会让进程静默退出、零日志——用户截图报错却查不到任何痕迹正是此因。现新增启动兜底捕获、`Application.ThreadException` 收口，并统一写 `startup crashed:` / `ui thread exception:` 行到 `data\error.log`；数据目录本身不可用时退到 `%TEMP%\BlueTodo\crash.log`，保证「启动即死」类故障也留证。
- **改进：WebView2 初始化失败写入诊断日志**。该路径原仅弹 `MessageBox` 后退出，弹窗关闭证据即消失。现在先落盘再弹窗，记录异常类型、消息、`hresult=0xXXXXXXXX` 与最多三层内层异常（压成单行，便于 grep），弹窗文案同步提示日志位置。
- **修复：数据目录不可达时启动崩溃**。`ResolveDataDir()` 在 `WidgetForm` 构造函数中调用 `EnsureDirectory()`，后者直接 `Directory.CreateDirectory` 且无异常保护。当 `BLUETODO_DATA_DIR` 指向不存在的盘符、超长路径或含非法字符时，抛 `UnauthorizedAccessException` 使构造函数失败，程序以 `0xE0434352` 崩溃退出。现 `EnsureDirectory()` 返回创建结果，`ResolveDataDir()` 据此降级到默认目录，四类非法路径均可正常启动。
- **构建：备份补齐完整运行环境**。`build.ps1` 原先只备份 exe，`backup/` 缺少 WebView2 托管 DLL 与 `web/` 资源，导致备份无法独立运行（启动即 `FileNotFoundException` 或空白窗口），形同虚设。现备份为完整可运行快照（exe + 3 DLL + `web/`，约 1.2 MB），补齐步骤幂等，历史备份可原地自愈。
- **修复：命令行自启动开关失效**。`BlueTodo.exe --enable-autostart` / `--disable-autostart` 此前完全不生效（`Main` 无参数签名，参数被丢弃）。现改为 `Main(string[] args)` 解析开关，由 `StorageHelper.SetAutoStart` 写入 `HKCU\...\Run`，并**读回校验**实际状态；成功退出码 `0`，失败 `1`，便于脚本判断。开关类命令先于单实例互斥体处理，执行完立即退出，不会再被已运行实例吞掉。
- **修复：托盘自启动开关失败时静默**。原实现仅判断"写入未抛异常"即更新勾选状态，实际未生效时用户无感知。现在写入后读回比对，不一致则恢复真实勾选状态并弹出托盘提示。
- **新增：自启动启动记录**。自启动项写入时追加 `--autostart` 开关，程序据此在 `data\error.log` 记录一条 `startup:` 行，便于确认自启动是否真的生效；日志超过 256 KB 自动轮转为 `error.log.old`。
- **加固：更新包 URL 校验**。`isSafeReleaseZipUrl` 补充拦截 `..` / `.` 路径段与 `//` 协议相对跳转，此前 `https://github.com/.../releases/download/../x.zip` 会被判为合法。
- **文档：使用说明去除未兑现声明**。「支持启动文件夹快捷方式兜底」在代码中并无实现，已删除该行；`data\error.log` 的启动记录现为真实功能。

### English
- **Added: CDP debug port (development only, env-gated)**. Setting `BLUETODO_DEVTOOLS_PORT=9222` passes `--remote-debugging-port` through `CoreWebView2EnvironmentOptions.AdditionalBrowserArguments`, enabling remote debugging from Chrome DevTools. Only `1024–65535` is accepted; an invalid value or none at all leaves the port entirely closed, so production defaults to off. Verified that neither the `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` environment variable nor the registry policy works on the WebView2 SDK `1.0.2903.40` / Loader this project uses — the API option is the only effective path.
- **Added: `BLUETODO_NO_DIALOG=1` suppresses error dialogs**. Automated tests deliberately provoke startup failures, and a modal box nobody clicks both stalls the process and pops up on the user's desktop. The switch suppresses only the dialog; logging continues unchanged, so no diagnostic information is lost. Both the startup-failure and WebView2-init-failure dialogs now route through one gate.
- **Fixed: Startup failures and unhandled exceptions no longer vanish silently**. `Main` had only a `finally` block and no `catch`, so a type-load failure while constructing `WidgetForm` (missing `Microsoft.Web.WebView2.WinForms.dll`, surfacing as `FileNotFoundException: could not load file or assembly… HRESULT:0x80070003`) made the process exit silently with zero logging — exactly why a user screenshot of the error left no trace to investigate. Added a startup-level catch, an `Application.ThreadException` handler, and unified `startup crashed:` / `ui thread exception:` lines in `data\error.log`; when the data directory itself is unusable the line goes to `%TEMP%\BlueTodo\crash.log` instead, so even "dies on launch" leaves evidence.
- **Improved: WebView2 initialization failures are now logged**. That path used to show a `MessageBox` and exit — closing the dialog destroyed the evidence. It now writes to the log *before* the dialog, recording exception type, message, `hresult=0xXXXXXXXX`, and up to three nested inner exceptions flattened to a single line (grep-friendly); the dialog text points at the log location.
- **Fixed: Launch crash when the data directory is unreachable**. `ResolveDataDir()` runs inside the `WidgetForm` constructor and called `EnsureDirectory()`, which invoked `Directory.CreateDirectory` with no exception guard. Pointing `BLUETODO_DATA_DIR` at a missing drive, an over-long path, or a path with illegal characters threw `UnauthorizedAccessException`, killing the constructor and exiting with `0xE0434352`. `EnsureDirectory()` now reports success and `ResolveDataDir()` falls back to the default directory; all four bad-path classes start normally.
- **Build: Backup now contains the full runnable environment**. `build.ps1` used to back up only the exe, so `backup/` had neither the WebView2 managed DLLs nor the `web/` assets and could not start on its own (`FileNotFoundException`, or a blank window) — a rollback point that never worked. The backup is now a complete runnable snapshot (exe + 3 DLLs + `web/`, ~1.2 MB), and the top-up step is idempotent so older backups heal in place.
- **Fixed: Command-line autostart switches had no effect**. `--enable-autostart` / `--disable-autostart` were silently dropped because `Main` had no parameter signature. Now `Main(string[] args)` parses them, writes `HKCU\...\Run` via `StorageHelper.SetAutoStart`, and **reads back** to verify. Exit code `0` on success, `1` on failure. Switch handling runs before the single-instance mutex so it always takes effect.
- **Fixed: Silent failure on the tray autostart toggle**. Previously the checkbox updated on "no exception", even when nothing was actually written. Now the state is read back and, on mismatch, restored to the real value with a tray notification.
- **Added: Autostart launch marker**. The Run entry now carries `--autostart`, so the app writes a `startup:` line to `data\error.log`, making it verifiable whether autostart actually fired. The log rotates to `error.log.old` past 256 KB.
- **Hardened: Update ZIP URL validation**. `isSafeReleaseZipUrl` now rejects `..` / `.` path segments and `//` protocol-relative jumps; previously `.../releases/download/../x.zip` passed.
- **Docs: Removed an unimplemented claim**. The "startup-folder shortcut fallback" mentioned in the usage notes has no code behind it and was deleted.

---

## [v1.9.0] - 2026-12-03

### 中文
- **专注模式与自定义窗口透明度（Focus Mode）**：支持按当前筛选标签一键进入极简专注模式，顶部可切换透明浮窗（默认 78%）并点击百分比弹出滑块实时调节 `40%–95%` 透明度或一键恢复 `100%` 不透明（按 `Esc` / 退出自动恢复）；配合 C# 宿主 `opacity:<float>` 指令实时生效。
- **待办分支直接展开与进度徽章**：有子步骤的任务在锁定/解锁态均直接展示 `已完成/总数` 进度徽章（如 `1/2 ▾`），全部完成后徽章转为青绿色完成态；点击徽章即可直接展开或收起子步骤列表，完整兼容历史文本与对象子步骤结构。
- **Win10 圆角边框与 `unslop` 视觉精修**：C# 桌面宿主在 Windows 10 自动应用 `CreateRoundRectRgn` 平滑 16px 圆角（响应缩放即时重算），前端全面精修卡片层阶、间距、等宽数字（`tabular-nums`）与极夜暗黑模式对比度细节。

### English
- **Focus Mode & Custom Window Opacity Slider**: Launch Focus Mode from the active tag filter bar to keep one workflow centered, toggle window translucency (default `78%`), and drag the inline `40%–95%` live slider (`#focusOpacityRange`) or click `100%` to restore instantly (`Esc`/exit auto-restores), powered by native C# `opacity:<float>` support.
- **Direct Subtask Branch Expansion & Progress Badges**: Tasks with subtasks display an interactive `done/total` branch pill (`1/2 ▾`, turning teal at 100%) in both locked and unlocked views—click to expand and check off branches directly while preserving backward compatibility with legacy string subtasks.
- **Windows 10 Native Rounded Corners & `unslop` UI Polish**: Rebuilt `BlueTodo.exe` with automatic `CreateRoundRectRgn` 16px rounded corners on Windows 10 (updated dynamically on resize) alongside refined typography spacing, `tabular-nums` alignment, and Midnight dark mode contrast polish.

---

## [v1.8.0] - 2026-12-02

### 中文
- **6 款渐变皮肤切换（含极夜暗黑模式）**：设置页顶部新增 6 款主题皮肤即时预览切换 —— **晴空蓝（默认） / 薄荷青 / 日落橘 / 星云紫 / 樱花粉 / 极夜暗黑**；`midnight` 暗黑主题启用原生 `color-scheme: dark` 与高对比度表面配色，全面适配主面板、横栏、弹窗与滚动条。
- **板块独立钉选至横栏（收纳也可直接操作）**：在「待办清单」「每日目标」「天数追踪」三个区块新增独立小钉子按钮（锁定态也可直接点击）。钉选后收起为横栏时可直接查看并交互：目标胶囊支持不展开窗口直接点 `+` 打卡（滚轮横向滚动），待办条支持直接勾选与显示剩余数，追踪胶囊实时显示 `Day N / 剩 N 天`。
- **上下分栏可拖拽高度分割条**：默认「上下分栏」布局中间新增可拖拽分割条，支持自由调节待办区与监控区高度比例并自动持久化，双击一键重置默认比例；继续保留「双页切换」双板块模式。
- **开源 C# 轻量宿主重写 + 四边四角自由缩放**：在 `src/` 目录开源全新 WinForms + WebView2 桌面宿主（`app/BlueTodo.exe`，零外部依赖编译），支持四边/四角无边框平滑缩放（尺寸限制 `340×460` ~ `620×920`，横栏模式锁定高度仅允许左右拉宽并与展开宽度同步持久化至 `window.ini`），并启用 **Per-Monitor V2 高分屏 DPI 感知**（125%/150%/200% 缩放锐利清晰），100% 兼容原有协议与数据。

### English
- **6 Gradient Themes (Including Midnight Dark Mode)**: Added 6 live-preview theme swatches at the top of Settings — **Sky Blue (Default), Mint, Sunset, Lavender, Sakura, and Midnight Dark** (`color-scheme: dark` with high-contrast surfaces across the main panel, compact bar, modals, and scrollbars).
- **Pin Sections to Compact Bar**: Added independent section pin buttons on **Tasks**, **Daily Goals**, and **Day Trackers** (clickable even while locked). When collapsed into the compact bar, pinned goals render as scrollable capsules with direct `+` check-in buttons, pinned tasks allow direct check-off with remaining count, and pinned trackers display live `Day N` / countdown badges.
- **Draggable Split Divider**: Added a smooth vertical drag divider between Tasks and Goals & Trackers in the default Split View (persisted automatically, double-click resets to default), while keeping the 2-Tab focus mode available in Settings.
- **Open-Source C# Host & 8-Direction Free Resize**: Rewrote the Windows WinForms + WebView2 host from scratch under `src/` (`app/BlueTodo.exe`), enabling native 8-direction borderless window resizing (`340×460` to `620×920`, horizontal-only resize in compact bar mode synced and persisted in `window.ini`), **Per-Monitor V2 HiDPI awareness** for crisp text at 125%–200% scaling, and 100% WebMessage & data compatibility.

---

## [v1.7.0] - 2026-12-02

### 中文
- **双布局自由切换**：设置页新增「界面布局」选项，支持 **上下分栏（默认）**（待办紧贴输入框、目标与追踪沉底并设 `40vh` 独立滚动）与 **双页切换**（顶部两段式胶囊页签专注切换，自动展开监控内容并实时显示待办未完成数与追踪条目总数）。
- **监控区去套娃减法重构**：移除外框、分组框及条目卡片的多层边框与阴影，改为极简平铺与极细分割线；合并原分散按钮为解锁态唯一 **「+ 新建 ▾」** 入口，并将低频操作收进每行右侧 **「···」** 渐进式弹出菜单（锁定态每日目标悬停显露「−」）。
- **上下字号统一与全场景双语适配**：将每日目标与天数追踪条目文字阶梯完全对齐上方待办列表（含四档字号与 2 倍视障放大模式），同步修复跨布局新手第 3 步选模板跳转与横栏模式容器隐藏，补齐全部中英双语词条且不破坏老版本数据迁移。

### English
- **Dual-Layout Modes**: Added a **Layout** selector in Settings with **Split View (Default)** (task list sits directly under the quick-add input while tracking docks below at up to `40vh` with independent scroll) and **Tabbed View** (segmented top pills switching cleanly between *Tasks* and *Goals & Trackers* with live counts).
- **Flat Monitor Decluttering & Progressive Disclosure**: Stripped multi-layer nested borders and shadows into clean hairline sections; unified creation into a single unlocked **+ New ▾** popover menu and tucked low-frequency row actions into **···** popovers (with hover-reveal `−` for locked daily goals).
- **Unified Typography Tiers & Bilingual Parity**: Aligned goal and tracker typography scales across all 4 font sizes (including 2x Accessibility XL) to match the task list above without overflowing 380px width, updated onboarding step 3 across layouts, and completed all EN/ZH localization keys.

---

## [v1.6.0] - 2026-12-01

### 中文
- **全界面中英双语 + 实时切换**：涵盖主面板、监控区、预设模板、月/周回顾总结导出、设置面板、3 步新手教程与全部提示气泡，切换语言即时生效。
- **自动系统语言识别与老用户无损兼容**：首次安装按系统语言自动选择中文或英文；从 `v1.4.x` / `v1.5.x` 升级的现有数据默认保持中文，并在切换语言时自动同步未自定义的默认标签与标题。
- **引导页一键快切 + 双语更新摘要**：3 步新手教程右上角新增 `中文 / EN` 快捷切换按钮；「版本与更新」按当前界面语言自动提取对应语种的更新日志要点。

### English
- **Full Bilingual UI (EN / ZH) & Live Switching**: Complete translations across the task panel, daily goals, day trackers, preset templates, Calendar/Weekly/Monthly History exports, Settings, 3-step tutorial, and all toasts.
- **Smart Auto-Detection & Legacy Upgrade Safety**: Fresh installs match your OS language (`navigator.language`), while upgrades from v1.4.x / v1.5.x preserve Chinese by default; unmodified default tags & titles sync automatically without touching custom entries.
- **Quick Onboarding Toggle & Localized Release Notes**: Added a `中文 / EN` toggle directly in the onboarding header, plus language-aware GitHub changelog summary extraction in Settings.

---

## [v1.5.1] - 2026-12-01

### 新增与优化
- **内置更新检测与一键下载**：设置页新增「版本与更新」卡片，支持手动点击「检查更新」与可选的「启动时自动检测新版本」开关（关闭后完全不联网）。
- **双静态通道免 403 限流**：采用 `raw.githubusercontent.com` + `cdn.jsdelivr.net` 双通道自动故障切换读取最新版本号与更新摘要，不受 GitHub API 匿名 IP 60 次/小时速率限制影响。
- **软件内直拉更新包 + 复制直链兜底**：发现新版本时右下角设置图标亮起提示蓝点，点击「直接下载新版 (.zip)」即可在软件内唤起原生下载器保存新版压缩包（严格校验官方仓库下载前缀），同时提供「复制下载链接」兜底。

---

## [v1.5.0] - 2026-12-01

### 新增与优化
- **通用「每日目标」监控（`state.goalMonitor`）**：
  - 移除推特硬编码，支持解锁态修改区块标题，默认新用户为空列表。
  - 每项支持配置分类名称、6 色标识（`blue` / `teal` / `violet` / `amber` / `rose` / `slate`）、显示单位、每次增减步长（正整数）以及 4 种独立重置周期：`daily`（每日）/ `weekly`（每周，周一为界）/ `monthly`（每月）/ `none`（累计不重置）。
  - 编辑表单采用分级展示，默认仅填名称与目标值，点击「更多」展开高级属性。
  - 按每项各自周期独立判断是否跨期，自动归档快照至 `history`（`monthly` 按月末顺序参与排序，保留最新 90 条周期记录）并清零当前计数。
  - 顶部总栏新增「模板」按钮，支持一键套用 **自媒体日更 / 独立开发 / 学习与健康** 预设方案（同时填充每日目标与天数追踪，带 4.5 秒 Toast「撤销」）。
- **「天数追踪」（`state.trackerMonitor`，正计时 + 倒计时）**：
  - 支持自定义区块标题、分类与 6 色标识。
  - 新增倒计时模式（`down`），自动显示 `剩 N 天 / 就是今天 / 已过 N 天`；正计时模式（`up`）沿用 `Day N` 与「暂停 / 恢复」重锚逻辑。
  - 支持单条归档（正计时冻结当前 `archivedDays`）并折叠收进底部「已归档 (N)」区，解锁态可随时恢复或删除（均带 4.5 秒「撤销」）。
- **待办手动归档增强 + 每月定时自动归档（`state.autoArchive`）**：
  - 待办操作栏新增单条「归档」按钮，底部「归档已完成」与设置页「立即归档已完成」同步支持 4.5 秒 Toast「撤销」。
  - 设置页新增「自动归档」卡片：支持开关、每月 1–31 日（大小月按当月最后一天截断）与 `HH:mm` 设定、实时计算「下次自动归档」预览。
  - 支持启动、宿主消息、获焦、页面可见及 60 秒轮询时过期补触发（锁定态照常执行）；条数 > 0 时弹出 4.5 秒「撤销」（仅还原任务，不回退 `lastCycle`）；老用户升级、开开关或修改日/时间时自动按防误触发规则重算基线。
- **首次使用 3 步新手教程 & 小白化体验简化**：
  - 新增 `onboardingDone` 状态字段，首次打开自动弹出 3 步新手教程（支持跳过、`Esc` 跳过、第 3 步一键「解锁并选模板」，设置页顶部可随时「重新查看」）。
  - 监控区双空态直给「解锁并开始配置 / 一键套用预设模板」快捷按钮；待办行内编辑器顶部增加轻提示标题；归档 Toast 明确指引顶部日历「回顾」入口；底部锁定提示条文案简化。

### 兼容性与数据迁移
- `normalize()` 自动检测旧版 `state.twitterMonitor` 与 `state.projectMonitor` 并无损迁移至 `goalMonitor` 与 `trackerMonitor`。

---

## [v1.4.0] - 2026-12-01

### 新增功能
- **推特每日输出监控（`state.twitterMonitor`）**：
  - 默认内置「发帖数 (`0/3`)」与「评论数 (`0/5`)」，解锁态支持自定义增删改（带 4.5 秒「撤销」）。
  - 锁定态可直接点击 `+` / `−` 计数（计数为 0 时自动禁用 `−`），达标自动青绿高亮。
  - 基于本地日期（`YYYY-MM-DD`）实现跨天自动归档至 `history`（保留最新 90 天）并归零今日计数，具备 60 秒静默轮询与输入焦点保护。
- **多项目开发天数监控（`state.projectMonitor`）**：
  - 支持同时跟踪多个项目，基于 `Date.UTC` 整日差计算 `Day N`（未开始显示 `Day 0`，当天为 `Day 1`）。
  - 支持「进行中 / 已暂停」切换：暂停锁定当前天数，恢复时自动重锚 `startDate` 无缝续算。
- **独立隔离面板**：
  - 新增 `.bt-mon-*` 样式隔离监控面板，支持总面板与双子区折叠、`scrollTop` 保持、四档字号及横栏模式隐藏适配。

---

## 基线版本

- 轻量离线 Windows 桌面悬浮待办（WinForms + WebView2），纯本地 `todos.json` 与 `images/` 存储。
- 核心能力：桌面置顶、锁定防误触（`Ctrl+Alt+L` 全局热键）、标签筛选、子步骤拆解、图片附件（`Ctrl+V` 粘贴与拖拽排序）、按天/周/月「回顾」、横栏收起模式、四档字号（含视障放大模式）、系统托盘与开机自启。
