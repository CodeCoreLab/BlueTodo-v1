(function () {
  'use strict';

  var HOST = (window.chrome && window.chrome.webview) ? window.chrome.webview : null;
  var STORAGE_KEY = 'bluetodo.state.v1';
  var APP_VERSION = '1.9.1';
  var DEFAULT_FOCUS_OPACITY = 0.78;
  var COMPACT_PINS = ['', 'todo', 'goals', 'trackers'];
  var THEME_MODES = ['sky', 'mint', 'sunset', 'lavender', 'sakura', 'midnight'];
  var THEME_LIST = [
    { id: 'sky', key: 'themeSky' },
    { id: 'mint', key: 'themeMint' },
    { id: 'sunset', key: 'themeSunset' },
    { id: 'lavender', key: 'themeLavender' },
    { id: 'sakura', key: 'themeSakura' },
    { id: 'midnight', key: 'themeMidnight' }
  ];
  var DEFAULT_SPLIT_RATIO = 0.38;
  var CHANGELOG_URLS = [
    'https://raw.githubusercontent.com/CodeCoreLab/BlueTodo-Monitor/main/CHANGELOG.md',
    'https://cdn.jsdelivr.net/gh/CodeCoreLab/BlueTodo-Monitor@main/CHANGELOG.md'
  ];
  var GITHUB_DOWNLOAD_PREFIX = 'https://github.com/CodeCoreLab/BlueTodo-Monitor/releases/download/';
  var GITHUB_RELEASES_URL = 'https://github.com/CodeCoreLab/BlueTodo-Monitor/releases';
  var COLORS = ['blue', 'teal', 'violet', 'amber', 'rose', 'slate'];
  var WEEK_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var params = new URLSearchParams(window.location.search);
  var DEMO = params.has('demo');

  var DEFAULT_TAGS_I18N = {
    zh: [
      { id: 'work', name: '工作', color: 'blue' },
      { id: 'life', name: '生活', color: 'teal' },
      { id: 'study', name: '学习', color: 'violet' }
    ],
    en: [
      { id: 'work', name: 'Work', color: 'blue' },
      { id: 'life', name: 'Life', color: 'teal' },
      { id: 'study', name: 'Study', color: 'violet' }
    ]
  };

  var GOAL_CYCLES = ['daily', 'weekly', 'monthly', 'none'];

  var MONITOR_TEMPLATES = [
    {
      id: 'creator',
      zh: {
        name: '自媒体日更',
        desc: '内容输出、互动与账号成长周期',
        goals: [
          { label: '发帖输出', category: '社媒', color: 'blue', unit: '条', step: 1, target: 3, cycle: 'daily' },
          { label: '互动回复', category: '社媒', color: 'teal', unit: '条', step: 1, target: 5, cycle: 'daily' },
          { label: '深度长文', category: '内容', color: 'violet', unit: '篇', step: 1, target: 2, cycle: 'weekly' }
        ],
        trackers: [
          { name: '账号日更挑战', category: '自媒体', color: 'blue', mode: 'up', offsetDays: 0 },
          { name: '月度涨粉冲刺', category: '目标', color: 'amber', mode: 'down', offsetDays: 30 }
        ]
      },
      en: {
        name: 'Creator Daily',
        desc: 'Posts, replies & channel growth milestones',
        goals: [
          { label: 'Publish posts', category: 'Social', color: 'blue', unit: 'posts', step: 1, target: 3, cycle: 'daily' },
          { label: 'Engage & reply', category: 'Social', color: 'teal', unit: 'replies', step: 1, target: 5, cycle: 'daily' },
          { label: 'Long-form article', category: 'Content', color: 'violet', unit: 'pcs', step: 1, target: 2, cycle: 'weekly' }
        ],
        trackers: [
          { name: 'Daily posting streak', category: 'Creator', color: 'blue', mode: 'up', offsetDays: 0 },
          { name: 'Monthly growth sprint', category: 'Goal', color: 'amber', mode: 'down', offsetDays: 30 }
        ]
      }
    },
    {
      id: 'indie',
      zh: {
        name: '独立开发',
        desc: '编码投入、提交节奏与上线倒计时',
        goals: [
          { label: '核心开发', category: '编码', color: 'blue', unit: '小时', step: 1, target: 4, cycle: 'daily' },
          { label: '提交 / 修复', category: '交付', color: 'teal', unit: '次', step: 1, target: 3, cycle: 'daily' },
          { label: '开发日志宣发', category: '增长', color: 'amber', unit: '篇', step: 1, target: 3, cycle: 'weekly' }
        ],
        trackers: [
          { name: '当前版本开发', category: '产品', color: 'blue', mode: 'up', offsetDays: 0 },
          { name: '公开上线倒计时', category: '里程碑', color: 'rose', mode: 'down', offsetDays: 14 }
        ]
      },
      en: {
        name: 'Indie Dev',
        desc: 'Deep coding, shipping & launch countdown',
        goals: [
          { label: 'Deep coding', category: 'Build', color: 'blue', unit: 'hrs', step: 1, target: 4, cycle: 'daily' },
          { label: 'Commits / fixes', category: 'Ship', color: 'teal', unit: 'commits', step: 1, target: 3, cycle: 'daily' },
          { label: 'Build in public', category: 'Growth', color: 'amber', unit: 'posts', step: 1, target: 3, cycle: 'weekly' }
        ],
        trackers: [
          { name: 'Current release build', category: 'Product', color: 'blue', mode: 'up', offsetDays: 0 },
          { name: 'Public launch', category: 'Launch', color: 'rose', mode: 'down', offsetDays: 14 }
        ]
      }
    },
    {
      id: 'health',
      zh: {
        name: '学习与健康',
        desc: '阅读专注、饮水习惯与运动体能',
        goals: [
          { label: '专注阅读', category: '学习', color: 'violet', unit: '分钟', step: 15, target: 30, cycle: 'daily' },
          { label: '喝水打卡', category: '健康', color: 'teal', unit: '杯', step: 1, target: 8, cycle: 'daily' },
          { label: '有氧 / 力量训练', category: '运动', color: 'rose', unit: '次', step: 1, target: 3, cycle: 'weekly' }
        ],
        trackers: [
          { name: '早睡规律作息', category: '习惯', color: 'teal', mode: 'up', offsetDays: 0 },
          { name: '阶段体能检测', category: '运动', color: 'amber', mode: 'down', offsetDays: 30 }
        ]
      },
      en: {
        name: 'Study & Health',
        desc: 'Reading focus, hydration & weekly workouts',
        goals: [
          { label: 'Focused reading', category: 'Study', color: 'violet', unit: 'min', step: 15, target: 30, cycle: 'daily' },
          { label: 'Drink water', category: 'Health', color: 'teal', unit: 'cups', step: 1, target: 8, cycle: 'daily' },
          { label: 'Cardio / strength', category: 'Fitness', color: 'rose', unit: 'sessions', step: 1, target: 3, cycle: 'weekly' }
        ],
        trackers: [
          { name: 'Early sleep habit', category: 'Habit', color: 'teal', mode: 'up', offsetDays: 0 },
          { name: 'Fitness check-in', category: 'Fitness', color: 'amber', mode: 'down', offsetDays: 30 }
        ]
      }
    }
  ];

  var I18N = {
    zh: {
      appTitle: '待办清单',
      compactTip: '收起为横栏',
      historyTip: '按时间回顾：月历 / 月总结',
      minTip: '最小化到托盘',
      manageTags: '管理标签',
      newTaskPh: '添加待办，回车保存…',
      newTaskTip: '也可以直接 Ctrl+V 粘贴图片',
      monAria: '日常监控与周期追踪',
      progressLabel: '完成进度',
      clearDone: '归档已完成',
      clearDoneTip: '从待办列表移入回顾，可在回顾中恢复',
      settingsTitle: '设置',
      settingsSub: '外观、语言与回顾选项',
      closeSettings: '关闭设置',
      backTodo: '返回待办',
      historyTitle: '回顾',
      closeHistory: '关闭回顾',
      prevPeriod: '上一周期',
      nextPeriod: '下一周期',
      cbTodo: '未完成',
      cbDone: '已完成',
      expandTodo: '展开待办',
      expand: '展开',
      closeImage: '关闭图片',
      confirmDelImgTitle: '删除这张图片？',
      confirmDelImgDesc: '删除后不能撤销，图片原文件也会一起删掉。',
      cancel: '取消',
      del: '删除',
      save: '保存',
      confirm: '确定',
      undo: '撤销',

      today: '今天',
      tomorrow: '明天',
      yesterday: '昨天',
      allFilter: '全部',
      tagNone: '无标签',
      tagButton: '标签',
      newTaskTagHead: '新建待办的标签',
      newTaskTagHint: '稍后也可以在编辑待办时单独修改标签与日期。',
      newTaskTagTitle: '新待办标签：{name}',
      newTaskTagTitleNone: '选择新待办的标签',
      tagManageHead: '管理标签',
      tagManageEmpty: '还没有标签，先创建一个吧。',
      tagNewPh: '新标签名称',
      tagAddTitle: '添加标签',
      tagDelTitle: '删除标签',
      tagManageHint: '删除标签只会移除标记，不会删除待办。',
      tagExists: '标签「{name}」已存在',
      pinOn: '已置顶，点击取消置顶',
      pinOff: '未置顶，点击置顶',
      closeExit: '退出 BlueTodo',
      closeTray: '最小化到托盘',
      lockUnlock: '解锁编辑',
      lockLock: '锁定',
      lockTitleUnlock: '解锁编辑',
      lockTitleLock: '锁定，防止误触',
      lockNoteXlarge: '已锁定 · 点右上角 <b>解锁编辑</b>',
      lockNoteHotkey: '已锁定 · <b>勾选 / 计数</b>可用 · <b>{hotkey}</b> 解锁',
      lockNoteNoHotkey: '已锁定 · <b>勾选 / 计数</b>可用 · 点右上角解锁',

      picTodoDefault: '图片待办',
      actImg: '添加图片',
      actSub: '添加分支',
      actEdit: '编辑待办',
      actArchive: '归档到回顾',
      actDel: '删除待办',
      actExpandSubs: '展开 / 收起分支',
      markTodo: '标记为未完成',
      markDone: '标记为完成',
      subCount: '分支',
      doneGroup: '已完成',
      doneGroupTip: '显示 / 隐藏已完成',
      imgView: '查看图片',
      imgViewSortable: '（可拖动排序）',
      imgAlt: '待办图片',
      imgDel: '删除图片',
      imgPendingNote: '已粘贴 {n} 张图片 · 回车保存到新待办',
      imgPendingAlt: '待添加图片',
      imgPendingDel: '移除图片',
      subNewPh: '分支内容，回车添加',
      subCollapse: '收起',
      subCollapseTip: '收起分支',
      subAdd: '+ 分支',
      subDel: '删除分支',
      editHead: '编辑待办内容与截止日期',
      editTitlePh: '待办内容',
      editDueHint: '截止日期（可选）',
      emptyFilterTitle: '这个标签下还没有待办',
      emptyFilterDesc: '换个标签看看，或者在编辑待办时给它加上这个标签。',
      emptyFilterBtn: '查看全部待办',
      emptyLockedTitle: '还没有待办',
      emptyLockedDescKey: '点击右上角「解锁编辑」，或按 {hotkey} 解锁后，在上方输入框添加第一件事。',
      emptyLockedDescNoKey: '点击右上角「解锁编辑」后，在上方输入框添加第一件事。',
      emptyLockedBtn: '解锁开始使用',
      emptyUnlockedTitle: '还没有待办',
      emptyUnlockedDesc: '在上方输入框写下第一件事，按回车保存。之后可以添加分支、打标签、设截止日期。',
      emptyUnlockedBtn: '添加第一条待办',
      archivedTitle: '待办都归档了',
      archivedDesc: '已完成的待办移入了「回顾」，可以按天、按月查看，也可以在那里恢复。',
      archivedBtn: '打开回顾',

      focusEntry: '专注',
      focusEntryTip: '专注模式：仅显示当前标签未完成待办与分支',
      focusAllTag: '全部待办',
      focusOpacity: '透明化',
      focusOpacityTip: '开启窗口半透明（可在开启后调节透明度）',
      focusOpacityAdjustTip: '调节窗口透明度或恢复不透明',
      focusOpacityPopHead: '窗口透明度',
      focusOpacityRestore: '恢复不透明 (100%)',
      focusExit: '退出专注',
      focusExitTip: '退出专注模式并恢复正常视图',
      focusEmptyTitle: '当前专注清单已清空',
      focusEmptyDesc: '该分类下的待办已经全部完成，可退出专注模式查看完整面板。',
      focusEmptyBtn: '退出专注',

      toastDeleted: '已删除「{name}」',
      toastUnlockArchive: '请先解锁编辑后再归档',
      toastArchivedOne: '已归档「{name}」· 点顶部日历「回顾」可随时恢复',
      toastArchivedBatch: '已归档 {n} 条 · 点顶部日历「回顾」可随时恢复',
      toastNoCompleted: '当前没有已完成的待办',
      toastUnlockRestore: '请先解锁编辑，再恢复归档待办',
      toastRestored: '已恢复到待办列表',
      toastImgNeedDesktop: '图片功能需要在桌面版中使用',
      toastPasteNeedDesktop: '粘贴图片需要在桌面版中使用',
      toastImgAdded: '已添加图片',
      toastTaskMissing: '待办已不存在',
      toastImgPastedMax: '一次最多先放 10 张图片',
      toastImgReading: '正在读取剪贴板图片…',
      toastImgPastedNew: '图片已粘贴，回车保存到新待办',
      toastImgPastedCancel: '已取消待添加的图片',
      toastImgDeleted: '已删除图片',
      toastImgSorted: '图片顺序已调整',
      toastImgAddFail: '添加图片失败',
      toastImgPruned: '已清理 {n} 张未使用图片',
      toastImgPruneNone: '没有需要清理的图片',
      toastImgPastedName: '粘贴的图片.png',

      tabCal: '月历',
      tabWeek: '周总结',
      tabSummary: '月度总结',
      thisWeek: '本周',
      thisMonth: '本月',
      calDays: ['一', '二', '三', '四', '五', '六', '日'],
      subWeekCount: '{y} 年 · {n} 条记录{arch}',
      subWeekArch: ' · 含归档 {n} 条',
      subWeekEmpty: '按时间查看每周填写过的待办',
      subMonthCount: '{m} 月 {n} 条记录{arch} · 点击日期查看',
      subMonthEmpty: '按时间查看每天填写过的待办',
      dayMetaAdded: '新增 {n} 条',
      dayMetaDue: ' · 截止 {n} 条',
      dayEmpty: '这一天还没有记录<br>换个日期看看吧',
      dayAdded: '当天新增',
      dayDue: '当天截止',
      metaSteps: '分支 {done}/{total}',
      metaImages: '图片 {n}',
      metaArchived: '已归档',
      metaDue: '截止 {due}',
      addedAt: '添加于 {t}',
      doneAt: '完成于 {t}',
      doneTimeUnknown: '时间未记录',
      pending: '未完成',
      restoreBtn: '恢复',
      sumEmptyWeek: '这一周还没有填写过待办<br>换个星期看看',
      sumEmptyMonth: '这个月还没有填写过待办<br>切到「月历」或上个月看看',
      statAdded: '新增待办',
      statDone: '已完成',
      statRate: '完成率',
      statDays: '活跃天数',
      tagDist: '标签分布',
      tagDistNoneWeek: '本周没有使用标签',
      tagDistNoneMonth: '本月没有使用标签',
      dailyFill: '每日填写 ',
      copySummary: '复制总结',
      sumDayMeta: '{total} 条 · 完成 {done}',
      sumWeekTitleSuffix: ' 周总结',
      sumMonthTitle: '{y} 年 {m} 月待办回顾',
      sumExportMeta: '新增 {total} 条 · 完成 {done} 条 · 完成率 {rate}% · 活跃 {days} 天',
      sumExportTags: '标签：',
      sumExportDayMeta: '{total} 条 / 完成 {done}',
      sumExportArchived: '  (已归档)',
      copyWeekDone: '已复制本周总结',
      copyMonthDone: '已复制本月总结',
      copyEmptyWeek: '本周还没有记录',
      copyEmptyMonth: '本月还没有记录',
      copyFail: '复制失败，请改用导出数据',

      setOnbTitle: '新手使用教程',
      setOnbDesc: '30 秒看懂核心功能',
      setOnbBtn: '重新查看',
      setLangTitle: '界面语言 / Language',
      setLangDesc: '切换软件显示语言（不改动已自定义的待办内容）',
      setLangZh: '简体中文',
      setLangEn: 'English',
      setFontTitle: '字体大小',
      setFontDesc: '调整待办、回顾和设置里的文字大小；「视障人士」约放大到 2 倍',
      fontSmall: '小',
      fontNormal: '标准',
      fontLarge: '大',
      fontXlarge: '视障人士',
      setThemeTitle: '外观皮肤',
      setThemeDesc: '6 款渐变配色，支持极夜深色模式',
      themeSky: '晴空蓝',
      themeMint: '薄荷青',
      themeSunset: '日落橘',
      themeLavender: '星云紫',
      themeSakura: '樱花粉',
      themeMidnight: '极夜黑',
      setLayoutTitle: '界面布局',
      setLayoutSplit: '上下分栏（默认）',
      setLayoutSplitDesc: '上半部分待办，下半部分目标与追踪，一屏同看',
      setLayoutTabs: '双页切换',
      setLayoutTabsDesc: '顶部两段式 Tab 切换待办清单与目标追踪，专注无干扰',
      mainTabsAria: '主视图切换',
      mainTabTodo: '待办清单',
      mainTabMonitor: '目标与追踪',
      splitResizeTip: '拖拽调节上下区域高度，双击恢复默认',
      secPinTip: '钉到横栏：收纳时也可见',
      secUnpinTip: '取消钉到横栏（恢复默认横栏）',
      cbPinGoalPlusTip: '直接 +{step}',
      cbPinGoalEmpty: '暂无每日目标',
      cbPinTrkEmpty: '暂无运行中的追踪',
      cbPinTodoCheckTip: '完成此待办',
      cbPinTodoLeft: '余 {n}',
      cbPinTodoDoneAll: '全部待办已完成',
      setCloseTitle: '点击 × 时',
      setCloseDesc: '选择关闭按钮的行为；最小化到托盘后可从托盘图标重新打开',
      closeOptTray: '最小化到托盘',
      closeOptExit: '直接退出',
      setWeekTitle: '周总结',
      setWeekDesc: '在「回顾」里增加一个按周查看待办的页面',
      setWeekNote: '默认关闭。打开后，「回顾」顶部才会出现「周总结」；不需要时关掉即可，不影响月历和月总结。',
      setWeekTipOn: '关闭周总结',
      setWeekTipOff: '开启周总结',
      setAaTitle: '自动归档',
      setAaDesc: '每月按设定时间自动将已完成待办移入「回顾」（锁定态照常执行）',
      setAaTipOn: '关闭自动归档',
      setAaTipOff: '开启自动归档',
      setAaMonthly: '每月',
      setAaDaySuffix: ' 日',
      setAaTime: '时间',
      setAaNext: '下次自动归档：',
      setAaClampNote: '若当月天数少于所选日期，将按当月最后一天触发。',
      setAaOff: '已关闭',
      setAaNowBtn: '立即归档已完成',
      setAaBadTime: '请选择有效时间 (HH:mm)',
      setAaToastAuto: '已自动归档 {n} 条 · 点顶部日历「回顾」可随时恢复',
      setDataTitle: '数据存储位置',
      setDataReading: '正在读取…',
      setDataOpen: '打开数据文件夹',
      setDataChoose: '选择新位置',
      setDataClean: '清理未使用图片',
      setDataPending: '新位置已记录：<span class="set-path">{path}</span><br>重启后生效（若 × 是最小化到托盘，请从托盘菜单退出后重新打开）。请先把旧数据文件夹里的 <b>todos.json</b> 和 <b>images</b> 文件夹复制到新位置。',
      setDataNote: '图片保存在数据文件夹的 <b>images</b> 子文件夹；换位置后请手动迁移 todos.json 和 images。',
      setDataPendingToast: '新数据位置已记录 · 重启后生效',
      setDataDirErr: '无法设置数据位置',
      setDataCleaningToast: '正在清理未使用图片…',
      setVersionNote: 'BlueTodo {ver} · 本地存储 · 无账号',

      setUpdTitle: '版本与更新',
      setUpdDesc: '当前版本 v{ver} · 从 GitHub 检测并下载更新包',
      setUpdBtn: '检查更新',
      setUpdChecking: '检查中…',
      setUpdCheckingNote: '正在向 GitHub 检查最新版本…',
      setUpdAutoLabel: '启动时自动检测新版本（关闭后完全不联网）',
      setUpdAutoOnTip: '关闭启动自动检测',
      setUpdAutoOffTip: '开启启动自动检测',
      setUpdFound: '🎉 发现新版本 <b>{tag}</b>',
      setUpdDlBtn: '直接下载新版 (.zip)',
      setUpdCopyBtn: '复制下载链接',
      setUpdCopyPageBtn: '复制 GitHub 下载页链接',
      setUpdTip: '下载后关闭软件，解压覆盖程序目录即可（本地 todos.json 数据不会丢失）。',
      setUpdLatest: '当前已是最新版本（v{ver}）。',
      setUpdLatestToast: '当前已是最新版本 (v{ver})',
      setUpdFoundToast: '发现新版本 {tag} · 点击卡片下方即可下载',
      setUpdBannerToast: '发现新版本 {tag}',
      setUpdGo: '去更新',
      setUpdErrTimeout: '连接更新源超时，请检查网络或复制链接查看',
      setUpdErrFail: '检查更新失败',
      setUpdErrNoXhr: '当前环境不支持联网检测',
      setUpdUnsafeUrl: '下载链接校验未通过，请复制链接在浏览器打开',
      setUpdDlStarted: '已开始从 GitHub 下载 · 若较慢可点「复制下载链接」用浏览器下载',
      setUpdCopied: '已复制链接',
      setUpdCopiedBrowser: '已复制下载链接，可粘贴到系统浏览器下载',
      setUpdCopyFail: '复制失败，请手动访问 GitHub Releases',
      setUpdBadgeTip: '设置（发现新版本 {tag}）',

      monPanelTitle: '日常监控',
      monPanelExpand: '展开监控面板',
      monPanelCollapse: '折叠监控面板',
      monGoalDefaultTitle: '每日目标',
      monTrkDefaultTitle: '天数追踪',
      monNewBtn: '+ 新建 ▾',
      monNewTip: '新建目标、追踪或套用模板',
      monPopMenuTitle: '新建与模板',
      monPopNewGoal: '新建每日目标',
      monPopNewTracker: '新建天数追踪',
      monPopApplyTpl: '套用预设模板…',
      monMoreAria: '更多操作',
      monActDecStep: '减一步 (-{step})',
      monActEditGoal: '编辑目标',
      monActEditTrk: '编辑追踪',
      monActPause: '暂停',
      monActResume: '恢复',
      monActArchive: '归档',
      monActRestore: '恢复追踪',
      monActDelete: '删除',
      monTplBtn: '模板',
      monTplTip: '套用预设监控模板',
      monBadgeDone: '{done}/{total} 达标',
      monSummaryItems0: '{title} 0 项',
      monEmptyGuideText: '在这里记录每日打卡与重要天数，不用自己从零配置。',
      monEmptyGuideUnlock: '解锁并开始配置',
      monEmptyGuideTpl: '一键套用预设模板',
      monEmptyGuideAddGoal: '+ 手动加目标',
      monEmptyGuideAddTrk: '+ 手动加天数',
      monEditTitleTip: '修改区块标题',
      monAddGoal: '目标',
      monAddGoalTip: '新增目标项',
      monAddTrk: '追踪',
      monAddTrkTip: '添加追踪项',
      monTitlePh: '区块标题',
      monMore: '更多',
      monCollapse: '收起',
      monMoreTip: '展开或收起更多属性',
      monGoalNamePh: '目标名称，如 专注阅读',
      monGoalTargetPh: '目标',
      monGoalTargetTip: '周期目标数值',
      monGoalUnitPh: '单位(可选)',
      monGoalUnitTip: '显示单位，如 条 / 分钟',
      monGoalStepPh: '步长',
      monGoalStepTip: '每次点击 +/- 增减数值',
      monGoalCycleTip: '重置周期',
      monGoalCatPh: '分类(可选)',
      monGoalEmptyLocked: '暂无目标项（解锁后可点右上「+ 新建 ▾」添加）',
      monGoalEmptyUnlocked: '暂无目标项，点击右上「+ 新建 ▾」添加每日目标或套用模板',
      monTrkNamePh: '追踪名称',
      monTrkUp: '正计时',
      monTrkDown: '倒计时',
      monTrkModeAria: '计时模式',
      monTrkDateUpTip: '开始日期',
      monTrkDateDownTip: '目标日期',
      monTrkCatPh: '分类(可选)',
      monTrkEmptyLocked: '暂无追踪项（解锁后可点右上「+ 新建 ▾」添加）',
      monTrkEmptyUnlocked: '暂无进行中追踪项，点击右上「+ 新建 ▾」添加',
      monColorAria: '选择颜色',
      monArchivedLabel: '已归档 ({n})',
      monPause: '暂停',
      monResume: '恢复',
      monPauseTip: '暂停并锁定当前天数',
      monResumeTip: '恢复天数递增',
      monArchiveBtn: '归档',
      monArchiveTip: '归档至底部折叠区',
      monRestoreBtn: '恢复',
      monRestoreTip: '恢复到活跃追踪',
      monEditGoalTip: '编辑目标',
      monDelGoalTip: '删除目标',
      monEditTrkTip: '编辑追踪项',
      monDelTrkTip: '删除追踪项',
      monDelArchTip: '删除已归档项',
      monStepDec: '减 {step}',
      monStepInc: '加 {step}',
      monStepSuffix: '（步长 {step}）',
      monTipDownDate: '目标日期 {date}',
      monTipUpDate: '开始日期 {date}{status}',
      monPausedSuffix: '（已暂停）',
      monActiveSuffix: '（进行中）',
      monDayUp: 'Day {n}',
      monDayPaused: 'Day {n} · 暂停',
      monDownLeft: '剩 {n} 天',
      monDownToday: '就是今天',
      monDownOverdue: '已过 {n} 天',
      monDownArchTarget: '目标 {date}',
      monTplHead: '套用预设模板',
      monTplHint: '将同时替换当前目标项与追踪项（支持 4.5 秒内撤销）。',
      monTplApplied: '已套用「{name}」模板',
      monNeedTitle: '请输入区块标题',
      monNeedGoalName: '请输入目标名称',
      monNeedTarget: '目标数值需为不小于 1 的整数',
      monNeedStep: '步长需为不小于 1 的整数',
      monMaxGoals: '最多支持 20 个目标项',
      monNeedTrkName: '请输入追踪名称',
      monNeedTrkDate: '请选择有效日期',
      monMaxTrk: '最多支持 50 个追踪项',
      monDelGoalToast: '已删除目标「{name}」',
      monArchTrkToast: '已归档「{name}」',
      monRestTrkToast: '已恢复「{name}」',
      monDelTrkToast: '已删除追踪「{name}」',
      cycleLabels: { daily: '每日', weekly: '每周', monthly: '每月', none: '不重置' },
      cycleShort: { daily: '日', weekly: '周', monthly: '月', none: '总' },

      onbAria: '新手使用教程',
      onbStepBadge: '第 {cur} / {total} 步',
      onbSkip: '跳过',
      onbPrev: '上一步',
      onbNext: '下一步',
      onbStart: '开始使用',
      onbUnlockTpl: '解锁并选模板',
      onb1Title: '先认识锁定和解锁',
      onb1DescKey: '平时处于锁定状态以防止误触，但你可以直接<b>勾选待办</b>和点击 <b>+/- 计数</b>；需要新增、修改或归档时，只需点击右上角<b>「解锁编辑」</b>或按快捷键 <b>{hotkey}</b>。',
      onb1DescNoKey: '平时处于锁定状态以防止误触，但你可以直接<b>勾选待办</b>和点击 <b>+/- 计数</b>；需要新增、修改或归档时，只需点击右上角<b>「解锁编辑」</b>或使用解锁快捷键。',
      onb2Title: '每日目标与天数追踪',
      onb2Desc: '可在「每日目标与天数追踪」区记录日常打卡次数与正/倒计时天数，跨天会自动归档清零；解锁后点<b>「+ 新建 ▾」</b>即可添加条目或一键套用常用模板。',
      onb3Title: '手动归档与自动归档',
      onb3Desc: '解锁后可点待办右侧小盒子图标单条归档，或点底部<b>「归档已完成」</b>批量收起；归档内容全部保存在顶部日历<b>「回顾」</b>中随时可恢复；点右下角齿轮<b>「设置」</b>可开关和修改每月自动归档日。'
    },
    en: {
      appTitle: 'BlueTodo',
      compactTip: 'Collapse to compact bar',
      historyTip: 'History: Calendar / Summary',
      minTip: 'Minimize to tray',
      manageTags: 'Manage tags',
      newTaskPh: 'Add a task, Enter to save…',
      newTaskTip: 'You can also Ctrl+V to paste images',
      monAria: 'Daily Goals & Day Trackers',
      progressLabel: 'Progress',
      clearDone: 'Archive Done',
      clearDoneTip: 'Move completed tasks to History (restorable anytime)',
      settingsTitle: 'Settings',
      settingsSub: 'Appearance, language & archive options',
      closeSettings: 'Close settings',
      backTodo: 'Back to tasks',
      historyTitle: 'History',
      closeHistory: 'Close history',
      prevPeriod: 'Previous period',
      nextPeriod: 'Next period',
      cbTodo: 'To Do',
      cbDone: 'Done',
      expandTodo: 'Expand tasks',
      expand: 'Expand',
      closeImage: 'Close preview',
      confirmDelImgTitle: 'Delete this image?',
      confirmDelImgDesc: 'This cannot be undone and the local image file will be deleted.',
      cancel: 'Cancel',
      del: 'Delete',
      save: 'Save',
      confirm: 'OK',
      undo: 'Undo',

      today: 'Today',
      tomorrow: 'Tomorrow',
      yesterday: 'Yesterday',
      allFilter: 'All',
      tagNone: 'No tag',
      tagButton: 'Tag',
      newTaskTagHead: 'Tag for new task',
      newTaskTagHint: 'You can change tags and due date later when editing the task.',
      newTaskTagTitle: 'New task tag: {name}',
      newTaskTagTitleNone: 'Select tag for new task',
      tagManageHead: 'Manage tags',
      tagManageEmpty: 'No tags yet. Create one below.',
      tagNewPh: 'New tag name',
      tagAddTitle: 'Add tag',
      tagDelTitle: 'Delete tag',
      tagManageHint: 'Deleting a tag removes only the label, not your tasks.',
      tagExists: 'Tag "{name}" already exists',
      pinOn: 'Pinned on top (click to unpin)',
      pinOff: 'Not pinned (click to pin on top)',
      closeExit: 'Exit BlueTodo',
      closeTray: 'Minimize to tray',
      lockUnlock: 'Unlock',
      lockLock: 'Lock',
      lockTitleUnlock: 'Unlock to edit',
      lockTitleLock: 'Lock to prevent accidental edits',
      lockNoteXlarge: 'Locked · Click <b>Unlock</b> above',
      lockNoteHotkey: 'Locked · <b>Check / Count</b> active · <b>{hotkey}</b>',
      lockNoteNoHotkey: 'Locked · <b>Check / Count</b> active · Click Unlock',

      picTodoDefault: 'Image task',
      actImg: 'Add image',
      actSub: 'Add subtask',
      actEdit: 'Edit task',
      actArchive: 'Archive to History',
      actDel: 'Delete task',
      actExpandSubs: 'Expand / collapse subtasks',
      markTodo: 'Mark as active',
      markDone: 'Mark as done',
      subCount: 'subtasks',
      doneGroup: 'Completed',
      doneGroupTip: 'Show / hide completed',
      imgView: 'View image',
      imgViewSortable: ' (drag to reorder)',
      imgAlt: 'Task image',
      imgDel: 'Delete image',
      imgPendingNote: '{n} image(s) pasted · Enter to save with new task',
      imgPendingAlt: 'Pending image',
      imgPendingDel: 'Remove image',
      subNewPh: 'Subtask title, Enter to add',
      subCollapse: 'Hide',
      subCollapseTip: 'Collapse subtasks',
      subAdd: '+ Subtask',
      subDel: 'Delete subtask',
      editHead: 'Edit task & due date',
      editTitlePh: 'Task title',
      editDueHint: 'Due date (optional)',
      emptyFilterTitle: 'No tasks with this tag',
      emptyFilterDesc: 'Try another filter or assign this tag when editing a task.',
      emptyFilterBtn: 'Show all tasks',
      emptyLockedTitle: 'No tasks yet',
      emptyLockedDescKey: 'Click "Unlock" above or press {hotkey} to add your first task.',
      emptyLockedDescNoKey: 'Click "Unlock" above to add your first task.',
      emptyLockedBtn: 'Unlock to start',
      emptyUnlockedTitle: 'No tasks yet',
      emptyUnlockedDesc: 'Type your first task above and press Enter. You can add subtasks, tags, and due dates anytime.',
      emptyUnlockedBtn: 'Add first task',
      archivedTitle: 'All tasks archived',
      archivedDesc: 'Completed tasks are stored in History where you can review or restore them.',
      archivedBtn: 'Open History',

      focusEntry: 'Focus',
      focusEntryTip: 'Focus Mode: show only undone tasks & subtasks for active tag',
      focusAllTag: 'All Tasks',
      focusOpacity: 'Opacity',
      focusOpacityTip: 'Enable translucent overlay (adjustable once enabled)',
      focusOpacityAdjustTip: 'Adjust window opacity or restore 100%',
      focusOpacityPopHead: 'Window Opacity',
      focusOpacityRestore: 'Restore Opaque (100%)',
      focusExit: 'Exit Focus',
      focusExitTip: 'Exit Focus Mode and restore full view',
      focusEmptyTitle: 'Focus list cleared',
      focusEmptyDesc: 'All tasks in this view are completed. Exit Focus Mode to see the full board.',
      focusEmptyBtn: 'Exit Focus',

      toastDeleted: 'Deleted "{name}"',
      toastUnlockArchive: 'Please unlock before archiving tasks',
      toastArchivedOne: 'Archived "{name}" · Check calendar History above to restore',
      toastArchivedBatch: 'Archived {n} task(s) · Check calendar History above to restore',
      toastNoCompleted: 'No completed tasks to archive',
      toastUnlockRestore: 'Please unlock before restoring archived tasks',
      toastRestored: 'Restored to active list',
      toastImgNeedDesktop: 'Images require the Windows desktop app',
      toastPasteNeedDesktop: 'Pasting images requires the Windows desktop app',
      toastImgAdded: 'Image added',
      toastTaskMissing: 'Task no longer exists',
      toastImgPastedMax: 'Up to 10 pending images at once',
      toastImgReading: 'Reading clipboard image…',
      toastImgPastedNew: 'Image pasted, press Enter to save task',
      toastImgPastedCancel: 'Cleared pending images',
      toastImgDeleted: 'Image deleted',
      toastImgSorted: 'Image order updated',
      toastImgAddFail: 'Failed to add image',
      toastImgPruned: 'Cleaned {n} unused image(s)',
      toastImgPruneNone: 'No unused images to clean',
      toastImgPastedName: 'pasted-image.png',

      tabCal: 'Calendar',
      tabWeek: 'Weekly',
      tabSummary: 'Monthly',
      thisWeek: 'This Week',
      thisMonth: 'This Month',
      calDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      subWeekCount: '{y} · {n} item(s){arch}',
      subWeekArch: ' · {n} archived',
      subWeekEmpty: 'Browse your weekly task history',
      subMonthCount: '{m} · {n} item(s){arch} · Pick a day',
      subMonthEmpty: 'Browse your daily task history',
      dayMetaAdded: '{n} added',
      dayMetaDue: ' · {n} due',
      dayEmpty: 'No records for this day<br>Pick another date',
      dayAdded: 'Added on this day',
      dayDue: 'Due on this day',
      metaSteps: 'Subtasks {done}/{total}',
      metaImages: '{n} image(s)',
      metaArchived: 'Archived',
      metaDue: 'Due {due}',
      addedAt: 'Added {t}',
      doneAt: 'Done {t}',
      doneTimeUnknown: 'time not recorded',
      pending: 'Active',
      restoreBtn: 'Restore',
      sumEmptyWeek: 'No tasks recorded this week<br>Try another week',
      sumEmptyMonth: 'No tasks recorded this month<br>Try Calendar or previous month',
      statAdded: 'Added',
      statDone: 'Completed',
      statRate: 'Rate',
      statDays: 'Active Days',
      tagDist: 'By Tag',
      tagDistNoneWeek: 'No tags used this week',
      tagDistNoneMonth: 'No tags used this month',
      dailyFill: 'Daily Log ',
      copySummary: 'Copy Summary',
      sumDayMeta: '{total} total · {done} done',
      sumWeekTitleSuffix: ' Weekly Summary',
      sumMonthTitle: '{m} {y} Summary',
      sumExportMeta: 'Added {total} · Done {done} · Rate {rate}% · {days} active day(s)',
      sumExportTags: 'Tags: ',
      sumExportDayMeta: '{total} total / {done} done',
      sumExportArchived: '  (Archived)',
      copyWeekDone: 'Weekly summary copied',
      copyMonthDone: 'Monthly summary copied',
      copyEmptyWeek: 'No records this week',
      copyEmptyMonth: 'No records this month',
      copyFail: 'Copy failed; please use Export data instead',

      setOnbTitle: 'Quick Tutorial',
      setOnbDesc: 'Learn core features in 30s',
      setOnbBtn: 'Replay',
      setLangTitle: 'Language / 界面语言',
      setLangDesc: 'Switch UI language (custom task titles stay untouched)',
      setLangZh: '简体中文',
      setLangEn: 'English',
      setFontTitle: 'Font Size',
      setFontDesc: 'Adjust text scale across lists, history & settings; XL scales ~2x',
      fontSmall: 'S',
      fontNormal: 'Std',
      fontLarge: 'L',
      fontXlarge: 'XL',
      setThemeTitle: 'Theme',
      setThemeDesc: '6 gradient palettes including Midnight dark mode',
      themeSky: 'Sky Blue',
      themeMint: 'Mint Teal',
      themeSunset: 'Sunset',
      themeLavender: 'Lavender',
      themeSakura: 'Sakura',
      themeMidnight: 'Midnight',
      setLayoutTitle: 'Layout',
      setLayoutSplit: 'Split View (Default)',
      setLayoutSplitDesc: 'Tasks above, goals & trackers below in one view',
      setLayoutTabs: 'Tabbed View',
      setLayoutTabsDesc: 'Top tabs switch between tasks and tracking',
      mainTabsAria: 'View switcher',
      mainTabTodo: 'Tasks',
      mainTabMonitor: 'Goals & Trackers',
      splitResizeTip: 'Drag to resize sections, double-click to reset',
      secPinTip: 'Pin to compact bar',
      secUnpinTip: 'Unpin from compact bar',
      cbPinGoalPlusTip: 'Add +{step}',
      cbPinGoalEmpty: 'No daily goals',
      cbPinTrkEmpty: 'No active trackers',
      cbPinTodoCheckTip: 'Complete task',
      cbPinTodoLeft: '{n} left',
      cbPinTodoDoneAll: 'All tasks done',
      setCloseTitle: 'On × Click',
      setCloseDesc: 'Choose close button behavior; reopen from system tray when minimized',
      closeOptTray: 'Minimize to Tray',
      closeOptExit: 'Exit',
      setWeekTitle: 'Weekly Review',
      setWeekDesc: 'Show a Weekly tab inside History',
      setWeekNote: 'Off by default. Enable to browse tasks week by week without affecting Calendar or Monthly views.',
      setWeekTipOn: 'Disable Weekly Review',
      setWeekTipOff: 'Enable Weekly Review',
      setAaTitle: 'Auto-Archive',
      setAaDesc: 'Automatically archive completed tasks monthly (works even while locked)',
      setAaTipOn: 'Disable Auto-Archive',
      setAaTipOff: 'Enable Auto-Archive',
      setAaMonthly: 'Day',
      setAaDaySuffix: '',
      setAaTime: 'Time',
      setAaNext: 'Next auto-archive: ',
      setAaClampNote: 'Clamps to the last day of shorter months.',
      setAaOff: 'Off',
      setAaNowBtn: 'Archive Done Now',
      setAaBadTime: 'Please select a valid time (HH:mm)',
      setAaToastAuto: 'Auto-archived {n} task(s) · Check calendar History above to restore',
      setDataTitle: 'Data Folder',
      setDataReading: 'Reading…',
      setDataOpen: 'Open Folder',
      setDataChoose: 'Change Folder',
      setDataClean: 'Clean Unused Images',
      setDataPending: 'New path saved: <span class="set-path">{path}</span><br>Restart app to apply. Copy your existing <b>todos.json</b> and <b>images</b> folder to the new path first.',
      setDataNote: 'Images live in the <b>images</b> subfolder; copy todos.json & images manually when moving.',
      setDataPendingToast: 'New data path saved · Restart to apply',
      setDataDirErr: 'Unable to set data folder',
      setDataCleaningToast: 'Cleaning unused images…',
      setVersionNote: 'BlueTodo {ver} · Local Storage · No Account',

      setUpdTitle: 'Version & Updates',
      setUpdDesc: 'Current v{ver} · Check & download from GitHub',
      setUpdBtn: 'Check Now',
      setUpdChecking: 'Checking…',
      setUpdCheckingNote: 'Checking latest release on GitHub…',
      setUpdAutoLabel: 'Auto-check on startup (turn off for 100% offline)',
      setUpdAutoOnTip: 'Disable startup update check',
      setUpdAutoOffTip: 'Enable startup update check',
      setUpdFound: '🎉 Update available: <b>{tag}</b>',
      setUpdDlBtn: 'Download (.zip)',
      setUpdCopyBtn: 'Copy URL',
      setUpdCopyPageBtn: 'Copy Releases URL',
      setUpdTip: 'Extract and overwrite app files after closing (your local todos.json stays safe).',
      setUpdLatest: 'You are up to date (v{ver}).',
      setUpdLatestToast: 'Already on the latest version (v{ver})',
      setUpdFoundToast: 'Update {tag} found · Download below',
      setUpdBannerToast: 'Update {tag} available',
      setUpdGo: 'Update',
      setUpdErrTimeout: 'Update check timed out. Check network or copy the link.',
      setUpdErrFail: 'Update check failed',
      setUpdErrNoXhr: 'Network requests unsupported in this environment',
      setUpdUnsafeUrl: 'Invalid download URL; please copy link to browser',
      setUpdDlStarted: 'Downloading from GitHub… use "Copy URL" if slow',
      setUpdCopied: 'Link copied',
      setUpdCopiedBrowser: 'Download link copied to clipboard',
      setUpdCopyFail: 'Copy failed; please visit GitHub Releases',
      setUpdBadgeTip: 'Settings (Update {tag} available)',

      monPanelTitle: 'Monitors',
      monPanelExpand: 'Expand monitors panel',
      monPanelCollapse: 'Collapse monitors panel',
      monGoalDefaultTitle: 'Daily Goals',
      monTrkDefaultTitle: 'Day Trackers',
      monNewBtn: '+ New ▾',
      monNewTip: 'Create goal, tracker, or apply presets',
      monPopMenuTitle: 'Create & Presets',
      monPopNewGoal: 'New Daily Goal',
      monPopNewTracker: 'New Day Tracker',
      monPopApplyTpl: 'Apply Preset Templates…',
      monMoreAria: 'More actions',
      monActDecStep: 'Decrease (-{step})',
      monActEditGoal: 'Edit Goal',
      monActEditTrk: 'Edit Tracker',
      monActPause: 'Pause',
      monActResume: 'Resume',
      monActArchive: 'Archive',
      monActRestore: 'Restore Tracker',
      monActDelete: 'Delete',
      monTplBtn: 'Presets',
      monTplTip: 'Apply a preset template',
      monBadgeDone: '{done}/{total} done',
      monSummaryItems0: '{title} 0',
      monEmptyGuideText: 'Track daily check-ins & day counters here — no manual setup needed.',
      monEmptyGuideUnlock: 'Unlock to Setup',
      monEmptyGuideTpl: 'Apply Preset Template',
      monEmptyGuideAddGoal: '+ Add Goal',
      monEmptyGuideAddTrk: '+ Add Tracker',
      monEditTitleTip: 'Rename section',
      monAddGoal: 'Goal',
      monAddGoalTip: 'Add goal',
      monAddTrk: 'Tracker',
      monAddTrkTip: 'Add tracker',
      monTitlePh: 'Section title',
      monMore: 'More',
      monCollapse: 'Less',
      monMoreTip: 'Toggle advanced options',
      monGoalNamePh: 'Goal name, e.g. Reading',
      monGoalTargetPh: 'Target',
      monGoalTargetTip: 'Cycle target count',
      monGoalUnitPh: 'Unit (opt)',
      monGoalUnitTip: 'Display unit, e.g. min / hrs',
      monGoalStepPh: 'Step',
      monGoalStepTip: 'Increment/decrement step',
      monGoalCycleTip: 'Reset cycle',
      monGoalCatPh: 'Category (opt)',
      monGoalEmptyLocked: 'No goals yet (unlock & click "+ New ▾" above)',
      monGoalEmptyUnlocked: 'No goals yet — click "+ New ▾" above to add or pick presets',
      monTrkNamePh: 'Tracker name',
      monTrkUp: 'Up',
      monTrkDown: 'Down',
      monTrkModeAria: 'Counter mode',
      monTrkDateUpTip: 'Start date',
      monTrkDateDownTip: 'Target date',
      monTrkCatPh: 'Category (opt)',
      monTrkEmptyLocked: 'No trackers yet (unlock & click "+ New ▾" above)',
      monTrkEmptyUnlocked: 'No active trackers — click "+ New ▾" above to add',
      monColorAria: 'Pick color',
      monArchivedLabel: 'Archived ({n})',
      monPause: 'Pause',
      monResume: 'Resume',
      monPauseTip: 'Pause & freeze day count',
      monResumeTip: 'Resume counting',
      monArchiveBtn: 'Archive',
      monArchiveTip: 'Move to archived foldout',
      monRestoreBtn: 'Restore',
      monRestoreTip: 'Restore to active trackers',
      monEditGoalTip: 'Edit goal',
      monDelGoalTip: 'Delete goal',
      monEditTrkTip: 'Edit tracker',
      monDelTrkTip: 'Delete tracker',
      monDelArchTip: 'Delete archived item',
      monStepDec: 'Decrease by {step}',
      monStepInc: 'Increase by {step}',
      monStepSuffix: ' (step {step})',
      monTipDownDate: 'Target {date}',
      monTipUpDate: 'Start {date}{status}',
      monPausedSuffix: ' (Paused)',
      monActiveSuffix: ' (Active)',
      monDayUp: 'Day {n}',
      monDayPaused: 'Day {n} · Paused',
      monDownLeft: '{n}d left',
      monDownToday: 'Today',
      monDownOverdue: '{n}d past',
      monDownArchTarget: 'Due {date}',
      monTplHead: 'Preset Templates',
      monTplHint: 'Replaces current goals & trackers (4.5s undo available).',
      monTplApplied: 'Applied "{name}" preset',
      monNeedTitle: 'Please enter a section title',
      monNeedGoalName: 'Please enter a goal name',
      monNeedTarget: 'Target must be an integer >= 1',
      monNeedStep: 'Step must be an integer >= 1',
      monMaxGoals: 'Up to 20 goals supported',
      monNeedTrkName: 'Please enter a tracker name',
      monNeedTrkDate: 'Please pick a valid date',
      monMaxTrk: 'Up to 50 trackers supported',
      monDelGoalToast: 'Deleted goal "{name}"',
      monArchTrkToast: 'Archived "{name}"',
      monRestTrkToast: 'Restored "{name}"',
      monDelTrkToast: 'Deleted tracker "{name}"',
      cycleLabels: { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', none: 'No Reset' },
      cycleShort: { daily: 'D', weekly: 'W', monthly: 'M', none: 'All' },

      onbAria: 'Getting Started Guide',
      onbStepBadge: 'Step {cur} / {total}',
      onbSkip: 'Skip',
      onbPrev: 'Back',
      onbNext: 'Next',
      onbStart: 'Get Started',
      onbUnlockTpl: 'Unlock & Presets',
      onb1Title: 'Lock & Quick Actions',
      onb1DescKey: 'BlueTodo stays locked to prevent misclicks, while you can still <b>check tasks</b> and tap <b>+/- counters</b>. Click <b>Unlock</b> above or press <b>{hotkey}</b> to edit.',
      onb1DescNoKey: 'BlueTodo stays locked to prevent misclicks, while you can still <b>check tasks</b> and tap <b>+/- counters</b>. Click <b>Unlock</b> above to add or edit items.',
      onb2Title: 'Daily Goals & Day Trackers',
      onb2Desc: 'Track daily check-ins and count-up/countdown days with auto period rollovers. Unlock and click <b>+ New ▾</b> to create items or apply presets.',
      onb3Title: 'Manual & Auto Archiving',
      onb3Desc: 'While unlocked, click the box icon on a task or <b>Archive Done</b> at the bottom to store completed items in <b>History</b> (calendar icon above). Configure monthly auto-archive in <b>Settings</b>.'
    }
  };

  var ICONS = {
    check: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    checkMini: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pinMini: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M15.5 3.5l5 5-1.8 1.1-2.5 2.5.4 3.4-1.8 1.8-4-4-4.8 4.8L4.6 16.7l4.8-4.8-4-4L7.2 6l3.4.4 2.5-2.5 2.4-.4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    subcheck: '<svg width="7" height="7" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevMini: '<svg class="chev-mini" width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pencil: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="1.8"/></svg>',
    archive: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="4" rx="1.2" stroke="currentColor" stroke-width="1.8"/><path d="M5 8.5v9.5a2 2 0 002 2h10a2 2 0 002-2V8.5M10 12.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7m-8 0l.8 12.1a1.5 1.5 0 001.5 1.4h5.4a1.5 1.5 0 001.5-1.4L17 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    sublist: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    subadd: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M4 7h9M4 12h7M4 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17 12v7M13.5 15.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    image: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M5.5 17l4.6-4.6a1.5 1.5 0 012.1 0L19 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    plus: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    minus: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    moreDots: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg>',
    pause: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8.5 6.5v11M15.5 6.5v11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    play: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8 6l10 6-10 6V6z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    templates: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="16" height="7" rx="1.5" stroke="currentColor" stroke-width="1.8"/></svg>',
    close: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    lock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5V7.8a4 4 0 018 0v2.7" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="15.3" r="1.25" fill="currentColor"/></svg>',
    opacity: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="11" height="11" rx="2.5" stroke="currentColor" stroke-width="1.8"/><rect x="9.5" y="9.5" width="11" height="11" rx="2.5" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.8"/></svg>',
    exitFocus: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M15 4h4v4M9 20H5v-4M19 4l-6 6M5 20l6-6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var state = defaultState();
  var topmost = true;
  var hotkeyLabel = 'Ctrl+Alt+L';
  var expanded = {};
  var editor = null;
  var editingSub = null;
  var addingSubFor = null;
  var saveTimer = null;
  var toastTimer = null;
  var popoverAnchor = null;
  var popoverAnchorKey = null;
  var historyOpen = false;
  var histYear = null;
  var histMonth = null;
  var histTab = 'calendar';
  var histDay = 1;
  var histWeekStart = null;
  var compactMode = false;
  var settingsOpen = false;
  var lastFontMode = null;
  var imageViewerOpen = false;
  var dataDir = '';
  var dataDirPending = '';
  var pendingNewImages = [];
  var dragState = null;
  var suppressThumbClickUntil = 0;
  var pendingDeleteImage = null;
  var confirmOpen = false;
  var monGoalEditor = null;
  var monTrkEditor = null;
  var monTitleEditor = null;
  var onboardingOpen = false;
  var onboardingStep = 0;
  var updateChecking = false;
  var updateResult = null;
  var bootUpdateScheduled = false;
  var rolloverTimer = null;
  var lastObservedDate = '';
  var splitDragState = null;
  var focusMode = false;
  var focusTranslucent = false;
  var hostCaps = { resize: false, opacity: false, minW: 340, minH: 460, maxW: 620, maxH: 920 };

  var TAG_COLORS = {
    blue: '#2563EB',
    teal: '#0E9384',
    violet: '#6D5EF6',
    amber: '#B45309',
    rose: '#D1436A',
    slate: '#5B7092'
  };

  var els = {};

  function $(id) { return document.getElementById(id); }

  function detectSystemLang() {
    var nav = typeof navigator !== 'undefined' && navigator
      ? (navigator.language || navigator.userLanguage || '')
      : '';
    return String(nav).toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  }

  function hasLegacyUserData(input) {
    if (!input || typeof input !== 'object') return false;
    return Array.isArray(input.tasks) || Array.isArray(input.tags) ||
      !!input.goalMonitor || !!input.twitterMonitor ||
      !!input.trackerMonitor || !!input.projectMonitor;
  }

  function resolveInitialLang(input) {
    if (input && (input.lang === 'zh' || input.lang === 'en')) {
      return input.lang;
    }
    if (hasLegacyUserData(input)) {
      return 'zh';
    }
    return detectSystemLang();
  }

  function curLang() {
    return (state && state.lang === 'en') ? 'en' : 'zh';
  }

  function isEn() {
    return curLang() === 'en';
  }

  function t(key, vars) {
    var dict = I18N[curLang()] || I18N.zh;
    var val = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N.zh[key];
    if (val === undefined) return key;
    if (typeof val !== 'string' || !vars) return val;
    return val.replace(/\{([A-Za-z0-9_]+)\}/g, function (_, k) {
      return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : '';
    });
  }

  function weekNames() {
    return isEn() ? WEEK_EN : WEEK_ZH;
  }

  function cycleLabel(cycle) {
    var map = t('cycleLabels');
    return (map && map[cycle]) ? map[cycle] : cycle;
  }

  function cycleShort(cycle) {
    var map = t('cycleShort');
    return (map && map[cycle]) ? map[cycle] : '';
  }

  function defaultTagsForLang(lang) {
    var list = DEFAULT_TAGS_I18N[lang === 'en' ? 'en' : 'zh'];
    return list.map(function (tag) { return { id: tag.id, name: tag.name, color: tag.color }; });
  }

  function defaultGoalTitleForLang(lang) {
    return lang === 'en' ? I18N.en.monGoalDefaultTitle : I18N.zh.monGoalDefaultTitle;
  }

  function defaultTrackerTitleForLang(lang) {
    return lang === 'en' ? I18N.en.monTrkDefaultTitle : I18N.zh.monTrkDefaultTitle;
  }

  function switchLanguage(nextLang) {
    if (nextLang !== 'zh' && nextLang !== 'en') return;
    var prevLang = curLang();
    if (nextLang === prevLang) return;
    state.lang = nextLang;

    var prevDefaultTags = DEFAULT_TAGS_I18N[prevLang];
    var nextDefaultTags = DEFAULT_TAGS_I18N[nextLang];
    if (Array.isArray(state.tags) && prevDefaultTags && nextDefaultTags) {
      state.tags.forEach(function (tag) {
        for (var i = 0; i < prevDefaultTags.length; i++) {
          if (tag.id === prevDefaultTags[i].id && tag.name === prevDefaultTags[i].name) {
            tag.name = nextDefaultTags[i].name;
            break;
          }
        }
      });
    }

    if (state.goalMonitor && state.goalMonitor.title === defaultGoalTitleForLang(prevLang)) {
      state.goalMonitor.title = defaultGoalTitleForLang(nextLang);
    }
    if (state.trackerMonitor && (
      state.trackerMonitor.title === defaultTrackerTitleForLang(prevLang) ||
      (prevLang === 'zh' && state.trackerMonitor.title === '周期追踪')
    )) {
      state.trackerMonitor.title = defaultTrackerTitleForLang(nextLang);
    }

    save();
    renderAll();
  }

  function applyStaticI18n() {
    if (document.documentElement) {
      document.documentElement.lang = isEn() ? 'en' : 'zh-CN';
    }
    if (document.querySelectorAll) {
      var textNodes = document.querySelectorAll('[data-i18n]');
      for (var i = 0; i < textNodes.length; i++) {
        textNodes[i].textContent = t(textNodes[i].getAttribute('data-i18n'));
      }
      var titleNodes = document.querySelectorAll('[data-i18n-title]');
      for (var j = 0; j < titleNodes.length; j++) {
        titleNodes[j].setAttribute('title', t(titleNodes[j].getAttribute('data-i18n-title')));
      }
      var phNodes = document.querySelectorAll('[data-i18n-placeholder]');
      for (var k = 0; k < phNodes.length; k++) {
        phNodes[k].setAttribute('placeholder', t(phNodes[k].getAttribute('data-i18n-placeholder')));
      }
      var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
      for (var m = 0; m < ariaNodes.length; m++) {
        ariaNodes[m].setAttribute('aria-label', t(ariaNodes[m].getAttribute('data-i18n-aria')));
      }
    }
    if (els.newTask) {
      els.newTask.setAttribute('placeholder', t('newTaskPh'));
      els.newTask.setAttribute('title', t('newTaskTip'));
    }
    if (els.clearDone) {
      els.clearDone.textContent = t('clearDone');
      els.clearDone.setAttribute('title', t('clearDoneTip'));
    }
    if (els.monitorsPanel) {
      els.monitorsPanel.setAttribute('aria-label', t('monAria'));
    }
    syncSettingsUpdateBadge();
  }

  function uid() {
    return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseIsoUtc(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return NaN;
    var parts = iso.split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    var ms = Date.UTC(y, m - 1, d);
    var check = new Date(ms);
    if (check.getUTCFullYear() !== y || (check.getUTCMonth() + 1) !== m || check.getUTCDate() !== d) {
      return NaN;
    }
    return ms;
  }

  function isValidIsoDate(iso) {
    return !isNaN(parseIsoUtc(iso));
  }

  function diffDays(aIso, bIso) {
    var aMs = parseIsoUtc(aIso);
    var bMs = parseIsoUtc(bIso);
    if (isNaN(aMs) || isNaN(bMs)) return 0;
    return Math.round((aMs - bMs) / 86400000);
  }

  function addDaysIso(baseIso, deltaDays) {
    var baseMs = parseIsoUtc(baseIso);
    if (isNaN(baseMs)) baseMs = parseIsoUtc(todayIso());
    var d = new Date(baseMs + deltaDays * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function isoOffset(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dateLabel() {
    var d = new Date();
    var w = weekNames()[d.getDay()];
    if (isEn()) {
      return MONTHS_EN[d.getMonth()] + ' ' + d.getDate() + ' · ' + w;
    }
    return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · ' + w;
  }

  function dueLabel(due) {
    if (!due) return '';
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var date = new Date(due + 'T00:00:00');
    if (isNaN(date.getTime())) return '';
    var diff = Math.round((date.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return t('today');
    if (diff === 1) return t('tomorrow');
    if (diff === -1) return t('yesterday');
    if (diff > 1 && diff < 7) return weekNames()[date.getDay()];
    if (isEn()) return MONTHS_EN[date.getMonth()] + ' ' + date.getDate();
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function isOverdue(task) {
    return !task.done && !!task.due && task.due < todayIso();
  }

  function dateKeyOfDate(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function dateKeyFromTs(ts) {
    return dateKeyOfDate(new Date(ts));
  }

  function timeLabel(ts) {
    var date = new Date(ts);
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function fullTimeLabel(ts) {
    var date = new Date(ts);
    if (isEn()) {
      return MONTHS_EN[date.getMonth()] + ' ' + date.getDate() + ', ' +
        pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    }
    return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' +
      pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function tagById(id) {
    for (var i = 0; i < state.tags.length; i++) {
      if (state.tags[i].id === id) return state.tags[i];
    }
    return null;
  }

  function taskById(id) {
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) return state.tasks[i];
    }
    return null;
  }

  function defaultState(lang) {
    var resolved = (lang === 'zh' || lang === 'en') ? lang : detectSystemLang();
    return {
      v: 1,
      lang: resolved,
      tags: defaultTagsForLang(resolved),
      tasks: [],
      filter: 'all',
      locked: true,
      showDone: true,
      addTag: 'work',
      fontSize: 'normal',
      layoutMode: 'split',
      activeTab: 'todo',
      theme: 'sky',
      splitRatio: DEFAULT_SPLIT_RATIO,
      compactPin: '',
      focusOpacity: DEFAULT_FOCUS_OPACITY,
      weekReview: false,
      closeAction: 'tray',
      monitorsCollapsed: false,
      onboardingDone: false,
      autoCheckUpdate: true,
      goalMonitor: defaultGoalMonitor(resolved),
      trackerMonitor: defaultTrackerMonitor(resolved),
      autoArchive: defaultAutoArchive()
    };
  }

  function normalize(input) {
    var resolvedLang = resolveInitialLang(input);
    var out = defaultState(resolvedLang);
    if (!input || typeof input !== 'object') return out;

    var tags = [];
    if (Array.isArray(input.tags)) {
      input.tags.forEach(function (tag) {
        if (tag && typeof tag.id === 'string' && typeof tag.name === 'string' && tag.name.trim()) {
          tags.push({
            id: tag.id,
            name: tag.name.trim().slice(0, 20),
            color: COLORS.indexOf(tag.color) >= 0 ? tag.color : 'blue'
          });
        }
      });
      out.tags = tags;
    }

    var tagIds = {};
    out.tags.forEach(function (tag) { tagIds[tag.id] = true; });

    out.tasks = [];
    if (Array.isArray(input.tasks)) {
      input.tasks.forEach(function (task) {
        if (!task || typeof task.title !== 'string') return;
        var title = task.title.trim();
        if (!title) return;
        var rawSubs = Array.isArray(task.subs) ? task.subs : (Array.isArray(task.subtasks) ? task.subtasks : []);
        var subs = [];
        rawSubs.forEach(function (sub) {
          var subTitle = sub && typeof sub.title === 'string'
            ? sub.title
            : (sub && typeof sub.text === 'string' ? sub.text : '');
          if (!subTitle || !subTitle.trim()) return;
          subs.push({
            id: typeof sub.id === 'string' ? sub.id : uid(),
            title: subTitle.trim().slice(0, 200),
            done: !!sub.done
          });
        });
        var tagsOut = [];
        if (Array.isArray(task.tags)) {
          task.tags.forEach(function (id) {
            if (tagIds[id] && tagsOut.indexOf(id) < 0) tagsOut.push(id);
          });
        }
        var images = [];
        if (Array.isArray(task.images)) {
          task.images.forEach(function (img) {
            if (images.length >= 30) return;
            if (!img || typeof img.file !== 'string') return;
            var file = img.file;
            if (!/^[A-Za-z0-9._-]{1,120}$/.test(file) || file.indexOf('..') >= 0) return;
            images.push({
              id: typeof img.id === 'string' ? img.id : uid(),
              file: file,
              name: typeof img.name === 'string' ? img.name.trim().slice(0, 120) : '',
              w: typeof img.w === 'number' && img.w > 0 ? Math.round(img.w) : 0,
              h: typeof img.h === 'number' && img.h > 0 ? Math.round(img.h) : 0
            });
            if (images.length >= 30) return;
          });
        }
        out.tasks.push({
          id: typeof task.id === 'string' ? task.id : uid(),
          title: title.slice(0, 200),
          done: !!task.done,
          tags: tagsOut,
          subs: subs,
          images: images,
          due: typeof task.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.due) ? task.due : '',
          createdAt: typeof task.createdAt === 'number' ? task.createdAt : Date.now(),
          doneAt: typeof task.doneAt === 'number' && task.doneAt > 0 ? task.doneAt : 0,
          archived: !!task.archived
        });
      });
    }

    out.filter = typeof input.filter === 'string' && (input.filter === 'all' || tagIds[input.filter]) ? input.filter : 'all';
    out.locked = input.locked !== false;
    out.showDone = input.showDone !== false;
    out.addTag = typeof input.addTag === 'string' && tagIds[input.addTag] ? input.addTag : (out.tags[0] ? out.tags[0].id : null);
    out.fontSize = ['small', 'normal', 'large', 'xlarge'].indexOf(input.fontSize) >= 0 ? input.fontSize : 'normal';
    if (input.layoutMode === 'split' || input.layoutMode === 'tabs') {
      out.layoutMode = input.layoutMode;
      out.activeTab = input.activeTab === 'monitor' ? 'monitor' : 'todo';
    } else if (input.activeView === 'todo') {
      out.layoutMode = 'tabs';
      out.activeTab = 'todo';
    } else if (input.activeView === 'goals' || input.activeView === 'trackers') {
      out.layoutMode = 'tabs';
      out.activeTab = 'monitor';
    } else {
      out.layoutMode = 'split';
      out.activeTab = input.activeTab === 'monitor' ? 'monitor' : 'todo';
    }
    out.theme = THEME_MODES.indexOf(input.theme) >= 0 ? input.theme : 'sky';
    var rawRatio = typeof input.splitRatio === 'number' ? input.splitRatio : parseFloat(input.splitRatio);
    if (typeof rawRatio === 'number' && !isNaN(rawRatio) && isFinite(rawRatio)) {
      out.splitRatio = Math.max(0.25, Math.min(0.72, Math.round(rawRatio * 1000) / 1000));
    } else {
      out.splitRatio = DEFAULT_SPLIT_RATIO;
    }
    out.compactPin = COMPACT_PINS.indexOf(input.compactPin) >= 0 ? input.compactPin : '';
    out.focusOpacity = clampFocusOpacity(input.focusOpacity);
    out.weekReview = input.weekReview === true;
    out.closeAction = input.closeAction === 'exit' ? 'exit' : 'tray';
    out.monitorsCollapsed = input.monitorsCollapsed === true;
    out.onboardingDone = input.onboardingDone === true;
    out.autoCheckUpdate = input.autoCheckUpdate !== false;
    out.goalMonitor = input.goalMonitor && typeof input.goalMonitor === 'object'
      ? normalizeGoalMonitor(input.goalMonitor, resolvedLang)
      : migrateTwitterMonitor(input.twitterMonitor, resolvedLang);
    out.trackerMonitor = input.trackerMonitor && typeof input.trackerMonitor === 'object'
      ? normalizeTrackerMonitor(input.trackerMonitor, resolvedLang)
      : migrateProjectMonitor(input.projectMonitor, resolvedLang);
    out.autoArchive = normalizeAutoArchive(input.autoArchive);
    return out;
  }

  function resetExpanded() {
    expanded = {};
    state.tasks.forEach(function (task) {
      if (task.subs.length) expanded[task.id] = true;
    });
  }

  /* ---------------- persistence ---------------- */

  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 80);
  }

  function flushSave() {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    persist();
  }

  function persist() {
    saveTimer = null;
    var json;
    try { json = JSON.stringify(state); } catch (err) { return; }
    if (document.body) {
      document.body.classList.toggle('has-host', !!HOST);
    }

    if (HOST) {
      HOST.postMessage('save:' + json);
    } else {
      try { localStorage.setItem(STORAGE_KEY, json); } catch (err) { }
    }
  }

  function post(message) {
    if (document.body) {
      document.body.classList.toggle('has-host', !!HOST);
    }

    if (HOST) {
      HOST.postMessage(message);
    }
  }

  /* ---------------- initialisation ---------------- */

  function init() {
    els.app = $('app');
    els.titlebar = $('titlebar');
    els.subtitle = $('subtitle');
    els.compactBtn = $('compactBtn');
    els.compactBar = $('compactBar');
    els.cbMain = $('cbMain');
    els.cbExpand = $('cbExpand');
    els.settingsBtn = $('settingsBtn');
    els.settings = $('settings');
    els.settingsBody = $('settingsBody');
    els.pinBtn = $('pinBtn');
    els.lockBtn = $('lockBtn');
    els.minBtn = $('minBtn');
    els.closeBtn = $('closeBtn');
    els.filters = $('filters');
    els.manageTagsBtn = $('manageTagsBtn');
    els.focusModeBtn = $('focusModeBtn');
    els.pinTodoSecBtn = $('pinTodoSecBtn');
    els.focusBar = $('focusBar');
    els.focusTagBadge = $('focusTagBadge');
    els.focusOpacityBtn = $('focusOpacityBtn');
    els.focusExitBtn = $('focusExitBtn');
    els.newTask = $('newTask');
    els.addTagBtn = $('addTagBtn');
    els.addImages = $('addImages');
    els.mainTabs = $('mainTabs');
    els.todoPane = $('todoPane');
    els.splitResizer = $('splitResizer');
    els.monitorsPanel = $('monitorsPanel');
    els.list = $('list');
    els.pnum = $('pnum');
    els.pbar = $('pbar');
    els.clearDone = $('clearDone');
    els.lockNoteText = $('lockNoteText');
    els.historyBtn = $('historyBtn');
    els.history = $('history');
    els.histSub = $('histSub');
    els.histMonthLabel = $('histMonthLabel');
    els.histNext = $('histNext');
    els.histToday = $('histToday');
    els.histTabs = $('histTabs');
    els.histBody = $('histBody');
    els.toast = $('toast');
    els.popover = $('popover');
    els.imageViewer = $('imageViewer');
    els.imageViewerImg = $('imageViewerImg');
    els.imageViewerClose = $('imageViewerClose');
    els.confirmDelete = $('confirmDelete');
    els.confirmCancel = $('confirmCancel');
    els.confirmOk = $('confirmOk');
    els.onboardingOverlay = $('onboardingOverlay');
    els.downloadFrame = $('downloadFrame');

    bindEvents();
    lastObservedDate = todayIso();
    startRolloverWatcher();

    if (document.body) {
      document.body.classList.toggle('has-host', !!HOST);
    }

    if (HOST) {
      HOST.addEventListener('message', onHostMessage);
      state = defaultState();
      resetExpanded();
      renderAll();
      HOST.postMessage('ready');
    } else {
      loadFromLocal();
      resetExpanded();
      renderAll();
      maybeOpenOnboarding();
      maybeScheduleBootUpdateCheck();
    }
  }

  function loadFromLocal() {
    if (DEMO) {
      var qLang = params.get('lang');
      var demoLang = (qLang === 'en' || qLang === 'zh') ? qLang : detectSystemLang();
      state = normalize(demoData(demoLang));
      state.locked = params.get('locked') === '1';
      syncGoalRollover();
      lastObservedDate = todayIso();
      return;
    }
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = normalize(JSON.parse(raw));
    } catch (err) { }
    var goalRolled = syncGoalRollover();
    var aaRes = syncAutoArchive();
    if (goalRolled || aaRes.changed) {
      save();
    }
    if (aaRes.count > 0) {
      notifyAutoArchiveToast(aaRes);
    }
    lastObservedDate = todayIso();
  }

  function onHostMessage(event) {
    var message = event.data;
    if (typeof message !== 'string') return;

    if (message.indexOf('state:') === 0) {
      var raw = message.slice(6);
      var parsed = null;
      if (raw !== 'null') {
        try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
      }
      state = normalize(parsed);
      if (focusMode) exitFocusMode(true);
      var rolledFromHost = syncGoalRollover();
      var aaRes = syncAutoArchive();
      lastObservedDate = todayIso();
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = null;
      closeImageViewer();
      closeDeleteConfirm();
      pendingNewImages = [];
      renderAddImages();
      resetExpanded();
      editor = null;
      editingSub = null;
      addingSubFor = null;
      closePopover();
      renderAll();
      if (aaRes.count > 0) {
        notifyAutoArchiveToast(aaRes);
      }
      var needSchemaInit = (parsed === null) ||
        (parsed && typeof parsed === 'object' && (!parsed.lang || !parsed.goalMonitor || !parsed.trackerMonitor || !parsed.autoArchive));
      if (rolledFromHost || aaRes.changed || needSchemaInit) {
        save();
      }
      maybeOpenOnboarding();
      maybeScheduleBootUpdateCheck();
    } else if (message.indexOf('topmost:') === 0) {
      topmost = message.slice(8) === '1';
      renderPin();
    } else if (message.indexOf('hotkey:') === 0) {
      var nextHotkey = message.slice(7);
      if (nextHotkey !== hotkeyLabel) {
        hotkeyLabel = nextHotkey;
        renderAll();
      } else {
        renderLock();
        renderHotkey();
      }
    } else if (message === 'hotkey-lock') {
      toggleLock();
    } else if (message === 'compact:off') {
      forceExpand();
    } else if (message.indexOf('image-picked|') === 0) {
      handleImagePicked(message);
    } else if (message.indexOf('image-pasted-new|') === 0) {
      handlePastedNew(message);
    } else if (message.indexOf('image-error|') === 0) {
      showToast(message.slice(12) || t('toastImgAddFail'));
    } else if (message.indexOf('images-pruned|') === 0) {
      var pruned = parseInt(message.slice(14), 10);
      showToast(pruned > 0 ? t('toastImgPruned', { n: pruned }) : t('toastImgPruneNone'));
    } else if (message.indexOf('datadir-pending|') === 0) {
      dataDirPending = message.slice(16);
      if (settingsOpen) renderSettings();
      showToast(t('setDataPendingToast'));
    } else if (message.indexOf('datadir:') === 0) {
      dataDir = message.slice(8);
      if (settingsOpen) renderSettings();
    } else if (message.indexOf('datadir-error|') === 0) {
      showToast(message.slice(14) || t('setDataDirErr'));
    } else if (message === 'export-request') {
      post('export:' + JSON.stringify(state));
    } else if (message.indexOf('host-caps:') === 0) {
      var caps = null;
      try { caps = JSON.parse(message.slice(10)); } catch (err) { caps = null; }
      if (caps && typeof caps === 'object') {
        hostCaps.resize = caps.resize === true;
        hostCaps.opacity = caps.opacity === true;
        if (typeof caps.minW === 'number') hostCaps.minW = caps.minW;
        if (typeof caps.minH === 'number') hostCaps.minH = caps.minH;
        if (typeof caps.maxW === 'number') hostCaps.maxW = caps.maxW;
        if (typeof caps.maxH === 'number') hostCaps.maxH = caps.maxH;
        if (document.body) {
          document.body.classList.toggle('can-resize', !!hostCaps.resize);
        }
      }
    }
  }

  function handleImagePicked(message) {
    var rest = message.slice(13);
    var sep = rest.indexOf('|');
    if (sep < 0) return;
    var taskId = rest.slice(0, sep);
    var payload = rest.slice(sep + 1);
    var info = null;
    try { info = JSON.parse(payload); } catch (err) { info = null; }
    if (!info || typeof info.file !== 'string') return;
    var task = taskById(taskId);
    if (!task) {
      post('delete-image:' + info.file);
      showToast(t('toastTaskMissing'));
      return;
    }
    if (!Array.isArray(task.images)) task.images = [];
    if (!task.images.some(function (img) { return img.file === info.file; }) && task.images.length < 30) {
      task.images.push({
        id: info.id || ('img' + Date.now()),
        file: info.file,
        name: info.name || '',
        w: info.w || 0,
        h: info.h || 0
      });
    }
    save();
    renderAll();
    if (editor && editor.taskId === taskId) {
      var editInput = $('editTitle');
      if (editInput) editInput.focus();
    }
    showToast(t('toastImgAdded'));
  }

  function clipboardHasImage(event) {
    var clipboard = event.clipboardData;
    if (!clipboard) return false;
    if (clipboard.items) {
      for (var i = 0; i < clipboard.items.length; i++) {
        if (clipboard.items[i].type && clipboard.items[i].type.indexOf('image/') === 0) return true;
      }
    }
    if (clipboard.files) {
      for (var j = 0; j < clipboard.files.length; j++) {
        if (clipboard.files[j].type && clipboard.files[j].type.indexOf('image/') === 0) return true;
      }
    }
    return false;
  }

  function onPaste(event) {
    var target = event.target;
    var targetId = null;
    if (target && target.id === 'newTask') targetId = '__new__';
    else if (target && target.id === 'editTitle' && editor) targetId = editor.taskId;
    else return;
    if (!clipboardHasImage(event)) return;
    event.preventDefault();
    if (!HOST) {
      showToast(t('toastPasteNeedDesktop'));
      return;
    }
    if (targetId === '__new__' && pendingNewImages.length >= 10) {
      showToast(t('toastImgPastedMax'));
      return;
    }
    post('paste-image:' + targetId);
    showToast(t('toastImgReading'));
  }

  function renderAddImages() {
    if (!els.addImages) return;
    if (!pendingNewImages.length) {
      els.addImages.innerHTML = '';
      els.addImages.classList.remove('show');
      return;
    }
    var html = '<div class="add-img-note">' + esc(t('imgPendingNote', { n: pendingNewImages.length })) +
      '</div><div class="add-img-list">';
    pendingNewImages.forEach(function (img, index) {
      html += '<div class="thumb pending-thumb" data-pending-view="' + esc(img.file) + '" data-pending-index="' + index + '" draggable="true" title="' + esc(t('imgView') + t('imgViewSortable')) + '">' +
        '<img src="' + imageUrl(img.file) + '" alt="' + esc(t('imgPendingAlt')) + '" loading="lazy" draggable="false">' +
        '<button class="thumb-del" data-pending-del="' + esc(img.file) + '" title="' + esc(t('imgPendingDel')) + '">' + ICONS.close + '</button>' +
        '</div>';
    });
    els.addImages.innerHTML = html + '</div>';
    els.addImages.classList.add('show');
  }

  function onAddImagesClick(event) {
    var remove = event.target.closest('[data-pending-del]');
    if (remove) {
      var file = remove.getAttribute('data-pending-del');
      pendingNewImages = pendingNewImages.filter(function (img) { return img.file !== file; });
      renderAddImages();
      post('delete-image:' + file);
      return;
    }
    var view = event.target.closest('[data-pending-view]');
    if (view) {
      if (Date.now() < suppressThumbClickUntil) return;
      openImageViewer(view.getAttribute('data-pending-view'));
    }
  }

  function clearPendingNewImages(removeFiles) {
    if (removeFiles) {
      pendingNewImages.forEach(function (img) { post('delete-image:' + img.file); });
    }
    pendingNewImages = [];
    renderAddImages();
  }

  function handlePastedNew(message) {
    var payload = message.slice(17);
    var info = null;
    try { info = JSON.parse(payload); } catch (err) { info = null; }
    if (!info || typeof info.file !== 'string') return;
    if (pendingNewImages.length >= 10) return;
    if (!pendingNewImages.some(function (img) { return img.file === info.file; })) {
      pendingNewImages.push({
        id: info.id || ('img' + Date.now()),
        file: info.file,
        name: info.name || t('toastImgPastedName'),
        w: info.w || 0,
        h: info.h || 0
      });
    }
    renderAddImages();
    showToast(t('toastImgPastedNew'));
  }

  /* ---------------- demo data ---------------- */

  function demoData(lang) {
    var targetLang = (lang === 'en' || lang === 'zh') ? lang : curLang();
    if (targetLang === 'en') {
      return {
        lang: 'en',
        tags: defaultTagsForLang('en'),
        tasks: [
          {
            id: 'demo1', title: 'Finish Q3 roadmap outline', done: false, tags: ['work'], due: isoOffset(0),
            subs: [
              { id: 'demo1s1', title: 'Compile Q2 metrics', done: true },
              { id: 'demo1s2', title: 'Draft next-quarter goals', done: false }
            ]
          },
          { id: 'demo2', title: 'Book dentist appointment', done: false, tags: ['life'], due: isoOffset(2), subs: [] },
          {
            id: 'demo3', title: 'Read Deep Work Chapter 3', done: false, tags: ['study'], due: '',
            subs: [{ id: 'demo3s1', title: 'Write chapter summary notes', done: false }]
          },
          { id: 'demo4', title: 'Pick birthday gift for Mom', done: false, tags: ['life'], due: isoOffset(3), subs: [] },
          { id: 'demo5', title: 'Refresh portfolio homepage', done: false, tags: ['study'], due: isoOffset(6), subs: [] },
          { id: 'demo6', title: 'Reply to client emails', done: true, tags: ['work'], due: '', subs: [] },
          { id: 'demo7', title: 'Send weekly standup notes', done: true, tags: ['work'], due: '', subs: [] }
        ],
        filter: 'all',
        locked: false,
        showDone: true,
        addTag: 'work'
      };
    }
    return {
      lang: 'zh',
      tags: defaultTagsForLang('zh'),
      tasks: [
        {
          id: 'demo1', title: '完成 Q3 汇报大纲', done: false, tags: ['work'], due: isoOffset(0),
          subs: [
            { id: 'demo1s1', title: '整理 Q2 业务数据', done: true },
            { id: 'demo1s2', title: '写结论与下季度建议', done: false }
          ]
        },
        { id: 'demo2', title: '预约牙医复诊', done: false, tags: ['life'], due: isoOffset(2), subs: [] },
        {
          id: 'demo3', title: '读完《深度工作》第 3 章', done: false, tags: ['study'], due: '',
          subs: [{ id: 'demo3s1', title: '做读书笔记', done: false }]
        },
        { id: 'demo4', title: '给妈妈挑生日礼物', done: false, tags: ['life'], due: isoOffset(3), subs: [] },
        { id: 'demo5', title: '更新作品集首页', done: false, tags: ['study'], due: isoOffset(6), subs: [] },
        { id: 'demo6', title: '回复客户邮件', done: true, tags: ['work'], due: '', subs: [] },
        { id: 'demo7', title: '整理周会纪要发群', done: true, tags: ['work'], due: '', subs: [] }
      ],
      filter: 'all',
      locked: false,
      showDone: true,
      addTag: 'work'
    };
  }

  /* ---------------- events ---------------- */

  function bindEvents() {
    els.titlebar.addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button') || event.target.closest('input')) return;
      post('drag');
    });

    els.compactBtn.addEventListener('click', enterCompact);
    els.cbExpand.addEventListener('click', exitCompact);
    els.compactBar.addEventListener('click', function (event) {
      var cbBtn = event.target.closest('[data-cb-action]');
      if (!cbBtn) return;
      event.stopPropagation();
      var cbAct = cbBtn.getAttribute('data-cb-action');
      var cbId = cbBtn.getAttribute('data-id');
      if (cbAct === 'goal-inc' && cbId) {
        executeMonitorAction('goal-inc', cbId, cbBtn);
      } else if (cbAct === 'todo-toggle' && cbId) {
        toggleTask(cbId);
      }
    });
    els.compactBar.addEventListener('wheel', function (event) {
      if (!els.cbMain) return;
      var strip = event.target.closest('.cb-strip') || els.cbMain.querySelector('.cb-strip');
      if (!strip || strip.scrollWidth <= strip.clientWidth) return;
      if (Math.abs(event.deltaY) >= Math.abs(event.deltaX) && event.deltaY !== 0) {
        strip.scrollLeft += event.deltaY;
        updateCompactStripFade(strip);
        event.preventDefault();
      }
    }, { passive: false });
    els.compactBar.addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button')) return;
      post('drag');
    });
    els.compactBar.addEventListener('dblclick', function (event) {
      if (event.target.closest('button')) return;
      exitCompact();
    });
    window.addEventListener('resize', function () {
      if (!compactMode || !els.cbMain) return;
      var strip = els.cbMain.querySelector('.cb-strip');
      if (strip) updateCompactStripFade(strip);
    });
    if (els.app) {
      els.app.addEventListener('click', function (event) {
        var secPinBtn = event.target.closest('[data-pin-sec]');
        if (secPinBtn) {
          event.stopPropagation();
          toggleCompactPin(secPinBtn.getAttribute('data-pin-sec'));
        }
      });
    }

    document.addEventListener('mousedown', function (event) {
      if (event.button !== 0 || !hostCaps.resize) return;
      var edge = event.target.closest('[data-resize-edge]');
      if (!edge) return;
      event.preventDefault();
      event.stopPropagation();
      post('resize-edge:' + edge.getAttribute('data-resize-edge'));
    });

    els.settingsBtn.addEventListener('click', openSettings);
    $('settingsBack').addEventListener('click', closeSettings);
    $('settingsClose').addEventListener('click', closeSettings);
    els.settingsBody.addEventListener('click', onSettingsClick);
    els.settingsBody.addEventListener('change', onSettingsChange);

    els.pinBtn.addEventListener('click', function () {
      topmost = !topmost;
      renderPin();
      post('topmost:' + (topmost ? '1' : '0'));
    });

    els.lockBtn.addEventListener('click', function () {
      toggleLock();
    });

    els.minBtn.addEventListener('click', function () {
      post('min');
    });

    els.closeBtn.addEventListener('click', function () {
      if (state.closeAction === 'exit') post('close');
      else post('min');
    });

    els.newTask.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addTask();
      } else if (event.key === 'Escape' && pendingNewImages.length) {
        event.preventDefault();
        clearPendingNewImages();
        showToast(t('toastImgPastedCancel'));
      }
    });

    document.addEventListener('paste', onPaste);
    els.addImages.addEventListener('click', onAddImagesClick);
    [els.list, els.addImages].forEach(function (container) {
      container.addEventListener('dragstart', onImageDragStart);
      container.addEventListener('dragover', onImageDragOver);
      container.addEventListener('dragleave', onImageDragLeave);
      container.addEventListener('drop', onImageDrop);
      container.addEventListener('dragend', onImageDragEnd);
    });

    els.addTagBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      if (isPopoverOpen() && popoverAnchorKey === 'addTag') {
        closePopover();
        return;
      }
      openPopover(addTagPickerHtml(), els.addTagBtn, 'addTag');
    });

    if (els.mainTabs) {
      els.mainTabs.addEventListener('click', function (event) {
        var tabBtn = event.target.closest('[data-main-tab]');
        if (!tabBtn) return;
        var nextTab = tabBtn.getAttribute('data-main-tab') === 'monitor' ? 'monitor' : 'todo';
        if (state.layoutMode !== 'tabs' || state.activeTab === nextTab) return;
        state.activeTab = nextTab;
        closePopover();
        save();
        renderLayout();
        if (nextTab === 'monitor') renderMonitors();
      });
    }

    if (els.splitResizer) {
      els.splitResizer.addEventListener('mousedown', startSplitResize);
      els.splitResizer.addEventListener('dblclick', function (event) {
        event.preventDefault();
        state.splitRatio = DEFAULT_SPLIT_RATIO;
        applySplitRatio();
        save();
      });
    }

    els.filters.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (chip) {
        setFilter(chip.getAttribute('data-filter'));
        return;
      }
    });

    els.manageTagsBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      if (isPopoverOpen() && popoverAnchorKey === 'tagManager') {
        closePopover();
        return;
      }
      openTagManager();
    });

    if (els.focusModeBtn) {
      els.focusModeBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        enterFocusMode();
      });
    }
    if (els.focusBar) {
      els.focusBar.addEventListener('mousedown', function (event) {
        if (event.button !== 0) return;
        if (event.target.closest('button')) return;
        post('drag');
      });
    }
    if (els.focusOpacityBtn) {
      els.focusOpacityBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        toggleFocusOpacity();
      });
    }
    if (els.focusExitBtn) {
      els.focusExitBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        exitFocusMode();
      });
    }

    els.filters.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        els.filters.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    }, { passive: false });

    els.list.addEventListener('click', onListClick);
    els.list.addEventListener('dblclick', onListDoubleClick);
    els.list.addEventListener('input', onListInput);
    els.list.addEventListener('keydown', onListKeyDown);
    els.list.addEventListener('focusout', onListFocusOut);

    els.historyBtn.addEventListener('click', function () {
      openHistory();
    });

    $('histBack').addEventListener('click', closeHistory);
    $('histClose').addEventListener('click', closeHistory);
    $('histPrev').addEventListener('click', function () {
      if (histTab === 'week') changeHistWeek(-1);
      else changeHistMonth(-1);
    });
    $('histNext').addEventListener('click', function () {
      if (histTab === 'week') changeHistWeek(1);
      else changeHistMonth(1);
    });
    $('histToday').addEventListener('click', gotoHistToday);
    document.querySelector('.hist-head').addEventListener('mousedown', function (event) {
      if (event.button !== 0) return;
      if (event.target.closest('button') || event.target.closest('input')) return;
      post('drag');
    });
    els.histTabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-htab]');
      if (!tab) return;
      histTab = tab.getAttribute('data-htab');
      if (histTab === 'week') ensureWeekStart();
      renderHistory();
    });
    els.histBody.addEventListener('click', onHistoryClick);

    els.clearDone.addEventListener('click', archiveCompleted);

    els.popover.addEventListener('click', onPopoverClick);
    els.popover.addEventListener('input', onPopoverInput);
    els.popover.addEventListener('change', onPopoverChange);
    els.popover.addEventListener('keydown', onPopoverKeyDown);

    els.imageViewerClose.addEventListener('click', closeImageViewer);
    els.imageViewer.addEventListener('click', function (event) {
      if (event.target === els.imageViewer) closeImageViewer();
    });
    els.confirmCancel.addEventListener('click', closeDeleteConfirm);
    els.confirmOk.addEventListener('click', function () {
      if (!pendingDeleteImage) {
        closeDeleteConfirm();
        return;
      }
      var target = pendingDeleteImage;
      closeDeleteConfirm();
      deleteTaskImage(target.taskId, target.file);
    });
    els.confirmDelete.addEventListener('click', function (event) {
      if (event.target === els.confirmDelete) closeDeleteConfirm();
    });

    document.addEventListener('mousedown', function (event) {
      if (!isPopoverOpen()) return;
      if (els.popover.contains(event.target)) return;
      if (event.target.closest('[data-popover-anchor]')) return;
      closePopover();
    });

    if (els.monitorsPanel) {
      els.monitorsPanel.addEventListener('click', onMonitorsClick);
      els.monitorsPanel.addEventListener('input', onMonitorsInput);
      els.monitorsPanel.addEventListener('change', onMonitorsInput);
      els.monitorsPanel.addEventListener('keydown', onMonitorsKeyDown);
    }

    if (els.onboardingOverlay) {
      els.onboardingOverlay.addEventListener('click', onOnboardingClick);
    }

    document.addEventListener('keydown', onDocumentKeyDown);
    window.addEventListener('beforeunload', flushSave);
    window.addEventListener('focus', checkDateTick);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushSave();
      else if (document.visibilityState === 'visible') checkDateTick();
    });
  }

  function onDocumentKeyDown(event) {
    var ctrl = event.ctrlKey || event.metaKey;
    if (event.key === 'Escape' && confirmOpen) {
      closeDeleteConfirm();
      return;
    }
    if (event.key === 'Escape' && imageViewerOpen) {
      closeImageViewer();
      return;
    }
    if (event.key === 'Escape' && onboardingOpen) {
      skipOnboarding();
      return;
    }
    if (event.key === 'Escape' && settingsOpen) {
      closeSettings();
      return;
    }
    if (event.key === 'Escape' && historyOpen) {
      closeHistory();
      return;
    }
    if (event.key === 'Escape' && isPopoverOpen()) {
      closePopover();
      return;
    }
    if (event.key === 'Escape' && focusMode) {
      exitFocusMode();
      return;
    }
    if (ctrl && !event.altKey && event.key.toLowerCase() === 'l') {
      if (focusMode) return;
      event.preventDefault();
      toggleLock();
      return;
    }
    if (onboardingOpen || settingsOpen || historyOpen || compactMode || focusMode) return;
    if (ctrl && !event.altKey && event.key.toLowerCase() === 'n') {
      if (!state.locked) {
        event.preventDefault();
        if (state.layoutMode === 'tabs' && state.activeTab === 'monitor') {
          state.activeTab = 'todo';
          save();
          renderLayout();
        }
        els.newTask.focus();
      }
      return;
    }
    if (event.key === 'Escape') {
      if (isPopoverOpen()) { closePopover(); return; }
      if (monGoalEditor || monTrkEditor || monTitleEditor) {
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
        renderMonitors();
        return;
      }
      if (editor) { editor = null; renderList(); return; }
      if (editingSub) { editingSub = null; renderList(); return; }
      if (addingSubFor) { addingSubFor = null; renderList(); return; }
    }
  }

  function onListClick(event) {
    var imageDelete = event.target.closest('[data-img-del]');
    if (imageDelete) {
      event.stopPropagation();
      var delTaskEl = imageDelete.closest('.task');
      if (delTaskEl) openDeleteConfirm(delTaskEl.getAttribute('data-id'), imageDelete.getAttribute('data-img-del'));
      return;
    }
    var imageView = event.target.closest('[data-img-view]');
    if (imageView) {
      if (Date.now() < suppressThumbClickUntil) return;
      openImageViewer(imageView.getAttribute('data-img-view'));
      return;
    }
    var actionEl = event.target.closest('[data-act]');
    if (!actionEl) return;
    var action = actionEl.getAttribute('data-act');
    var taskEl = actionEl.closest('.task');
    var subsEl = actionEl.closest('.subs');
    var taskId = taskEl ? taskEl.getAttribute('data-id') : (subsEl ? subsEl.getAttribute('data-task') : null);
    var subEl = actionEl.closest('.subtask');
    var subId = subEl ? subEl.getAttribute('data-sub') : null;

    switch (action) {
      case 'image':
        if (!HOST) {
          showToast(t('toastImgNeedDesktop'));
        } else {
          post('pick-image:' + taskId);
        }
        break;
      case 'toggle':
        toggleTask(taskId);
        break;
      case 'expand':
        toggleExpand(taskId);
        break;
      case 'edit':
        openEditor(taskId);
        break;
      case 'archive':
        archiveTask(taskId);
        break;
      case 'delete':
        deleteTask(taskId);
        break;
      case 'addsub':
        expanded[taskId] = true;
        addingSubFor = taskId;
        renderList();
        focusElement('newSub');
        break;
      case 'subtoggle':
        toggleSub(taskId, subId);
        break;
      case 'collapsesubs':
        expanded[taskId] = false;
        addingSubFor = null;
        editingSub = null;
        renderList();
        break;
      case 'subedit':
        startSubEdit(taskId, subId);
        break;
      case 'subdelete':
        deleteSub(taskId, subId);
        break;
      case 'edit-tag':
        toggleEditorTag(actionEl.getAttribute('data-tag'));
        break;
      case 'editor-save':
        saveEditor();
        break;
      case 'editor-cancel':
        editor = null;
        renderList();
        break;
      case 'toggle-done-group':
        state.showDone = !state.showDone;
        save();
        renderList();
        break;
      case 'show-all':
        setFilter('all');
        break;
      case 'history':
        openHistory();
        break;
      case 'unlock':
        toggleLock();
        break;
      case 'exit-focus':
        exitFocusMode();
        break;
      case 'focus-add':
        els.newTask.focus();
        break;
      case 'none':
      default:
        break;
    }
  }

  function onListDoubleClick(event) {
    if (state.locked || focusMode) return;
    var taskEl = event.target.closest('.task');
    if (taskEl && event.target.closest('.t')) {
      openEditor(taskEl.getAttribute('data-id'));
      return;
    }
    var subEl = event.target.closest('.subtask');
    if (subEl) {
      var subsEl = subEl.closest('.subs');
      if (subsEl) startSubEdit(subsEl.getAttribute('data-task'), subEl.getAttribute('data-sub'));
    }
  }

  function onListInput(event) {
    if (!editor) return;
    if (event.target.id === 'editTitle') editor.title = event.target.value;
    else if (event.target.id === 'editDue') editor.due = event.target.value;
  }

  function onListKeyDown(event) {
    if (event.target.id === 'newSub') {
      if (event.key === 'Enter') {
        event.preventDefault();
        addSub(event.target.value);
      } else if (event.key === 'Escape') {
        addingSubFor = null;
        renderList();
      }
      return;
    }
    if (event.target.id === 'subEdit') {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitSubEdit(event.target.value);
      } else if (event.key === 'Escape') {
        editingSub = null;
        renderList();
      }
      return;
    }
    if (event.target.id === 'editTitle') {
      if (event.key === 'Enter') {
        event.preventDefault();
        saveEditor();
      } else if (event.key === 'Escape') {
        editor = null;
        renderList();
      }
    }
  }

  function onListFocusOut(event) {
    if (event.target.id === 'subEdit' && editingSub) {
      commitSubEdit(event.target.value);
    }
  }

  /* ---------------- rendering ---------------- */

  function renderAll() {
    document.body.classList.toggle('locked', !!state.locked);
    els.app.classList.toggle('locked', !!state.locked);
    document.body.classList.toggle('focus-mode', !!focusMode);
    document.body.classList.toggle('focus-translucent', !!(focusMode && focusTranslucent));
    applyStaticI18n();
    if (els.closeBtn) {
      els.closeBtn.title = state.closeAction === 'exit' ? t('closeExit') : t('closeTray');
    }
    applyTheme();
    applyFontLevel();
    renderLayout();
    renderHeader();
    renderFocusBar();
    renderLock();
    renderPin();
    renderHotkey();
    renderFilters();
    renderAddTag();
    renderMonitors();
    renderList();
    renderFooter();
    renderCompactPinButtons();
    if (compactMode) renderCompact();
    if (historyOpen) renderHistory();
    if (settingsOpen) renderSettings();
    if (onboardingOpen) renderOnboarding();
  }

  function clampFocusOpacity(val) {
    var num = typeof val === 'number' ? val : parseFloat(val);
    if (typeof num !== 'number' || isNaN(num) || !isFinite(num)) return DEFAULT_FOCUS_OPACITY;
    if (num < 0.4) num = 0.4;
    if (num > 0.95) num = 0.95;
    return Math.round(num * 100) / 100;
  }

  function focusOpacityPct(val) {
    return Math.round(clampFocusOpacity(val) * 100);
  }

  function syncFocusPreviewOpacity() {
    if (!els.app || !els.app.style) return;
    if (focusMode && focusTranslucent && !HOST) {
      if (els.app.style.setProperty) {
        els.app.style.setProperty('--focus-preview-opacity', clampFocusOpacity(state.focusOpacity).toFixed(2));
      }
    } else if (els.app.style.removeProperty) {
      els.app.style.removeProperty('--focus-preview-opacity');
    }
  }

  function renderFocusBar() {
    if (!els.focusBar) return;
    els.focusBar.setAttribute('aria-hidden', focusMode ? 'false' : 'true');
    syncFocusPreviewOpacity();
    if (!focusMode) return;
    var filter = state.filter || 'all';
    var tag = filter !== 'all' ? tagById(filter) : null;
    if (filter !== 'all' && !tag) filter = 'all';
    var activeCount = mainTasks().filter(function (task) {
      return !task.done && (filter === 'all' || task.tags.indexOf(filter) >= 0);
    }).length;
    if (els.focusTagBadge) {
      var dotCls = tag ? ('c-' + (COLORS.indexOf(tag.color) >= 0 ? tag.color : 'blue')) : 'all';
      var label = tag ? tag.name : t('focusAllTag');
      els.focusTagBadge.innerHTML =
        '<span class="bt-focus-dot ' + dotCls + '"></span>' +
        '<span class="bt-focus-name">' + esc(label) + '</span>' +
        '<span class="bt-focus-count">' + activeCount + '</span>';
    }
    if (els.focusOpacityBtn) {
      var pct = focusOpacityPct(state.focusOpacity);
      els.focusOpacityBtn.classList.toggle('is-on', !!focusTranslucent);
      els.focusOpacityBtn.setAttribute('aria-pressed', focusTranslucent ? 'true' : 'false');
      els.focusOpacityBtn.setAttribute('title', focusTranslucent ? t('focusOpacityAdjustTip') : t('focusOpacityTip'));
      els.focusOpacityBtn.innerHTML = ICONS.opacity + '<span>' + esc(focusTranslucent ? (pct + '%') : t('focusOpacity')) + '</span>';
    }
    if (els.focusExitBtn) {
      els.focusExitBtn.setAttribute('title', t('focusExitTip'));
      els.focusExitBtn.innerHTML = ICONS.exitFocus + '<span>' + esc(t('focusExit')) + '</span>';
    }
  }

  function focusOpacityPopoverHtml() {
    var pct = focusOpacityPct(state.focusOpacity);
    return '<div class="pop-head">' + esc(t('focusOpacityPopHead')) + '</div>' +
      '<div class="bt-op-pop">' +
        '<div class="bt-op-row">' +
          '<input type="range" class="bt-op-range" id="focusOpacityRange" min="40" max="95" step="1" value="' + pct + '" aria-label="' + esc(t('focusOpacityPopHead')) + '">' +
          '<span class="bt-op-val" id="focusOpacityVal">' + pct + '%</span>' +
        '</div>' +
        '<div class="pop-sep"></div>' +
        '<button type="button" class="pop-opt" data-focus-opaque="1">' +
          ICONS.opacity + '<span>' + esc(t('focusOpacityRestore')) + '</span>' +
        '</button>' +
      '</div>';
  }

  function enterFocusMode() {
    if (focusMode) return;
    if (compactMode) forceExpand();
    closePopover();
    closeSettings();
    closeHistory();
    if (onboardingOpen) closeOnboarding(false);
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
    editor = null;
    editingSub = null;
    addingSubFor = null;
    focusMode = true;
    focusTranslucent = false;
    renderAll();
    if (els.list) els.list.scrollTop = 0;
  }

  function exitFocusMode(silent) {
    if (!focusMode) return;
    if (popoverAnchorKey === 'focusOpacity') closePopover();
    focusMode = false;
    focusTranslucent = false;
    if (document.body) {
      document.body.classList.remove('focus-mode');
      document.body.classList.remove('focus-translucent');
    }
    if (els.focusBar) {
      els.focusBar.setAttribute('aria-hidden', 'true');
    }
    syncFocusPreviewOpacity();
    post('opacity:1.0');
    if (!silent) {
      renderAll();
    }
  }

  function disableFocusOpacity() {
    if (!focusMode) return;
    focusTranslucent = false;
    if (document.body) {
      document.body.classList.remove('focus-translucent');
    }
    if (popoverAnchorKey === 'focusOpacity') closePopover();
    renderFocusBar();
    post('opacity:1.0');
  }

  function toggleFocusOpacity() {
    if (!focusMode) return;
    if (!focusTranslucent) {
      focusTranslucent = true;
      state.focusOpacity = clampFocusOpacity(state.focusOpacity);
      if (document.body) {
        document.body.classList.add('focus-translucent');
      }
      renderFocusBar();
      post('opacity:' + state.focusOpacity.toFixed(2));
      return;
    }
    if (isPopoverOpen() && popoverAnchorKey === 'focusOpacity') {
      closePopover();
      return;
    }
    if (els.focusOpacityBtn) {
      openPopover(focusOpacityPopoverHtml(), els.focusOpacityBtn, 'focusOpacity');
    }
  }

  function applyTheme() {
    var theme = THEME_MODES.indexOf(state.theme) >= 0 ? state.theme : 'sky';
    if (document.body) {
      document.body.setAttribute('data-theme', theme);
    }
  }

  function applySplitRatio() {
    if (!els.monitorsPanel) return;
    var ratio = typeof state.splitRatio === 'number' && !isNaN(state.splitRatio) ? state.splitRatio : DEFAULT_SPLIT_RATIO;
    ratio = Math.max(0.25, Math.min(0.72, ratio));
    els.monitorsPanel.style.setProperty('--mon-split-pct', (ratio * 100).toFixed(1) + '%');
  }

  function stopSplitResize() {
    if (!splitDragState) return;
    window.removeEventListener('mousemove', onSplitResizeMove);
    window.removeEventListener('mouseup', onSplitResizeUp);
    window.removeEventListener('blur', onSplitResizeUp);
    if (document.body) document.body.classList.remove('is-resizing');
    splitDragState = null;
  }

  function onSplitResizeMove(event) {
    if (!splitDragState || !els.monitorsPanel) return;
    var availH = splitDragState.availH;
    if (availH <= 0) return;
    var monH = splitDragState.bottomBound - event.clientY;
    var rawRatio = monH / availH;
    var minByMon = Math.min(0.72, 110 / availH);
    var maxByTodo = Math.max(0.25, (availH - 110) / availH);
    var low = Math.max(0.25, minByMon);
    var high = Math.min(0.72, maxByTodo);
    if (low > high) low = high = DEFAULT_SPLIT_RATIO;
    var clamped = Math.max(low, Math.min(high, rawRatio));
    clamped = Math.round(clamped * 1000) / 1000;
    state.splitRatio = clamped;
    applySplitRatio();
  }

  function onSplitResizeUp() {
    if (!splitDragState) return;
    stopSplitResize();
    save();
  }

  function startSplitResize(event) {
    if (event.button !== 0 || !els.todoPane || !els.monitorsPanel || !els.splitResizer || els.splitResizer.hidden) return;
    event.preventDefault();
    stopSplitResize();
    var todoRect = els.todoPane.getBoundingClientRect();
    var monRect = els.monitorsPanel.getBoundingClientRect();
    var resizerH = els.splitResizer.offsetHeight || 9;
    var availH = monRect.bottom - todoRect.top - resizerH;
    if (availH < 240) return;
    splitDragState = {
      availH: availH,
      bottomBound: monRect.bottom
    };
    if (document.body) document.body.classList.add('is-resizing');
    window.addEventListener('mousemove', onSplitResizeMove);
    window.addEventListener('mouseup', onSplitResizeUp);
    window.addEventListener('blur', onSplitResizeUp);
  }

  function renderMainTabs() {
    if (!els.mainTabs) return;
    var isTabs = state.layoutMode === 'tabs';
    els.mainTabs.hidden = !isTabs;
    els.mainTabs.setAttribute('aria-hidden', isTabs ? 'false' : 'true');

    var todoLeft = 0;
    mainTasks().forEach(function (task) {
      if (!task.done) todoLeft++;
    });

    var gmItems = (state.goalMonitor && Array.isArray(state.goalMonitor.items)) ? state.goalMonitor.items : [];
    var trkItems = (state.trackerMonitor && Array.isArray(state.trackerMonitor.items)) ? state.trackerMonitor.items : [];
    var activeTrkCount = 0;
    trkItems.forEach(function (item) {
      if (!item.archived) activeTrkCount++;
    });
    var monitorTotal = gmItems.length + activeTrkCount;
    var activeTab = state.activeTab === 'monitor' ? 'monitor' : 'todo';

    els.mainTabs.innerHTML =
      '<button type="button" role="tab" id="mainTabTodoBtn" class="bt-main-tab' + (activeTab === 'todo' ? ' on' : '') + '" data-main-tab="todo" aria-selected="' + (activeTab === 'todo' ? 'true' : 'false') + '">' +
        '<span class="bt-tab-label">' + esc(t('mainTabTodo')) + '</span>' +
        '<span class="bt-tab-count">(' + todoLeft + ')</span>' +
      '</button>' +
      '<button type="button" role="tab" id="mainTabMonitorBtn" class="bt-main-tab' + (activeTab === 'monitor' ? ' on' : '') + '" data-main-tab="monitor" aria-selected="' + (activeTab === 'monitor' ? 'true' : 'false') + '">' +
        '<span class="bt-tab-label">' + esc(t('mainTabMonitor')) + '</span>' +
        '<span class="bt-tab-count">(' + monitorTotal + ')</span>' +
      '</button>';
  }

  function renderLayout() {
    var layoutMode = state.layoutMode === 'tabs' ? 'tabs' : 'split';
    var activeTab = state.activeTab === 'monitor' ? 'monitor' : 'todo';
    var showResizer = layoutMode === 'split' && !state.monitorsCollapsed;

    if (document.body) {
      document.body.classList.toggle('layout-split', layoutMode === 'split');
      document.body.classList.toggle('layout-tabs', layoutMode === 'tabs');
      document.body.classList.toggle('tab-todo', layoutMode === 'tabs' && activeTab === 'todo');
      document.body.classList.toggle('tab-monitor', layoutMode === 'tabs' && activeTab === 'monitor');
    }
    if (els.todoPane) {
      els.todoPane.setAttribute('aria-hidden', (layoutMode === 'tabs' && activeTab === 'monitor') ? 'true' : 'false');
    }
    if (els.monitorsPanel) {
      els.monitorsPanel.setAttribute('aria-hidden', (layoutMode === 'tabs' && activeTab === 'todo') ? 'true' : 'false');
    }
    if (els.splitResizer) {
      els.splitResizer.hidden = !showResizer;
      els.splitResizer.setAttribute('aria-hidden', showResizer ? 'false' : 'true');
    }
    applySplitRatio();
    renderMainTabs();
  }

  function applyFontLevel() {
    document.body.classList.remove('font-small', 'font-normal', 'font-large', 'font-xlarge');
    var mode = state.fontSize || 'normal';
    document.body.classList.add('font-' + mode);
    if (HOST && mode !== lastFontMode) {
      lastFontMode = mode;
      post('fontmode:' + mode);
    }
  }

  function renderHeader() {
    els.subtitle.innerHTML = dateLabel();
  }

  function mainTasks() {
    return state.tasks.filter(function (task) { return !task.archived; });
  }

  function renderCompactPinButtons() {
    var activePin = COMPACT_PINS.indexOf(state.compactPin) >= 0 ? state.compactPin : '';
    var root = els.app || document;
    if (!root || !root.querySelectorAll) return;
    var btns = root.querySelectorAll('[data-pin-sec]');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var sec = btn.getAttribute('data-pin-sec');
      var pinned = activePin === sec;
      btn.classList.toggle('is-pinned', pinned);
      btn.setAttribute('aria-pressed', pinned ? 'true' : 'false');
      btn.setAttribute('title', pinned ? t('secUnpinTip') : t('secPinTip'));
    }
  }

  function toggleCompactPin(sec) {
    if (sec !== 'todo' && sec !== 'goals' && sec !== 'trackers') return;
    state.compactPin = (state.compactPin === sec) ? '' : sec;
    save();
    renderCompactPinButtons();
    if (compactMode) renderCompact();
  }

  function updateCompactStripFade(strip) {
    if (!strip) return;
    var overflow = strip.scrollWidth > strip.clientWidth + 2;
    strip.classList.toggle('fade-l', overflow && strip.scrollLeft > 2);
    strip.classList.toggle('fade-r', overflow && (strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2));
  }

  function renderCompact() {
    if (!els.cbMain) return;
    var prevStrip = els.cbMain.querySelector('.cb-strip');
    var prevScrollLeft = prevStrip ? prevStrip.scrollLeft : 0;
    var pin = COMPACT_PINS.indexOf(state.compactPin) >= 0 ? state.compactPin : '';
    if (els.compactBar) els.compactBar.classList.toggle('has-pin', !!pin);
    var html = '';

    if (pin === 'goals') {
      var gm = state.goalMonitor || defaultGoalMonitor();
      if (!gm.items.length) {
        html = '<div class="cb-empty">' + esc(t('cbPinGoalEmpty')) + '</div>';
      } else {
        html = '<div class="cb-strip" data-cb-strip="goals">' + gm.items.map(function (item) {
          var isDone = item.count >= item.target;
          var statText = item.count + '/' + item.target;
          var tipPlus = t('cbPinGoalPlusTip', { step: item.step || 1 });
          var itemTip = item.label + ' ' + statText + (item.unit ? item.unit : '');
          return '<div class="cb-pill cb-goal-pill' + (isDone ? ' is-done' : '') + '" title="' + esc(itemTip) + '">' +
            '<span class="bt-mon-dot c-' + (COLORS.indexOf(item.color) >= 0 ? item.color : 'blue') + '"></span>' +
            '<span class="cb-pill-name">' + esc(item.label) + '</span>' +
            '<span class="cb-pill-stat">' + statText + '</span>' +
            '<button type="button" class="cb-goal-plus" data-cb-action="goal-inc" data-id="' + esc(item.id) + '" title="' + esc(tipPlus) + '" aria-label="' + esc(tipPlus) + '">+</button>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else if (pin === 'trackers') {
      var trk = state.trackerMonitor || defaultTrackerMonitor();
      var today = todayIso();
      var activeTrk = trk.items.filter(function (item) { return !item.archived; });
      if (!activeTrk.length) {
        html = '<div class="cb-empty">' + esc(t('cbPinTrkEmpty')) + '</div>';
      } else {
        html = '<div class="cb-strip" data-cb-strip="trackers">' + activeTrk.map(function (item) {
          var isDown = item.mode === 'down';
          var isPaused = !isDown && item.status === 'paused';
          var pill = trackerPillInfo(item, today);
          return '<div class="cb-pill cb-trk-pill' + (isPaused ? ' is-paused' : '') + '" title="' + esc(item.name + ' · ' + pill.text) + '">' +
            '<span class="bt-mon-dot c-' + (COLORS.indexOf(item.color) >= 0 ? item.color : 'blue') + (isPaused ? ' is-paused' : '') + '"></span>' +
            '<span class="cb-pill-name">' + esc(item.name) + '</span>' +
            '<span class="bt-mon-day-pill' + pill.stateClass + '">' + esc(pill.text) + '</span>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else if (pin === 'todo') {
      var undone = mainTasks().filter(function (task) { return !task.done; });
      if (!undone.length) {
        html = '<div class="cb-empty is-done">' + ICONS.checkMini + '<span>' + esc(t('cbPinTodoDoneAll')) + '</span></div>';
      } else {
        var firstTask = undone[0];
        html = '<div class="cb-todo-bar">' +
          '<button type="button" class="cb-todo-check" data-cb-action="todo-toggle" data-id="' + esc(firstTask.id) + '" title="' + esc(t('cbPinTodoCheckTip')) + '" aria-label="' + esc(t('cbPinTodoCheckTip')) + '"></button>' +
          '<span class="cb-todo-title" title="' + esc(firstTask.title) + '">' + esc(firstTask.title) + '</span>' +
          '<span class="cb-todo-rem">' + esc(t('cbPinTodoLeft', { n: undone.length })) + '</span>' +
        '</div>';
      }
    } else {
      var tasks = mainTasks();
      var todo = 0;
      var done = 0;
      tasks.forEach(function (task) {
        if (task.done) done++;
        else todo++;
      });
      html = '<div class="cb-counts" id="cbCounts">' +
        '<span class="cb-item"><b id="cbTodo">' + todo + '</b><span>' + esc(t('cbTodo')) + '</span></span>' +
        '<span class="cb-sep"></span>' +
        '<span class="cb-item done"><b id="cbDone">' + done + '</b><span>' + esc(t('cbDone')) + '</span></span>' +
      '</div>';
    }

    els.cbMain.innerHTML = html;
    var nextStrip = els.cbMain.querySelector('.cb-strip');
    if (nextStrip) {
      if (prevScrollLeft > 0) nextStrip.scrollLeft = prevScrollLeft;
      nextStrip.addEventListener('scroll', function () {
        updateCompactStripFade(nextStrip);
      });
      requestAnimationFrame(function () {
        updateCompactStripFade(nextStrip);
      });
    }
  }

  function enterCompact() {
    if (compactMode) return;
    if (focusMode) exitFocusMode(true);
    closePopover();
    closeSettings();
    if (onboardingOpen) closeOnboarding(false);
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
    editor = null;
    editingSub = null;
    addingSubFor = null;
    compactMode = true;
    document.body.classList.add('compact');
    renderCompact();
    post('compact');
  }

  function exitCompact() {
    if (!compactMode) return;
    post('expand');
    setTimeout(function () {
      forceExpand();
    }, 70);
  }

  function forceExpand() {
    if (!compactMode && !document.body.classList.contains('compact')) return;
    compactMode = false;
    document.body.classList.remove('compact');
    renderAll();
  }

  /* ---------------- settings ---------------- */

  function openSettings() {
    if (settingsOpen) return;
    if (historyOpen) closeHistory();
    settingsOpen = true;
    els.settings.classList.add('open');
    els.settings.setAttribute('aria-hidden', 'false');
    closePopover();
    renderSettings();
  }

  function closeSettings() {
    settingsOpen = false;
    if (els.settings) {
      els.settings.classList.remove('open');
      els.settings.setAttribute('aria-hidden', 'true');
    }
  }

  function renderSettings() {
    if (!settingsOpen || !els.settingsBody) return;
    var activeLang = curLang();
    var langOptions = [
      { id: 'zh', label: t('setLangZh') },
      { id: 'en', label: t('setLangEn') }
    ];
    var langSegHtml = langOptions.map(function (item) {
      return '<button data-lang="' + item.id + '"' + (activeLang === item.id ? ' class="on"' : '') + '>' + esc(item.label) + '</button>';
    }).join('');
    var fontOptions = [
      { id: 'small', label: t('fontSmall') },
      { id: 'normal', label: t('fontNormal') },
      { id: 'large', label: t('fontLarge') },
      { id: 'xlarge', label: t('fontXlarge') }
    ];
    var segHtml = fontOptions.map(function (item) {
      return '<button data-font="' + item.id + '"' + (state.fontSize === item.id ? ' class="on"' : '') + '>' + esc(item.label) + '</button>';
    }).join('');
    var activeTheme = THEME_MODES.indexOf(state.theme) >= 0 ? state.theme : 'sky';
    var themeGridHtml = THEME_LIST.map(function (item) {
      var isOn = activeTheme === item.id;
      return '<button type="button" class="theme-swatch' + (isOn ? ' on' : '') + '" data-theme-pick="' + item.id + '" role="radio" aria-checked="' + (isOn ? 'true' : 'false') + '">' +
        '<span class="theme-preview is-' + item.id + '"><span class="theme-preview-accent"></span></span>' +
        '<span class="theme-name">' + esc(t(item.key)) + '</span>' +
      '</button>';
    }).join('');
    var activeLayout = state.layoutMode === 'tabs' ? 'tabs' : 'split';
    var layoutOptions = [
      { id: 'split', title: t('setLayoutSplit'), desc: t('setLayoutSplitDesc') },
      { id: 'tabs', title: t('setLayoutTabs'), desc: t('setLayoutTabsDesc') }
    ];
    var layoutOptsHtml = layoutOptions.map(function (item) {
      var isOn = activeLayout === item.id;
      return '<button type="button" class="layout-opt' + (isOn ? ' on' : '') + '" data-layout="' + item.id + '" role="radio" aria-checked="' + (isOn ? 'true' : 'false') + '">' +
        '<span class="layout-radio" aria-hidden="true"></span>' +
        '<span class="layout-text"><b>' + esc(item.title) + '</b><span>' + esc(item.desc) + '</span></span>' +
      '</button>';
    }).join('');
    var closeOptions = [
      { id: 'tray', label: t('closeOptTray') },
      { id: 'exit', label: t('closeOptExit') }
    ];
    var closeSegHtml = closeOptions.map(function (item) {
      return '<button data-close="' + item.id + '"' + (state.closeAction === item.id ? ' class="on"' : '') + '>' + esc(item.label) + '</button>';
    }).join('');
    var currentPath = dataDir ? esc(dataDir) : esc(t('setDataReading'));
    var pendingHtml = dataDirPending
      ? '<div class="set-note pending">' + t('setDataPending', { path: esc(dataDirPending) }) + '</div>'
      : '<div class="set-note">' + t('setDataNote') + '</div>';

    var aa = state.autoArchive || defaultAutoArchive();
    var dayOpts = '';
    for (var dNum = 1; dNum <= 31; dNum++) {
      dayOpts += '<option value="' + dNum + '"' + (aa.day === dNum ? ' selected' : '') + '>' + esc(dNum + t('setAaDaySuffix')) + '</option>';
    }
    var nextArchiveText = nextAutoArchiveLabel(aa, new Date());

    var updateCardHtml = renderUpdateCardHtml();

    els.settingsBody.innerHTML =
      '<div class="set-card theme-card">' +
      '<div class="set-row"><div class="set-label"><b>' + esc(t('setThemeTitle')) + '</b><span>' + esc(t('setThemeDesc')) + '</span></div></div>' +
      '<div class="theme-grid" role="radiogroup" aria-label="' + esc(t('setThemeTitle')) + '">' +
      themeGridHtml +
      '</div>' +
      '</div>' +
      '<div class="set-card onboarding-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setOnbTitle')) + '</b><span>' + esc(t('setOnbDesc')) + '</span></div>' +
      '<button class="set-btn" id="replayOnboardingBtn">' + esc(t('setOnbBtn')) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="set-card language-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setLangTitle')) + '</b><span>' + esc(t('setLangDesc')) + '</span></div>' +
      '<div class="seg" id="langSeg">' + langSegHtml + '</div>' +
      '</div>' +
      '</div>' +
      updateCardHtml +
      '<div class="set-card font-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setFontTitle')) + '</b><span>' + esc(t('setFontDesc')) + '</span></div>' +
      '<div class="seg" id="fontSeg">' + segHtml + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="set-card layout-card">' +
      '<div class="set-row"><div class="set-label"><b>' + esc(t('setLayoutTitle')) + '</b></div></div>' +
      '<div class="layout-opts" role="radiogroup" aria-label="' + esc(t('setLayoutTitle')) + '">' +
      layoutOptsHtml +
      '</div>' +
      '</div>' +
      '<div class="set-card close-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setCloseTitle')) + '</b><span>' + esc(t('setCloseDesc')) + '</span></div>' +
      '<div class="seg" id="closeSeg">' + closeSegHtml + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="set-card week-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setWeekTitle')) + '</b><span>' + esc(t('setWeekDesc')) + '</span></div>' +
      '<button class="switch' + (state.weekReview ? ' on' : '') + '" id="weekSwitch" role="switch" aria-checked="' + (state.weekReview ? 'true' : 'false') + '" title="' + esc(state.weekReview ? t('setWeekTipOn') : t('setWeekTipOff')) + '"></button>' +
      '</div>' +
      '<div class="set-note">' + esc(t('setWeekNote')) + '</div>' +
      '</div>' +
      '<div class="set-card auto-archive-card">' +
      '<div class="set-row">' +
      '<div class="set-label"><b>' + esc(t('setAaTitle')) + '</b><span>' + esc(t('setAaDesc')) + '</span></div>' +
      '<button class="switch' + (aa.enabled ? ' on' : '') + '" id="autoArchiveSwitch" role="switch" aria-checked="' + (aa.enabled ? 'true' : 'false') + '" title="' + esc(aa.enabled ? t('setAaTipOn') : t('setAaTipOff')) + '"></button>' +
      '</div>' +
      '<div class="aa-controls">' +
      '<label class="aa-field"><span>' + esc(t('setAaMonthly')) + '</span><select class="aa-select" id="autoArchiveDay"' + (!aa.enabled ? ' disabled' : '') + '>' + dayOpts + '</select></label>' +
      '<label class="aa-field"><span>' + esc(t('setAaTime')) + '</span><input class="aa-time" id="autoArchiveTime" type="time" value="' + esc(aa.time) + '"' + (!aa.enabled ? ' disabled' : '') + '></label>' +
      '</div>' +
      '<div class="set-note aa-next">' + esc(t('setAaNext')) + '<b>' + esc(nextArchiveText) + '</b><br>' + esc(t('setAaClampNote')) + '</div>' +
      '<div class="set-actions">' +
      '<button class="set-btn" id="archiveNowBtn">' + esc(t('setAaNowBtn')) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="set-card data-card">' +
      '<div class="set-row"><div class="set-label"><b>' + esc(t('setDataTitle')) + '</b><span class="set-path">' + currentPath + '</span></div></div>' +
      '<div class="set-actions">' +
      '<button class="set-btn" id="openDataDir">' + esc(t('setDataOpen')) + '</button>' +
      '<button class="set-btn" id="chooseDataDir">' + esc(t('setDataChoose')) + '</button>' +
      '<button class="set-btn" id="cleanupImages">' + esc(t('setDataClean')) + '</button>' +
      '</div>' +
      pendingHtml +
      '</div>' +
      '<div class="set-version">' + esc(t('setVersionNote', { ver: APP_VERSION })) + '</div>';
  }

  function onSettingsClick(event) {
    var langBtn = event.target.closest('[data-lang]');
    if (langBtn) {
      switchLanguage(langBtn.getAttribute('data-lang'));
      return;
    }
    var fontBtn = event.target.closest('[data-font]');
    if (fontBtn) {
      state.fontSize = fontBtn.getAttribute('data-font');
      applyFontLevel();
      renderHotkey();
      save();
      renderSettings();
      return;
    }
    var themeBtn = event.target.closest('[data-theme-pick]');
    if (themeBtn) {
      var nextTheme = themeBtn.getAttribute('data-theme-pick');
      if (THEME_MODES.indexOf(nextTheme) >= 0) {
        if (state.theme !== nextTheme) {
          state.theme = nextTheme;
          applyTheme();
          save();
        }
        renderSettings();
      }
      return;
    }
    var layoutBtn = event.target.closest('[data-layout]');
    if (layoutBtn) {
      var nextLayout = layoutBtn.getAttribute('data-layout') === 'tabs' ? 'tabs' : 'split';
      if (state.layoutMode !== nextLayout) {
        state.layoutMode = nextLayout;
        save();
        renderAll();
      } else {
        renderSettings();
      }
      return;
    }
    var closeBtn = event.target.closest('[data-close]');
    if (closeBtn) {
      state.closeAction = closeBtn.getAttribute('data-close') === 'exit' ? 'exit' : 'tray';
      if (els.closeBtn) els.closeBtn.title = state.closeAction === 'exit' ? t('closeExit') : t('closeTray');
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#replayOnboardingBtn')) {
      closeSettings();
      openOnboarding(0);
      return;
    }
    if (event.target.closest('#autoUpdateSwitch')) {
      state.autoCheckUpdate = !state.autoCheckUpdate;
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#checkUpdateBtn')) {
      checkForUpdates(true);
      return;
    }
    if (event.target.closest('#downloadUpdateBtn')) {
      if (updateResult && updateResult.zipUrl) {
        triggerZipDownload(updateResult.zipUrl);
      }
      return;
    }
    if (event.target.closest('#copyUpdateUrlBtn')) {
      var targetUrl = (updateResult && updateResult.zipUrl) ? updateResult.zipUrl : GITHUB_RELEASES_URL;
      copyPlainText(targetUrl, t('setUpdCopiedBrowser'));
      return;
    }
    if (event.target.closest('#weekSwitch')) {
      state.weekReview = !state.weekReview;
      if (!state.weekReview && histTab === 'week') histTab = 'calendar';
      save();
      renderSettings();
      if (historyOpen) renderHistory();
      return;
    }
    if (event.target.closest('#autoArchiveSwitch')) {
      var aa = state.autoArchive || (state.autoArchive = defaultAutoArchive());
      aa.enabled = !aa.enabled;
      if (aa.enabled) {
        aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      }
      save();
      renderSettings();
      return;
    }
    if (event.target.closest('#archiveNowBtn')) {
      archiveCompleted();
      return;
    }
    if (event.target.closest('#openDataDir')) {
      post('open-data-dir');
      return;
    }
    if (event.target.closest('#chooseDataDir')) {
      post('choose-data-dir');
      return;
    }
    if (event.target.closest('#cleanupImages')) {
      var used = [];
      state.tasks.forEach(function (task) {
        (task.images || []).forEach(function (img) { used.push(img.file); });
      });
      post('prune-images:' + used.join(','));
      showToast(t('setDataCleaningToast'));
    }
  }

  function onSettingsChange(event) {
    var target = event.target;
    if (!target) return;
    var aa = state.autoArchive || (state.autoArchive = defaultAutoArchive());
    if (target.id === 'autoArchiveDay') {
      var dayNum = parseInt(target.value, 10);
      if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
        renderSettings();
        return;
      }
      aa.day = dayNum;
      aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      save();
      renderSettings();
      return;
    }
    if (target.id === 'autoArchiveTime') {
      var nextTime = String(target.value || '').trim();
      if (!isValidTimeHm(nextTime)) {
        showToast(t('setAaBadTime'));
        renderSettings();
        return;
      }
      aa.time = nextTime;
      aa.lastCycle = baselineLastCycle(aa.day, aa.time, new Date());
      save();
      renderSettings();
    }
  }

  function renderLock() {
    els.lockBtn.className = 'lockbtn ' + (state.locked ? 'solid' : 'ghost');
    els.lockBtn.innerHTML = ICONS.lock + '<span>' + esc(state.locked ? t('lockUnlock') : t('lockLock')) + '</span>';
    els.lockBtn.title = state.locked
      ? (t('lockTitleUnlock') + (hotkeyLabel ? ' (' + hotkeyLabel + ')' : ''))
      : (t('lockTitleLock') + (hotkeyLabel ? ' (' + hotkeyLabel + ')' : ''));
  }

  function renderHotkey() {
    if (!els.lockNoteText) return;
    if (state.fontSize === 'xlarge') {
      els.lockNoteText.innerHTML = t('lockNoteXlarge');
      return;
    }
    if (hotkeyLabel) {
      els.lockNoteText.innerHTML = t('lockNoteHotkey', { hotkey: esc(hotkeyLabel) });
    } else {
      els.lockNoteText.innerHTML = t('lockNoteNoHotkey');
    }
  }

  function renderPin() {
    els.pinBtn.classList.toggle('active', topmost);
    els.pinBtn.title = topmost ? t('pinOn') : t('pinOff');
  }

  function renderFilters() {
    var counts = {};
    state.tags.forEach(function (tag) { counts[tag.id] = 0; });
    mainTasks().forEach(function (task) {
      task.tags.forEach(function (id) {
        if (counts[id] != null) counts[id]++;
      });
    });
    var html = filterChip(t('allFilter'), mainTasks().length, 'all');
    state.tags.forEach(function (tag) {
      html += filterChip(tag.name, counts[tag.id] || 0, tag.id);
    });
    els.filters.innerHTML = html;
  }

  function filterChip(name, count, id) {
    return '<button class="fchip' + (state.filter === id ? ' active' : '') + '" data-filter="' + id + '">' +
      esc(name) + ' <span class="n">' + count + '</span></button>';
  }

  function renderAddTag() {
    var tag = state.addTag ? tagById(state.addTag) : null;
    if (!tag) {
      els.addTagBtn.innerHTML = '<span class="sw" style="background:var(--faint)"></span>' + esc(t('tagButton'));
    } else {
      els.addTagBtn.innerHTML = '<span class="sw ' + tag.color + '"></span>' + esc(tag.name);
    }
    els.addTagBtn.title = tag ? t('newTaskTagTitle', { name: tag.name }) : t('newTaskTagTitleNone');
  }

  function renderFooter() {
    var tasks = mainTasks();
    var total = tasks.length;
    var done = 0;
    tasks.forEach(function (task) { if (task.done) done++; });
    els.pnum.innerHTML = '<b>' + done + '</b> / ' + total;
    els.pbar.style.width = (total ? Math.round((done / total) * 100) : 0) + '%';
  }

  function renderList() {
    var filter = state.filter;
    var tasks = mainTasks();
    var visible = tasks.filter(function (task) {
      return filter === 'all' || task.tags.indexOf(filter) >= 0;
    });
    var active = visible.filter(function (task) { return !task.done; });
    var done = visible.filter(function (task) { return task.done; });

    var html = '';
    if (focusMode) {
      if (active.length === 0) {
        html = emptyState('focus');
      } else {
        active.forEach(function (task) { html += taskHtml(task); });
      }
    } else if (state.tasks.length === 0) {
      html = emptyState();
    } else if (tasks.length === 0) {
      html = archivedEmptyState();
    } else if (visible.length === 0) {
      html = emptyState('filter');
    } else {
      active.forEach(function (task) { html += taskHtml(task); });
      if (done.length) {
        html += '<div class="group-label' + (state.showDone ? '' : ' collapsed') + '" data-act="toggle-done-group" title="' + esc(t('doneGroupTip')) + '">' +
          '<span>' + esc(t('doneGroup')) + '</span><span class="cnt">' + done.length + '</span><span class="ln"></span>' + ICONS.chevMini + '</div>';
        if (state.showDone) {
          done.forEach(function (task) { html += taskHtml(task); });
        }
      }
    }

    var scrollTop = els.list.scrollTop;
    els.list.innerHTML = html;
    els.list.scrollTop = scrollTop;
    renderMainTabs();
    if (focusMode) renderFocusBar();
  }

  function imageUrl(file) {
    return 'https://bluetodo.data/' + encodeURIComponent(file);
  }

  function imageStripHtml(task) {
    if (!task.images || !task.images.length) return '';
    var editable = !state.locked && !focusMode;
    var html = '<div class="img-strip">';
    task.images.forEach(function (img, index) {
      html += '<div class="thumb" data-img-view="' + esc(img.file) + '" data-img-index="' + index + '"' +
        (editable ? ' draggable="true"' : '') +
        ' title="' + esc(t('imgView')) + (img.name ? ' · ' + esc(img.name) : '') + (editable ? esc(t('imgViewSortable')) : '') + '">' +
        '<img src="' + imageUrl(img.file) + '" alt="' + esc(img.name || t('imgAlt')) + '" loading="lazy" draggable="false">' +
        (editable ? '<button class="thumb-del" data-img-del="' + esc(img.file) + '" title="' + esc(t('imgDel')) + '">' + ICONS.close + '</button>' : '') +
        '</div>';
    });
    return html + '</div>';
  }

  function openImageViewer(file) {
    if (!els.imageViewer || !els.imageViewerImg) return;
    els.imageViewerImg.src = imageUrl(file);
    els.imageViewer.classList.add('open');
    els.imageViewer.setAttribute('aria-hidden', 'false');
    imageViewerOpen = true;
  }

  function closeImageViewer() {
    if (!els.imageViewer) return;
    imageViewerOpen = false;
    els.imageViewer.classList.remove('open');
    els.imageViewer.setAttribute('aria-hidden', 'true');
    els.imageViewerImg.src = '';
  }

  function deleteTaskImage(taskId, file) {
    if (state.locked) return;
    var task = taskById(taskId);
    if (!task) return;
    task.images = (task.images || []).filter(function (img) { return img.file !== file; });
    save();
    renderAll();
    post('delete-image:' + file);
    showToast(t('toastImgDeleted'));
  }

  function openDeleteConfirm(taskId, file) {
    if (state.locked) return;
    pendingDeleteImage = { taskId: taskId, file: file };
    confirmOpen = true;
    els.confirmDelete.classList.add('open');
    els.confirmDelete.setAttribute('aria-hidden', 'false');
    els.confirmCancel.focus();
  }

  function closeDeleteConfirm() {
    confirmOpen = false;
    pendingDeleteImage = null;
    if (!els.confirmDelete) return;
    els.confirmDelete.classList.remove('open');
    els.confirmDelete.setAttribute('aria-hidden', 'true');
  }

  function getThumbDragInfo(thumb) {
    if (!thumb) return null;
    if (thumb.hasAttribute('data-pending-index')) {
      var pendingIndex = parseInt(thumb.getAttribute('data-pending-index'), 10);
      if (isNaN(pendingIndex)) return null;
      return { scope: 'pending', index: pendingIndex };
    }
    var taskEl = thumb.closest('.task');
    if (!taskEl) return null;
    var index = parseInt(thumb.getAttribute('data-img-index'), 10);
    if (isNaN(index)) return null;
    return { scope: 'task', taskId: taskEl.getAttribute('data-id'), index: index };
  }

  function clearDragVisuals() {
    document.querySelectorAll('.thumb.dragging, .thumb.drag-over').forEach(function (el) {
      el.classList.remove('dragging');
      el.classList.remove('drag-over');
    });
  }

  function moveArrayItem(array, from, to) {
    if (from === to) return;
    var item = array.splice(from, 1)[0];
    array.splice(Math.max(0, Math.min(to, array.length)), 0, item);
  }

  function onImageDragStart(event) {
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    if (event.target.closest('[data-img-del], [data-pending-del]')) {
      event.preventDefault();
      return;
    }
    var info = getThumbDragInfo(thumb);
    if (!info) return;
    if (info.scope === 'task' && state.locked) {
      event.preventDefault();
      return;
    }
    dragState = info;
    thumb.classList.add('dragging');
    try {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', 'bluetodo-image');
    } catch (err) { }
  }

  function onImageDragOver(event) {
    if (!dragState) return;
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    var info = getThumbDragInfo(thumb);
    if (!info || info.scope !== dragState.scope) return;
    if (info.scope === 'task' && info.taskId !== dragState.taskId) return;
    event.preventDefault();
    try { event.dataTransfer.dropEffect = 'move'; } catch (err) { }
    document.querySelectorAll('.thumb.drag-over').forEach(function (el) { el.classList.remove('drag-over'); });
    thumb.classList.add('drag-over');
  }

  function onImageDragLeave(event) {
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (thumb) thumb.classList.remove('drag-over');
  }

  function onImageDrop(event) {
    if (!dragState) return;
    var thumb = event.target.closest && event.target.closest('.thumb');
    if (!thumb) return;
    var info = getThumbDragInfo(thumb);
    if (!info || info.scope !== dragState.scope) return;
    if (info.scope === 'task' && info.taskId !== dragState.taskId) return;
    event.preventDefault();
    var source = dragState;
    dragState = null;
    clearDragVisuals();
    if (source.index === info.index) return;
    if (source.scope === 'task') {
      var task = taskById(source.taskId);
      if (!task || !task.images) return;
      moveArrayItem(task.images, source.index, info.index);
      save();
      renderAll();
    } else {
      moveArrayItem(pendingNewImages, source.index, info.index);
      renderAddImages();
    }
    showToast(t('toastImgSorted'));
  }

  function onImageDragEnd() {
    dragState = null;
    clearDragVisuals();
    suppressThumbClickUntil = Date.now() + 200;
  }

  function taskHtml(task) {
    var subs = task.subs || [];
    var doneSubs = 0;
    subs.forEach(function (sub) { if (sub.done) doneSubs++; });
    var tagsHtml = '';
    task.tags.forEach(function (id) {
      var tag = tagById(id);
      if (tag) {
        tagsHtml += '<span class="tag tag-' + tag.color + '"><span class="d"></span>' + esc(tag.name) + '</span>';
      }
    });

    var open = !!expanded[task.id];
    var editable = !state.locked && !focusMode;
    var line2 = '';
    if (task.due && !task.done) {
      line2 += '<span class="due' + (isOverdue(task) ? ' warn' : '') + '">' + ICONS.clock + dueLabel(task.due) + '</span>';
    }
    var line2Html = line2 ? '<div class="line2">' + line2 + '</div>' : '';

    var actions = '';
    if (editable) {
      actions = '<div class="actions">' +
        '<button class="iconbtn" data-act="image" title="' + esc(t('actImg')) + '">' + ICONS.image + '</button>' +
        '<button class="iconbtn" data-act="addsub" title="' + esc(t('actSub')) + '">' + ICONS.subadd + '</button>' +
        '<button class="iconbtn" data-act="edit" title="' + esc(t('actEdit')) + '">' + ICONS.pencil + '</button>' +
        '<button class="iconbtn" data-act="archive" title="' + esc(t('actArchive')) + '">' + ICONS.archive + '</button>' +
        '<button class="iconbtn" data-act="delete" title="' + esc(t('actDel')) + '">' + ICONS.trash + '</button>' +
        '</div>';
    }
    var chev = subs.length ?
      '<button type="button" class="chev sub-progress-btn' + (open ? ' open' : '') + (doneSubs === subs.length ? ' is-done' : '') + '" data-act="expand" title="' + esc(t('actExpandSubs')) + '">' +
        '<span class="sub-progress-num">' + doneSubs + '/' + subs.length + '</span>' +
        ICONS.chev +
      '</button>' : '';

    var classes = 'task' + (task.done ? ' done' : '') + (subs.length ? ' expandable' : '') +
      (editable && editor && editor.taskId === task.id ? ' editing' : '');

    var showSubs = expanded[task.id] && (subs.length > 0 || (editable && addingSubFor === task.id));

    return '<div class="' + classes + '" data-id="' + task.id + '">' +
      '<button class="check' + (task.done ? ' done' : '') + '" data-act="toggle" title="' + esc(task.done ? t('markTodo') : t('markDone')) + '">' +
      (task.done ? ICONS.check : '') + '</button>' +
      '<div class="body">' +
      '<div class="line1"><span class="t" data-act="' + (subs.length ? 'expand' : 'none') + '">' + esc(task.title) + '</span>' + tagsHtml + '</div>' +
      line2Html +
      imageStripHtml(task) +
      '</div>' + actions + chev + '</div>' +
      (showSubs ? subsHtml(task) : '') +
      (editable ? editorHtml(task) : '');
  }

  function subsHtml(task) {
    if (!expanded[task.id]) return '';
    var editable = !state.locked && !focusMode;
    var html = '<div class="subs" data-task="' + task.id + '">';
    task.subs.forEach(function (sub) {
      var isEditing = editable && editingSub && editingSub.taskId === task.id && editingSub.subId === sub.id;
      html += '<div class="subtask' + (sub.done ? ' done' : '') + '" data-sub="' + sub.id + '">' +
        '<button class="check' + (sub.done ? ' done' : '') + '" data-act="subtoggle" title="' + esc(sub.done ? t('markTodo') : t('markDone')) + '">' +
        (sub.done ? ICONS.subcheck : '') + '</button>' +
        (isEditing
          ? '<input class="sub-edit" id="subEdit" maxlength="200" value="' + esc(sub.title) + '">'
          : '<span class="st" data-act="' + (editable ? 'subedit' : 'subtoggle') + '">' + esc(sub.title) + '</span>') +
        (editable ? '<button class="subdel" data-act="subdelete" title="' + esc(t('subDel')) + '">' + ICONS.close + '</button>' : '') +
        '</div>';
    });
    if (editable) {
      if (addingSubFor === task.id) {
        html += '<div class="subadd editing">' +
          '<input id="newSub" maxlength="200" placeholder="' + esc(t('subNewPh')) + '">' +
          '<button class="subcollapse" data-act="collapsesubs" title="' + esc(t('subCollapseTip')) + '">' + esc(t('subCollapse')) + '</button>' +
          '</div>';
      } else {
        html += '<div class="subs-foot">' +
          '<button class="subadd" data-act="addsub"><span>' + esc(t('subAdd')) + '</span></button>' +
          '<button class="subcollapse" data-act="collapsesubs" title="' + esc(t('subCollapseTip')) + '">' + esc(t('subCollapse')) + '</button>' +
          '</div>';
      }
    }
    html += '</div>';
    return html;
  }

  function editorHtml(task) {
    if (!editor || editor.taskId !== task.id) return '';
    var tagOptions = state.tags.map(function (tag) {
      var on = editor.tags.indexOf(tag.id) >= 0;
      return '<button class="tag-opt tag-' + tag.color + (on ? ' on' : '') + '" data-act="edit-tag" data-tag="' + tag.id + '">' +
        '<span class="d"></span>' + esc(tag.name) + '</button>';
    }).join('');
    return '<div class="task-editor" data-editor="' + task.id + '">' +
      '<div class="task-editor-head">' + esc(t('editHead')) + '</div>' +
      '<input type="text" id="editTitle" maxlength="200" placeholder="' + esc(t('editTitlePh')) + '" value="' + esc(editor.title) + '">' +
      '<div class="row"><input type="date" id="editDue" value="' + esc(editor.due || '') + '"><span class="hint">' + esc(t('editDueHint')) + '</span></div>' +
      (state.tags.length ? '<div class="tag-select">' + tagOptions + '</div>' : '') +
      '<div class="editor-actions">' +
      '<button class="btn ghost" data-act="editor-cancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" data-act="editor-save">' + esc(t('save')) + '</button>' +
      '</div></div>';
  }

  function emptyState(kind) {
    var art = '<svg class="art" viewBox="0 0 96 96" fill="none">' +
      '<rect x="18" y="14" width="60" height="70" rx="12" fill="#F2F7FF" stroke="#DCE8FB" stroke-width="2"/>' +
      '<rect x="34" y="8" width="28" height="13" rx="6" fill="#DCE9FF" stroke="#C9DCFA" stroke-width="2"/>' +
      '<circle cx="48" cy="52" r="17" fill="url(#emptyGrad)"/>' +
      '<path d="M40 52l6 6 12-13" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M30 78h36" stroke="#DCE8FB" stroke-width="3" stroke-linecap="round"/>' +
      '<defs><linearGradient id="emptyGrad" x1="34" y1="36" x2="63" y2="69" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#60A5FA"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs></svg>';

    if (kind === 'focus') {
      return '<div class="empty">' + art +
        '<h2>' + esc(t('focusEmptyTitle')) + '</h2>' +
        '<p>' + esc(t('focusEmptyDesc')) + '</p>' +
        '<button data-act="exit-focus">' + esc(t('focusEmptyBtn')) + '</button></div>';
    }

    if (kind === 'filter') {
      return '<div class="empty">' + art +
        '<h2>' + esc(t('emptyFilterTitle')) + '</h2>' +
        '<p>' + esc(t('emptyFilterDesc')) + '</p>' +
        '<button data-act="show-all">' + esc(t('emptyFilterBtn')) + '</button></div>';
    }

    if (state.locked) {
      var lockedDesc = hotkeyLabel
        ? esc(t('emptyLockedDescKey', { hotkey: hotkeyLabel }))
        : esc(t('emptyLockedDescNoKey'));
      return '<div class="empty">' + art +
        '<h2>' + esc(t('emptyLockedTitle')) + '</h2>' +
        '<p>' + lockedDesc + '</p>' +
        '<button data-act="unlock">' + esc(t('emptyLockedBtn')) + '</button></div>';
    }

    return '<div class="empty">' + art +
      '<h2>' + esc(t('emptyUnlockedTitle')) + '</h2>' +
      '<p>' + esc(t('emptyUnlockedDesc')) + '</p>' +
      '<button data-act="focus-add">' + esc(t('emptyUnlockedBtn')) + '</button></div>';
  }

  function archivedEmptyState() {
    return '<div class="empty">' +
      '<svg class="art" viewBox="0 0 96 96" fill="none">' +
      '<rect x="18" y="14" width="60" height="70" rx="12" fill="#F2F7FF" stroke="#DCE8FB" stroke-width="2"/>' +
      '<rect x="34" y="8" width="28" height="13" rx="6" fill="#DCE9FF" stroke="#C9DCFA" stroke-width="2"/>' +
      '<path d="M32 48h32M32 58h22M32 68h14" stroke="#C9DCFA" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="64" cy="62" r="13" fill="url(#emptyGrad)"/>' +
      '<path d="M58 62l4 4 8-9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<defs><linearGradient id="emptyGrad" x1="34" y1="36" x2="63" y2="69" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#60A5FA"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs></svg>' +
      '<h2>' + esc(t('archivedTitle')) + '</h2>' +
      '<p>' + esc(t('archivedDesc')) + '</p>' +
      '<button data-act="history">' + esc(t('archivedBtn')) + '</button></div>';
  }

  /* ---------------- operations ---------------- */

  function addTask() {
    if (state.locked) return;
    var title = els.newTask.value.trim();
    var images = pendingNewImages.slice();
    if (!title && !images.length) return;
    if (!title) title = t('picTodoDefault');
    var tagIds = state.addTag ? [state.addTag] : [];
    state.tasks.unshift({
      id: uid(),
      title: title.slice(0, 200),
      done: false,
      tags: tagIds,
      subs: [],
      images: images,
      due: '',
      createdAt: Date.now()
    });
    els.newTask.value = '';
    pendingNewImages = [];
    renderAddImages();
    if (state.filter !== 'all' && tagIds.indexOf(state.filter) < 0) {
      state.filter = 'all';
    }
    save();
    renderAll();
    els.list.scrollTop = 0;
    els.newTask.focus();
  }

  function toggleTask(id) {
    var task = taskById(id);
    if (!task) return;
    task.done = !task.done;
    task.doneAt = task.done ? Date.now() : 0;
    save();
    renderAll();
  }

  function toggleSub(taskId, subId) {
    var task = taskById(taskId);
    if (!task) return;
    for (var i = 0; i < task.subs.length; i++) {
      if (task.subs[i].id === subId) {
        task.subs[i].done = !task.subs[i].done;
        save();
        renderList();
        return;
      }
    }
  }

  function toggleExpand(id) {
    if (expanded[id]) delete expanded[id];
    else expanded[id] = true;
    renderList();
  }

  function deleteTask(id) {
    if (state.locked) return;
    var index = -1;
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) { index = i; break; }
    }
    if (index < 0) return;
    var snapshot = JSON.parse(JSON.stringify(state.tasks[index]));
    state.tasks.splice(index, 1);
    if (editor && editor.taskId === id) editor = null;
    save();
    renderAll();
    showToast(t('toastDeleted', { name: clip(snapshot.title, 14) }), t('undo'), function () {
      state.tasks.splice(Math.min(index, state.tasks.length), 0, snapshot);
      save();
      renderAll();
    });
  }

  function clearEditingForArchivedIds(idMap) {
    if (!idMap) return;
    if (editor && idMap[editor.taskId]) editor = null;
    if (editingSub && idMap[editingSub.taskId]) editingSub = null;
    if (addingSubFor && idMap[addingSubFor]) addingSubFor = null;
  }

  function archiveTask(id) {
    if (state.locked) {
      showToast(t('toastUnlockArchive'));
      return;
    }
    var task = taskById(id);
    if (!task || task.archived) return;
    task.archived = true;
    var map = {};
    map[id] = true;
    clearEditingForArchivedIds(map);
    save();
    renderAll();
    showToast(t('toastArchivedOne', { name: clip(task.title, 12) }), t('undo'), function () {
      var cur = taskById(id);
      if (cur && cur.archived) {
        cur.archived = false;
        save();
        renderAll();
      }
    });
  }

  function archiveCompleted() {
    if (state.locked) {
      showToast(t('toastUnlockArchive'));
      return;
    }
    var archivedIds = [];
    var idMap = {};
    state.tasks.forEach(function (task) {
      if (task.done && !task.archived) {
        task.archived = true;
        archivedIds.push(task.id);
        idMap[task.id] = true;
      }
    });
    if (!archivedIds.length) {
      showToast(t('toastNoCompleted'));
      return;
    }
    clearEditingForArchivedIds(idMap);
    save();
    renderAll();
    showToast(t('toastArchivedBatch', { n: archivedIds.length }), t('undo'), function () {
      var restored = 0;
      archivedIds.forEach(function (id) {
        var cur = taskById(id);
        if (cur && cur.archived) {
          cur.archived = false;
          restored++;
        }
      });
      if (restored > 0) {
        save();
        renderAll();
      }
    });
  }

  function addSub(title) {
    var task = taskById(addingSubFor);
    if (!task) return;
    var clean = (title || '').trim();
    if (!clean) return;
    task.subs.push({ id: uid(), title: clean.slice(0, 200), done: false });
    expanded[task.id] = true;
    save();
    renderList();
    addingSubFor = task.id;
    focusElement('newSub');
  }

  function startSubEdit(taskId, subId) {
    if (state.locked || focusMode) return;
    editingSub = { taskId: taskId, subId: subId };
    renderList();
    var input = $('subEdit');
    if (input) {
      input.focus();
      input.select();
    }
  }

  function commitSubEdit(value) {
    if (!editingSub) return;
    var current = editingSub;
    editingSub = null;
    var task = taskById(current.taskId);
    if (task) {
      for (var i = 0; i < task.subs.length; i++) {
        if (task.subs[i].id === current.subId) {
          var clean = (value || '').trim();
          if (clean) task.subs[i].title = clean.slice(0, 200);
          break;
        }
      }
    }
    save();
    renderList();
  }

  function deleteSub(taskId, subId) {
    if (state.locked || focusMode) return;
    var task = taskById(taskId);
    if (!task) return;
    task.subs = task.subs.filter(function (sub) { return sub.id !== subId; });
    save();
    renderList();
  }

  function openEditor(id) {
    if (state.locked || focusMode) return;
    var task = taskById(id);
    if (!task) return;
    editor = {
      taskId: id,
      title: task.title,
      due: task.due || '',
      tags: task.tags.slice()
    };
    closePopover();
    renderList();
    var input = $('editTitle');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    var editorEl = document.querySelector('.task-editor');
    if (editorEl) editorEl.scrollIntoView({ block: 'nearest' });
  }

  function toggleEditorTag(tagId) {
    if (!editor) return;
    var index = editor.tags.indexOf(tagId);
    if (index >= 0) editor.tags.splice(index, 1);
    else editor.tags.push(tagId);
    renderList();
    if (editor) {
      var input = $('editTitle');
      if (input && document.activeElement && document.activeElement.tagName === 'BODY') {
        input.focus();
      }
    }
  }

  function saveEditor() {
    if (!editor) return;
    var title = (editor.title || '').trim();
    if (!title) {
      editor = null;
      renderList();
      return;
    }
    var task = taskById(editor.taskId);
    if (task) {
      task.title = title.slice(0, 200);
      task.due = /^\d{4}-\d{2}-\d{2}$/.test(editor.due || '') ? editor.due : '';
      task.tags = editor.tags.slice();
    }
    editor = null;
    save();
    renderAll();
  }

  function setFilter(id) {
    state.filter = id;
    if (id !== 'all') state.addTag = id;
    save();
    renderAll();
  }

  function toggleLock() {
    state.locked = !state.locked;
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
    editor = null;
    editingSub = null;
    addingSubFor = null;
    closePopover();
    save();
    renderAll();
    if (!state.locked) {
      setTimeout(function () { els.newTask.focus(); }, 80);
    } else {
      try { document.activeElement.blur(); } catch (err) { }
    }
  }

  /* ---------------- history ---------------- */

  function openHistory() {
    var now = new Date();
    if (histYear === null) {
      histYear = now.getFullYear();
      histMonth = now.getMonth();
    }
    histTab = 'calendar';
    histDay = now.getDate();
    selectDefaultHistDay();
    historyOpen = true;
    document.body.classList.add('history-open');
    els.history.classList.add('open');
    els.history.setAttribute('aria-hidden', 'false');
    closePopover();
    renderHistory();
  }

  function closeHistory() {
    historyOpen = false;
    document.body.classList.remove('history-open');
    els.history.classList.remove('open');
    els.history.setAttribute('aria-hidden', 'true');
  }

  function tasksInHistMonth() {
    return state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date.getFullYear() === histYear && date.getMonth() === histMonth;
    });
  }

  function startOfWeek(date) {
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    var offset = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - offset);
    return d;
  }

  function ensureWeekStart() {
    if (!histWeekStart) histWeekStart = startOfWeek(new Date());
  }

  function tasksInHistWeek() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 7);
    return state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date >= histWeekStart && date < end;
    });
  }

  function weekRangeLabel() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 6);
    if (isEn()) {
      return MONTHS_EN[histWeekStart.getMonth()] + ' ' + histWeekStart.getDate() +
        ' - ' + MONTHS_EN[end.getMonth()] + ' ' + end.getDate();
    }
    return (histWeekStart.getMonth() + 1) + '.' + histWeekStart.getDate() +
      ' - ' + (end.getMonth() + 1) + '.' + end.getDate();
  }

  function changeHistWeek(delta) {
    ensureWeekStart();
    var base = new Date(histWeekStart);
    base.setDate(base.getDate() + delta * 7);
    if (base > startOfWeek(new Date())) return;
    histWeekStart = base;
    renderHistory();
  }

  function selectDefaultHistDay() {
    var now = new Date();
    if (histYear === now.getFullYear() && histMonth === now.getMonth()) {
      histDay = now.getDate();
      return;
    }
    var tasks = tasksInHistMonth();
    if (!tasks.length) {
      histDay = 1;
      return;
    }
    var latest = 0;
    tasks.forEach(function (task) {
      if (task.createdAt > latest) latest = task.createdAt;
    });
    histDay = latest ? new Date(latest).getDate() : 1;
  }

  function changeHistMonth(delta) {
    var base = new Date(histYear, histMonth + delta, 1);
    var now = new Date();
    if (base.getFullYear() > now.getFullYear() ||
      (base.getFullYear() === now.getFullYear() && base.getMonth() > now.getMonth())) return;
    histYear = base.getFullYear();
    histMonth = base.getMonth();
    selectDefaultHistDay();
    renderHistory();
  }

  function gotoHistToday() {
    var now = new Date();
    if (histTab === 'week') {
      histWeekStart = startOfWeek(now);
    } else {
      histYear = now.getFullYear();
      histMonth = now.getMonth();
      histDay = now.getDate();
    }
    renderHistory();
  }

  function histTabsHtml() {
    var html = '<button data-htab="calendar">' + esc(t('tabCal')) + '</button>';
    if (state.weekReview) html += '<button data-htab="week">' + esc(t('tabWeek')) + '</button>';
    html += '<button data-htab="summary">' + esc(t('tabSummary')) + '</button>';
    return html;
  }

  function renderHistory() {
    if (!historyOpen) return;
    if (histTab === 'week' && !state.weekReview) histTab = 'calendar';
    var now = new Date();
    var isWeek = histTab === 'week';
    var tasks = isWeek ? tasksInHistWeek() : tasksInHistMonth();
    var archivedCount = tasks.filter(function (task) { return task.archived; }).length;

    els.histTabs.innerHTML = histTabsHtml();
    var tabs = els.histTabs.querySelectorAll('[data-htab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('on', tabs[i].getAttribute('data-htab') === histTab);
    }

    if (isWeek) {
      var archW = archivedCount ? t('subWeekArch', { n: archivedCount }) : '';
      els.histMonthLabel.textContent = weekRangeLabel();
      els.histNext.classList.toggle('disabled', histWeekStart >= startOfWeek(now));
      els.histToday.textContent = t('thisWeek');
      els.histSub.textContent = tasks.length
        ? t('subWeekCount', { y: histWeekStart.getFullYear(), n: tasks.length, arch: archW })
        : t('subWeekEmpty');
    } else {
      var archM = archivedCount ? t('subWeekArch', { n: archivedCount }) : '';
      els.histMonthLabel.textContent = isEn()
        ? (MONTHS_EN[histMonth] + ' ' + histYear)
        : (histYear + ' 年 ' + (histMonth + 1) + ' 月');
      els.histNext.classList.toggle('disabled', histYear === now.getFullYear() && histMonth === now.getMonth());
      els.histToday.textContent = t('thisMonth');
      els.histSub.textContent = tasks.length
        ? t('subMonthCount', { m: isEn() ? MONTHS_EN[histMonth] : (histMonth + 1), n: tasks.length, arch: archM })
        : t('subMonthEmpty');
    }

    els.histBody.innerHTML = isWeek
      ? histWeekHtml()
      : (histTab === 'calendar' ? histCalendarHtml() : histSummaryHtml());
  }

  function histCalendarHtml() {
    var first = new Date(histYear, histMonth, 1);
    var lead = (first.getDay() + 6) % 7;
    var days = new Date(histYear, histMonth + 1, 0).getDate();
    var now = new Date();
    var counts = {};
    tasksInHistMonth().forEach(function (task) {
      var day = new Date(task.createdAt).getDate();
      if (!counts[day]) counts[day] = { total: 0, done: 0 };
      counts[day].total++;
      if (task.done) counts[day].done++;
    });

    var calDays = t('calDays');
    var html = '<div class="hist-calendar">';
    html += '<div class="cal-week">' +
      calDays.map(function (d) { return '<span>' + esc(d) + '</span>'; }).join('') +
      '</div>';
    html += '<div class="cal-grid">';
    for (var i = 0; i < lead; i++) html += '<div class="cal-cell blank"></div>';
    for (var dayNum = 1; dayNum <= days; dayNum++) {
      var classes = 'cal-cell';
      if (dayNum === histDay) classes += ' sel';
      if (histYear === now.getFullYear() && histMonth === now.getMonth() && dayNum === now.getDate()) classes += ' today';
      var entry = counts[dayNum];
      var count = entry ? entry.total : 0;
      if (count && count === entry.done) classes += ' all';
      html += '<button class="' + classes + '" data-day="' + dayNum + '">' +
        '<span class="dnum">' + dayNum + '</span>' +
        (count ? '<span class="dcnt">' + count + '</span>' : '') +
        '</button>';
    }
    var filled = lead + days;
    var trailing = (7 - (filled % 7)) % 7;
    for (var j = 0; j < trailing; j++) html += '<div class="cal-cell blank"></div>';
    html += '</div>';
    html += '<div class="day-pane">' + histDayHtml() + '</div>';
    html += '</div>';
    return html;
  }

  function histDayHtml() {
    var key = histYear + '-' + pad2(histMonth + 1) + '-' + pad2(histDay);
    var created = state.tasks.filter(function (task) {
      var date = new Date(task.createdAt);
      return date.getFullYear() === histYear && date.getMonth() === histMonth && date.getDate() === histDay;
    });
    created.sort(function (a, b) { return a.createdAt - b.createdAt; });
    var createdIds = {};
    created.forEach(function (task) { createdIds[task.id] = true; });
    var due = state.tasks.filter(function (task) {
      return task.due === key && !createdIds[task.id];
    });
    due.sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.createdAt - b.createdAt;
    });

    var date = new Date(histYear, histMonth, histDay);
    var dayTitle = isEn()
      ? (MONTHS_EN[histMonth] + ' ' + histDay + ' · ' + weekNames()[date.getDay()])
      : ((histMonth + 1) + ' 月 ' + histDay + ' 日 · ' + weekNames()[date.getDay()]);
    var metaText = t('dayMetaAdded', { n: created.length }) + (due.length ? t('dayMetaDue', { n: due.length }) : '');
    var html = '<div class="day-head"><b>' + esc(dayTitle) + '</b>' +
      '<span>' + esc(metaText) + '</span></div>';
    if (!created.length && !due.length) {
      html += '<div class="h-empty">' + t('dayEmpty') + '</div>';
    }
    if (created.length) {
      html += '<div class="day-sec">' + esc(t('dayAdded')) + '</div>' + created.map(function (task) { return historyTaskHtml(task); }).join('');
    }
    if (due.length) {
      html += '<div class="day-sec">' + esc(t('dayDue')) + '</div>' + due.map(function (task) { return historyTaskHtml(task, true); }).join('');
    }
    return html;
  }

  function historyTaskHtml(task, asDue) {
    var tagsHtml = '';
    task.tags.forEach(function (id) {
      var tag = tagById(id);
      if (tag) tagsHtml += '<span class="tag tag-' + tag.color + '"><span class="d"></span>' + esc(tag.name) + '</span>';
    });
    var doneSubs = 0;
    task.subs.forEach(function (sub) { if (sub.done) doneSubs++; });
    var meta = [];
    if (task.subs.length) meta.push({ text: t('metaSteps', { done: doneSubs, total: task.subs.length }) });
    if (task.images && task.images.length) meta.push({ text: t('metaImages', { n: task.images.length }) });
    if (task.archived) meta.push({ text: t('metaArchived'), archived: true });
    if (!asDue && task.due) meta.push({ text: t('metaDue', { due: dueLabel(task.due) }) });
    var metaHtml = meta.map(function (item) {
      return '<span' + (item.archived ? ' class="archived"' : '') + '>' + esc(item.text) + '</span>';
    }).join('');

    var timeHtml = '<div class="h-time">' +
      '<span class="t-add">' + esc(t('addedAt', { t: fullTimeLabel(task.createdAt) })) + '</span>' +
      (task.done
        ? '<span class="t-done">' + esc(t('doneAt', { t: task.doneAt ? fullTimeLabel(task.doneAt) : t('doneTimeUnknown') })) + '</span>'
        : '<span class="t-pending">' + esc(t('pending')) + '</span>') +
      '</div>';

    return '<div class="h-task' + (task.done ? ' done' : '') + '" data-id="' + task.id + '">' +
      '<span class="mini-check' + (task.done ? ' done' : '') + '">' + (task.done ? ICONS.subcheck : '') + '</span>' +
      '<div class="h-body">' +
      '<div class="h-line1"><span class="h-title">' + esc(task.title) + '</span>' + tagsHtml + '</div>' +
      (metaHtml ? '<div class="h-meta">' + metaHtml + '</div>' : '') +
      timeHtml +
      '</div>' +
      (task.archived && !state.locked ? '<button class="h-restore" data-restore="' + task.id + '">' + esc(t('restoreBtn')) + '</button>' : '') +
      '</div>';
  }

  function statCard(label, value, className) {
    return '<div class="stat ' + (className || '') + '"><span>' + esc(label) + '</span><b>' + value + '</b></div>';
  }

  function histSummaryHtml() {
    return summaryHtml(tasksInHistMonth(), 'month');
  }

  function histWeekHtml() {
    return summaryHtml(tasksInHistWeek(), 'week');
  }

  function summaryHtml(tasks, mode) {
    var isWeek = mode === 'week';
    if (!tasks.length) {
      return '<div class="hist-summary"><div class="h-empty">' +
        t(isWeek ? 'sumEmptyWeek' : 'sumEmptyMonth') +
        '</div></div>';
    }
    var total = tasks.length;
    var done = tasks.filter(function (task) { return task.done; }).length;
    var rate = Math.round((done / total) * 100);
    var activeDays = {};
    tasks.forEach(function (task) { activeDays[dateKeyFromTs(task.createdAt)] = true; });

    var html = '<div class="hist-summary">';
    html += '<div class="sum-stats">' +
      statCard(t('statAdded'), total) +
      statCard(t('statDone'), done) +
      statCard(t('statRate'), rate + '%', 'hl') +
      statCard(t('statDays'), Object.keys(activeDays).length) +
      '</div>';

    var tagCounts = [];
    state.tags.forEach(function (tag) {
      var count = 0;
      tasks.forEach(function (task) { if (task.tags.indexOf(tag.id) >= 0) count++; });
      if (count) tagCounts.push({ tag: tag, count: count });
    });
    tagCounts.sort(function (a, b) { return b.count - a.count; });
    var tagRows = '';
    tagCounts.forEach(function (item) {
      var pct = Math.round((item.count / total) * 100);
      tagRows += '<div class="tag-row"><span class="tag-name">' + esc(item.tag.name) + '</span>' +
        '<div class="tbar"><i style="width:' + pct + '%;background:' + (TAG_COLORS[item.tag.color] || '#2563EB') + '"></i></div>' +
        '<span class="cnt">' + item.count + '</span></div>';
    });
    var untagged = tasks.filter(function (task) { return !task.tags.length; }).length;
    if (untagged) {
      tagRows += '<div class="tag-row"><span class="tag-name">' + esc(t('tagNone')) + '</span>' +
        '<div class="tbar"><i style="width:' + Math.round((untagged / total) * 100) + '%;background:#C0CEDF"></i></div>' +
        '<span class="cnt">' + untagged + '</span></div>';
    }
    html += '<div class="sum-sec"><div class="sum-sec-title">' + esc(t('tagDist')) + '</div>' +
      (tagRows || '<div class="h-empty">' + esc(t(isWeek ? 'tagDistNoneWeek' : 'tagDistNoneMonth')) + '</div>') + '</div>';

    var groups = {};
    tasks.forEach(function (task) {
      var key = dateKeyFromTs(task.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(task);
    });
    var keys = Object.keys(groups).sort().reverse();
    html += '<div class="sum-sec"><div class="sum-sec-title">' + esc(t('dailyFill')) +
      '<button class="copy-btn" data-copy="' + mode + '">' + esc(t('copySummary')) + '</button></div>';
    keys.forEach(function (key) {
      var list = groups[key];
      var listDone = list.filter(function (task) { return task.done; }).length;
      var date = new Date(list[0].createdAt);
      var sumDayTitle = isEn()
        ? (MONTHS_EN[date.getMonth()] + ' ' + date.getDate() + ' · ' + weekNames()[date.getDay()])
        : ((date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · ' + weekNames()[date.getDay()]);
      html += '<div class="sum-day"><b>' + esc(sumDayTitle) + '</b>' +
        '<span>' + esc(t('sumDayMeta', { total: list.length, done: listDone })) + '</span><span class="ln"></span></div>';
      list.sort(function (a, b) { return a.createdAt - b.createdAt; });
      list.forEach(function (task) { html += historyTaskHtml(task); });
    });
    html += '</div></div>';
    return html;
  }

  function weekTitleText() {
    ensureWeekStart();
    var end = new Date(histWeekStart);
    end.setDate(end.getDate() + 6);
    if (isEn()) {
      return MONTHS_EN[histWeekStart.getMonth()] + ' ' + histWeekStart.getDate() + ' - ' +
        MONTHS_EN[end.getMonth()] + ' ' + end.getDate() + ', ' + histWeekStart.getFullYear();
    }
    return histWeekStart.getFullYear() + ' 年 ' +
      (histWeekStart.getMonth() + 1) + ' 月 ' + histWeekStart.getDate() + ' 日 - ' +
      (end.getMonth() + 1) + ' 月 ' + end.getDate() + ' 日';
  }

  function summaryText(tasks, mode) {
    if (!tasks.length) return '';
    var isWeek = mode === 'week';
    var total = tasks.length;
    var done = tasks.filter(function (task) { return task.done; }).length;
    var rate = Math.round((done / total) * 100);
    var activeDays = {};
    tasks.forEach(function (task) { activeDays[dateKeyFromTs(task.createdAt)] = true; });
    var title = isWeek
      ? (weekTitleText() + t('sumWeekTitleSuffix'))
      : t('sumMonthTitle', { y: histYear, m: isEn() ? MONTHS_EN[histMonth] : (histMonth + 1) });
    var lines = [
      title,
      t('sumExportMeta', { total: total, done: done, rate: rate, days: Object.keys(activeDays).length })
    ];

    var tagParts = [];
    state.tags.forEach(function (tag) {
      var count = 0;
      tasks.forEach(function (task) { if (task.tags.indexOf(tag.id) >= 0) count++; });
      if (count) tagParts.push(tag.name + ' ' + count);
    });
    var untagged = tasks.filter(function (task) { return !task.tags.length; }).length;
    if (untagged) tagParts.push(t('tagNone') + ' ' + untagged);
    if (tagParts.length) lines.push(t('sumExportTags') + tagParts.join(' · '));
    lines.push('');

    var groups = {};
    tasks.forEach(function (task) {
      var key = dateKeyFromTs(task.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(task);
    });
    Object.keys(groups).sort().reverse().forEach(function (key) {
      var list = groups[key];
      var listDone = list.filter(function (task) { return task.done; }).length;
      var date = new Date(list[0].createdAt);
      var dayHeader = isEn()
        ? ('[' + MONTHS_EN[date.getMonth()] + ' ' + date.getDate() + ' · ' + weekNames()[date.getDay()] + '] ' +
            t('sumExportDayMeta', { total: list.length, done: listDone }))
        : ('【' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 · ' + weekNames()[date.getDay()] + '】' +
            t('sumExportDayMeta', { total: list.length, done: listDone }));
      lines.push(dayHeader);
      list.sort(function (a, b) { return a.createdAt - b.createdAt; });
      list.forEach(function (task) {
        var tagNames = task.tags.map(function (id) {
          var tag = tagById(id);
          return tag ? '#' + tag.name : '';
        }).filter(Boolean);
        lines.push((task.done ? '✓ ' : '○ ') + task.title +
          (tagNames.length ? '  ' + tagNames.join(' ') : '') +
          (task.archived ? t('sumExportArchived') : ''));
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function histSummaryText() {
    return summaryText(tasksInHistMonth(), 'month');
  }

  function histWeekSummaryText() {
    return summaryText(tasksInHistWeek(), 'week');
  }

  function copyHistorySummary(mode) {
    var isWeek = mode === 'week';
    var text = isWeek ? histWeekSummaryText() : histSummaryText();
    if (!text) {
      showToast(t(isWeek ? 'copyEmptyWeek' : 'copyEmptyMonth'));
      return;
    }
    var done = function () { showToast(t(isWeek ? 'copyWeekDone' : 'copyMonthDone')); };
    var fail = function () { showToast(t('copyFail')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (legacyCopy(text)) done(); else fail();
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      fail();
    }
  }

  function legacyCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function restoreHistoryTask(id) {
    if (state.locked) {
      showToast(t('toastUnlockRestore'));
      return;
    }
    var task = taskById(id);
    if (!task || !task.archived) return;
    task.archived = false;
    save();
    renderAll();
    showToast(t('toastRestored'));
  }

  function onHistoryClick(event) {
    var day = event.target.closest('[data-day]');
    if (day) {
      histDay = parseInt(day.getAttribute('data-day'), 10);
      renderHistory();
      return;
    }
    var restore = event.target.closest('[data-restore]');
    if (restore) {
      restoreHistoryTask(restore.getAttribute('data-restore'));
      return;
    }
    var copy = event.target.closest('[data-copy]');
    if (copy) {
      copyHistorySummary(copy.getAttribute('data-copy') || 'month');
    }
  }

  /* ---------------- tag manager ---------------- */

  function addTagPickerHtml() {
    var options = '<button class="pop-opt' + (!state.addTag ? ' on' : '') + '" data-pick-tag="">' +
      '<span class="pop-dot" style="background:var(--faint)"></span>' + esc(t('tagNone')) + '</button>';
    state.tags.forEach(function (tag) {
      options += '<button class="pop-opt' + (state.addTag === tag.id ? ' on' : '') + '" data-pick-tag="' + tag.id + '">' +
        '<span class="pop-dot ' + tag.color + '"></span>' + esc(tag.name) + '</button>';
    });
    return '<div class="pop-head">' + esc(t('newTaskTagHead')) + '</div>' + options +
      '<p class="pop-hint">' + esc(t('newTaskTagHint')) + '</p>';
  }

  function openTagManager() {
    var anchor = els.manageTagsBtn;
    if (!anchor) return;
    openPopover(tagManagerHtml(), anchor, 'tagManager');
    setTimeout(function () {
      var input = $('newTagName');
      if (input) input.focus();
    }, 30);
  }

  function tagManagerHtml() {
    var rows = '';
    if (state.tags.length) {
      state.tags.forEach(function (tag) {
        rows += '<div class="pop-tag">' +
          '<span class="pop-dot ' + tag.color + '"></span>' +
          '<input value="' + esc(tag.name) + '" data-tag-name="' + tag.id + '" maxlength="20" spellcheck="false">' +
          '<button class="pop-del" data-tag-del="' + tag.id + '" title="' + esc(t('tagDelTitle')) + '">' + ICONS.close + '</button>' +
          '</div>';
      });
    } else {
      rows = '<p class="pop-hint">' + esc(t('tagManageEmpty')) + '</p>';
    }
    return '<div class="pop-head">' + esc(t('tagManageHead')) + '</div>' + rows +
      '<div class="pop-add"><input id="newTagName" maxlength="20" placeholder="' + esc(t('tagNewPh')) + '" spellcheck="false">' +
      '<button data-create-tag="1" title="' + esc(t('tagAddTitle')) + '">' + ICONS.plus + '</button></div>' +
      '<p class="pop-hint">' + esc(t('tagManageHint')) + '</p>';
  }

  function createTag() {
    var input = $('newTagName');
    if (!input) return;
    var name = input.value.trim();
    if (!name) return;
    var exists = state.tags.some(function (tag) { return tag.name === name; });
    if (exists) {
      showToast(t('tagExists', { name: name }));
      return;
    }
    var color = COLORS[state.tags.length % COLORS.length];
    state.tags.push({ id: uid(), name: name.slice(0, 20), color: color });
    save();
    renderAll();
    reopenTagManager();
    var next = $('newTagName');
    if (next) next.focus();
  }

  function deleteTag(id) {
    var tag = tagById(id);
    if (!tag) return;
    state.tags = state.tags.filter(function (item) { return item.id !== id; });
    state.tasks.forEach(function (task) {
      task.tags = task.tags.filter(function (tagId) { return tagId !== id; });
    });
    if (state.filter === id) state.filter = 'all';
    if (state.addTag === id) state.addTag = state.tags[0] ? state.tags[0].id : null;
    if (editor) editor.tags = editor.tags.filter(function (tagId) { return tagId !== id; });
    save();
    renderAll();
    reopenTagManager();
  }

  function renameTag(id, name) {
    var tag = tagById(id);
    if (!tag) return;
    var clean = (name || '').trim();
    if (!clean) {
      reopenTagManager();
      return;
    }
    if (clean === tag.name) return;
    var duplicate = state.tags.some(function (item) { return item.id !== id && item.name === clean; });
    if (duplicate) {
      showToast(t('tagExists', { name: clean }));
      reopenTagManager();
      return;
    }
    tag.name = clean.slice(0, 20);
    save();
    renderAll();
  }

  function reopenTagManager() {
    var anchor = els.manageTagsBtn;
    if (!anchor) { closePopover(); return; }
    openPopover(tagManagerHtml(), anchor, 'tagManager');
  }

  function onPopoverClick(event) {
    if (event.target.closest('[data-focus-opaque]')) {
      disableFocusOpacity();
      return;
    }
    var tplBtn = event.target.closest('[data-mon-tpl]');
    if (tplBtn) {
      applyMonitorTemplate(tplBtn.getAttribute('data-mon-tpl'));
      return;
    }
    var monNewOpt = event.target.closest('[data-mon-new]');
    if (monNewOpt) {
      var newKind = monNewOpt.getAttribute('data-mon-new');
      if (newKind === 'templates') {
        var tplAnchor = $('monNewBtn') || popoverAnchor;
        if (tplAnchor) {
          openPopover(monitorTemplatesPopoverHtml(), tplAnchor, 'monNew');
        }
        return;
      }
      closePopover();
      if (newKind === 'goal') {
        executeMonitorAction('goal-open-add', null, null);
      } else if (newKind === 'tracker') {
        executeMonitorAction('trk-open-add', null, null);
      }
      return;
    }
    var monPopActBtn = event.target.closest('[data-mon-pop-act]');
    if (monPopActBtn) {
      if (monPopActBtn.disabled) return;
      var popAct = monPopActBtn.getAttribute('data-mon-pop-act');
      var popId = monPopActBtn.getAttribute('data-id');
      closePopover();
      executeMonitorAction(popAct, popId, null);
      return;
    }
    var pick = event.target.closest('[data-pick-tag]');
    if (pick) {
      var id = pick.getAttribute('data-pick-tag');
      state.addTag = id || null;
      save();
      renderAddTag();
      closePopover();
      els.newTask.focus();
      return;
    }
    var del = event.target.closest('[data-tag-del]');
    if (del) {
      deleteTag(del.getAttribute('data-tag-del'));
      return;
    }
    if (event.target.closest('[data-create-tag]')) {
      createTag();
    }
  }

  function applyFocusOpacitySliderValue(rawPct, persist) {
    var pctNum = parseInt(rawPct, 10);
    if (isNaN(pctNum)) return;
    var nextOp = clampFocusOpacity(pctNum / 100);
    state.focusOpacity = nextOp;
    var shownPct = focusOpacityPct(nextOp);
    var valEl = $('focusOpacityVal');
    if (valEl) valEl.textContent = shownPct + '%';
    if (focusMode) {
      if (!focusTranslucent) {
        focusTranslucent = true;
        if (document.body) document.body.classList.add('focus-translucent');
      }
      renderFocusBar();
      post('opacity:' + nextOp.toFixed(2));
    }
    if (persist) {
      save();
    }
  }

  function onPopoverInput(event) {
    if (event.target && event.target.id === 'focusOpacityRange') {
      applyFocusOpacitySliderValue(event.target.value, false);
    }
  }

  function onPopoverChange(event) {
    if (event.target && event.target.id === 'focusOpacityRange') {
      applyFocusOpacitySliderValue(event.target.value, true);
      return;
    }
    if (event.target.hasAttribute('data-tag-name')) {
      renameTag(event.target.getAttribute('data-tag-name'), event.target.value);
    }
  }

  function onPopoverKeyDown(event) {
    if (event.target.id === 'newTagName' && event.key === 'Enter') {
      event.preventDefault();
      createTag();
    } else if (event.key === 'Escape') {
      closePopover();
    }
  }

  /* ---------------- popover ---------------- */

  function isPopoverOpen() {
    return els.popover.classList.contains('show');
  }

  function openPopover(html, anchor, anchorKey) {
    popoverAnchor = anchor || null;
    popoverAnchorKey = anchorKey || null;
    els.popover.innerHTML = html;
    els.popover.classList.add('show');
    var rect = anchor.getBoundingClientRect();
    var width = els.popover.offsetWidth;
    var height = els.popover.offsetHeight;
    var left = rect.left;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - 8 - width;
    if (left < 8) left = 8;
    var top = rect.bottom + 6;
    if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 6);
    els.popover.style.left = left + 'px';
    els.popover.style.top = top + 'px';
  }

  function closePopover() {
    els.popover.classList.remove('show');
    els.popover.innerHTML = '';
    popoverAnchor = null;
    popoverAnchorKey = null;
  }

  /* ---------------- toast ---------------- */

  function showToast(message, actionText, action) {
    els.toast.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = message;
    els.toast.appendChild(span);
    if (actionText && action) {
      var button = document.createElement('button');
      button.textContent = actionText;
      button.addEventListener('click', function () {
        hideToast();
        action();
      });
      els.toast.appendChild(button);
    }
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4500);
  }

  function hideToast() {
    els.toast.classList.remove('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = null;
  }

  function clip(text, length) {
    if (!text) return '';
    return text.length > length ? text.slice(0, length) + '…' : text;
  }

  function focusElement(id) {
    setTimeout(function () {
      var el = $(id);
      if (el) el.focus();
    }, 20);
  }

  /* ---------------- monitors: daily goals & cycle trackers ---------------- */

  function isValidCycle(cycle) {
    return GOAL_CYCLES.indexOf(cycle) >= 0;
  }

  function isValidPeriodKey(cycle, key) {
    if (typeof key !== 'string') return false;
    if (cycle === 'daily' || cycle === 'weekly') return isValidIsoDate(key);
    if (cycle === 'monthly') {
      if (!/^\d{4}-\d{2}$/.test(key)) return false;
      var m = parseInt(key.slice(5, 7), 10);
      return m >= 1 && m <= 12;
    }
    return false;
  }

  function periodKeyForCycle(cycle, dateObj) {
    var d = dateObj || new Date();
    if (cycle === 'none') return '';
    if (cycle === 'monthly') {
      return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
    }
    if (cycle === 'weekly') {
      var offset = (d.getDay() + 6) % 7;
      var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset);
      return monday.getFullYear() + '-' + pad2(monday.getMonth() + 1) + '-' + pad2(monday.getDate());
    }
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function cycleSortWeight(cycle) {
    if (cycle === 'daily') return 1;
    if (cycle === 'weekly') return 2;
    if (cycle === 'monthly') return 3;
    return 4;
  }

  function goalHistorySortKey(entry) {
    if (!entry) return '';
    if (entry.cycle === 'monthly' && typeof entry.period === 'string') {
      return entry.period + '-31';
    }
    return String(entry.period || '');
  }

  function defaultGoalMonitor(lang) {
    var targetLang = (lang === 'zh' || lang === 'en') ? lang : curLang();
    return {
      title: defaultGoalTitleForLang(targetLang),
      collapsed: false,
      items: [],
      history: []
    };
  }

  function defaultTrackerMonitor(lang) {
    var targetLang = (lang === 'zh' || lang === 'en') ? lang : curLang();
    return {
      title: defaultTrackerTitleForLang(targetLang),
      collapsed: false,
      archivedCollapsed: true,
      items: []
    };
  }

  function sanitizeGoalItem(raw, fallbackPeriod) {
    if (!raw || typeof raw !== 'object' || typeof raw.label !== 'string') return null;
    var label = raw.label.trim().slice(0, 24);
    if (!label) return null;
    var cycle = isValidCycle(raw.cycle) ? raw.cycle : 'daily';
    var count = typeof raw.count === 'number' && isFinite(raw.count)
      ? Math.max(0, Math.min(99999, Math.floor(raw.count)))
      : 0;
    var target = typeof raw.target === 'number' && isFinite(raw.target)
      ? Math.max(1, Math.min(99999, Math.floor(raw.target)))
      : 1;
    var step = typeof raw.step === 'number' && isFinite(raw.step)
      ? Math.max(1, Math.min(9999, Math.floor(raw.step)))
      : 1;
    var color = COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue';
    var category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '';
    var unit = typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 8) : '';
    var lastPeriod = '';
    if (cycle !== 'none') {
      if (isValidPeriodKey(cycle, raw.lastPeriod)) {
        lastPeriod = raw.lastPeriod;
      } else if (isValidPeriodKey(cycle, fallbackPeriod)) {
        lastPeriod = fallbackPeriod;
      } else {
        lastPeriod = periodKeyForCycle(cycle);
      }
    }
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid(),
      label: label,
      category: category,
      color: color,
      unit: unit,
      step: step,
      count: count,
      target: target,
      cycle: cycle,
      lastPeriod: lastPeriod
    };
  }

  function sanitizeGoalHistoryItem(raw, fallbackCycle) {
    if (!raw || typeof raw !== 'object' || typeof raw.label !== 'string') return null;
    var label = raw.label.trim().slice(0, 24);
    if (!label) return null;
    var cycle = isValidCycle(raw.cycle) ? raw.cycle : (isValidCycle(fallbackCycle) ? fallbackCycle : 'daily');
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid(),
      label: label,
      category: typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '',
      color: COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue',
      unit: typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 8) : '',
      step: typeof raw.step === 'number' && isFinite(raw.step) ? Math.max(1, Math.min(9999, Math.floor(raw.step))) : 1,
      count: typeof raw.count === 'number' && isFinite(raw.count) ? Math.max(0, Math.min(99999, Math.floor(raw.count))) : 0,
      target: typeof raw.target === 'number' && isFinite(raw.target) ? Math.max(1, Math.min(99999, Math.floor(raw.target))) : 1,
      cycle: cycle
    };
  }

  function pruneGoalHistory(historyInput) {
    var map = {};
    var order = [];

    function mergeRecord(cycle, period, rawItems) {
      if (cycle !== 'daily' && cycle !== 'weekly' && cycle !== 'monthly') return;
      if (!isValidPeriodKey(cycle, period) || !Array.isArray(rawItems)) return;
      var mapKey = cycle + '|' + period;
      if (!map[mapKey]) {
        map[mapKey] = { cycle: cycle, period: period, items: [] };
        order.push(map[mapKey]);
      }
      var bucket = map[mapKey].items;
      rawItems.forEach(function (rawItem) {
        if (bucket.length >= 30) return;
        var item = sanitizeGoalHistoryItem(rawItem, cycle);
        if (!item) return;
        var replaced = false;
        for (var i = 0; i < bucket.length; i++) {
          if (bucket[i].id === item.id) {
            bucket[i] = item;
            replaced = true;
            break;
          }
        }
        if (!replaced) bucket.push(item);
      });
    }

    if (Array.isArray(historyInput)) {
      historyInput.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        mergeRecord(entry.cycle, entry.period, entry.items);
      });
    } else if (historyInput && typeof historyInput === 'object') {
      Object.keys(historyInput).forEach(function (dateKey) {
        if (isValidIsoDate(dateKey) && Array.isArray(historyInput[dateKey])) {
          mergeRecord('daily', dateKey, historyInput[dateKey]);
        }
      });
    }

    order.sort(function (a, b) {
      var ka = goalHistorySortKey(a);
      var kb = goalHistorySortKey(b);
      if (ka < kb) return -1;
      if (ka > kb) return 1;
      return cycleSortWeight(a.cycle) - cycleSortWeight(b.cycle);
    });

    if (order.length > 90) {
      order = order.slice(order.length - 90);
    }
    return order;
  }

  function normalizeGoalMonitor(raw, lang) {
    var base = defaultGoalMonitor(lang);
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.title === 'string' && raw.title.trim()) {
      base.title = raw.title.trim().slice(0, 20);
    }
    base.collapsed = raw.collapsed === true;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      raw.items.forEach(function (entry) {
        if (items.length >= 20) return;
        var sanitized = sanitizeGoalItem(entry, '');
        if (!sanitized) return;
        if (seen[sanitized.id]) sanitized.id = uid();
        seen[sanitized.id] = true;
        items.push(sanitized);
      });
      base.items = items;
    }
    base.history = pruneGoalHistory(raw.history);
    return base;
  }

  function migrateTwitterMonitor(raw, lang) {
    var base = defaultGoalMonitor(lang);
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    var lastDate = isValidIsoDate(raw.lastDate) ? raw.lastDate : todayIso();
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      raw.items.forEach(function (entry) {
        if (items.length >= 20) return;
        if (!entry || typeof entry !== 'object') return;
        var migrated = sanitizeGoalItem({
          id: entry.id,
          label: entry.label,
          category: '',
          color: 'blue',
          unit: '',
          step: 1,
          count: entry.count,
          target: entry.target,
          cycle: 'daily',
          lastPeriod: lastDate
        }, lastDate);
        if (!migrated) return;
        if (seen[migrated.id]) migrated.id = uid();
        seen[migrated.id] = true;
        items.push(migrated);
      });
      base.items = items;
    }
    base.history = pruneGoalHistory(raw.history);
    return base;
  }

  function calcUpDaysFromDate(dateStr, todayStr) {
    var d = diffDays(todayStr || todayIso(), dateStr);
    return d < 0 ? 0 : (d + 1);
  }

  function sanitizeTrackerItem(raw, fallbackDate) {
    if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string') return null;
    var name = raw.name.trim().slice(0, 40);
    if (!name) return null;
    var id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 40) : uid();
    var category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 16) : '';
    var color = COLORS.indexOf(raw.color) >= 0 ? raw.color : 'blue';
    var mode = raw.mode === 'down' ? 'down' : 'up';
    var today = fallbackDate || todayIso();
    var date = isValidIsoDate(raw.date) ? raw.date : (isValidIsoDate(raw.startDate) ? raw.startDate : today);
    var status = (mode === 'up' && raw.status === 'paused') ? 'paused' : 'active';
    var pausedDays = null;
    if (mode === 'up' && status === 'paused') {
      if (typeof raw.pausedDays === 'number' && isFinite(raw.pausedDays) && raw.pausedDays >= 0) {
        pausedDays = Math.floor(raw.pausedDays);
      } else {
        pausedDays = calcUpDaysFromDate(date, today);
      }
    }
    var archived = raw.archived === true;
    var archivedDays = null;
    if (archived && mode === 'up') {
      if (typeof raw.archivedDays === 'number' && isFinite(raw.archivedDays) && raw.archivedDays >= 0) {
        archivedDays = Math.floor(raw.archivedDays);
      } else if (status === 'paused' && pausedDays != null) {
        archivedDays = pausedDays;
      } else {
        archivedDays = calcUpDaysFromDate(date, today);
      }
    }
    return {
      id: id,
      name: name,
      category: category,
      color: color,
      mode: mode,
      date: date,
      status: status,
      pausedDays: pausedDays,
      archived: archived,
      archivedDays: archivedDays
    };
  }

  function normalizeTrackerMonitor(raw, lang) {
    var base = defaultTrackerMonitor(lang);
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.title === 'string' && raw.title.trim()) {
      base.title = raw.title.trim().slice(0, 20);
    }
    base.collapsed = raw.collapsed === true;
    base.archivedCollapsed = raw.archivedCollapsed !== false;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      var today = todayIso();
      raw.items.forEach(function (entry) {
        if (items.length >= 50) return;
        var item = sanitizeTrackerItem(entry, today);
        if (!item) return;
        if (seen[item.id]) item.id = uid();
        seen[item.id] = true;
        items.push(item);
      });
      base.items = items;
    }
    return base;
  }

  function migrateProjectMonitor(raw, lang) {
    var base = defaultTrackerMonitor(lang);
    if (!raw || typeof raw !== 'object') return base;
    base.collapsed = raw.collapsed === true;
    base.archivedCollapsed = true;
    if (Array.isArray(raw.items)) {
      var items = [];
      var seen = {};
      var today = todayIso();
      raw.items.forEach(function (entry) {
        if (items.length >= 50) return;
        if (!entry || typeof entry !== 'object') return;
        var migrated = sanitizeTrackerItem({
          id: entry.id,
          name: entry.name,
          category: '',
          color: 'blue',
          mode: 'up',
          date: entry.startDate,
          status: entry.status,
          pausedDays: entry.pausedDays,
          archived: false,
          archivedDays: null
        }, today);
        if (!migrated) return;
        if (seen[migrated.id]) migrated.id = uid();
        seen[migrated.id] = true;
        items.push(migrated);
      });
      base.items = items;
    }
    return base;
  }

  function appendGoalHistorySnapshot(historyList, cycle, period, item) {
    if (cycle !== 'daily' && cycle !== 'weekly' && cycle !== 'monthly') return;
    if (!isValidPeriodKey(cycle, period) || !item) return;
    var targetRecord = null;
    for (var i = 0; i < historyList.length; i++) {
      if (historyList[i].cycle === cycle && historyList[i].period === period) {
        targetRecord = historyList[i];
        break;
      }
    }
    if (!targetRecord) {
      targetRecord = { cycle: cycle, period: period, items: [] };
      historyList.push(targetRecord);
    }
    var snap = {
      id: item.id,
      label: item.label,
      category: item.category || '',
      color: item.color || 'blue',
      unit: item.unit || '',
      step: item.step || 1,
      count: item.count || 0,
      target: item.target || 1,
      cycle: cycle
    };
    for (var j = 0; j < targetRecord.items.length; j++) {
      if (targetRecord.items[j].id === snap.id) {
        targetRecord.items[j] = snap;
        return;
      }
    }
    if (targetRecord.items.length < 30) {
      targetRecord.items.push(snap);
    }
  }

  function syncGoalRollover(nowDateObj) {
    if (!state || !state.goalMonitor) return false;
    var gm = state.goalMonitor;
    var now = nowDateObj || new Date();
    var changed = false;
    if (!Array.isArray(gm.history)) {
      gm.history = [];
      changed = true;
    }
    gm.items.forEach(function (it) {
      if (!isValidCycle(it.cycle)) {
        it.cycle = 'daily';
        changed = true;
      }
      if (it.cycle === 'none') {
        if (it.lastPeriod !== '') {
          it.lastPeriod = '';
          changed = true;
        }
        return;
      }
      var curPeriod = periodKeyForCycle(it.cycle, now);
      if (!isValidPeriodKey(it.cycle, it.lastPeriod)) {
        it.lastPeriod = curPeriod;
        changed = true;
        return;
      }
      if (it.lastPeriod < curPeriod) {
        appendGoalHistorySnapshot(gm.history, it.cycle, it.lastPeriod, it);
        it.count = 0;
        it.lastPeriod = curPeriod;
        changed = true;
      }
    });
    if (changed) {
      gm.history = pruneGoalHistory(gm.history);
    }
    return changed;
  }

  function calcTrackerUpDays(item, todayStr) {
    if (!item) return 0;
    if (item.archived && typeof item.archivedDays === 'number' && isFinite(item.archivedDays) && item.archivedDays >= 0) {
      return Math.floor(item.archivedDays);
    }
    if (item.status === 'paused') {
      return (typeof item.pausedDays === 'number' && isFinite(item.pausedDays) && item.pausedDays >= 0)
        ? Math.floor(item.pausedDays)
        : 0;
    }
    return calcUpDaysFromDate(item.date, todayStr);
  }

  function trackerPillInfo(item, todayStr) {
    var today = todayStr || todayIso();
    if (!item) return { text: t('monDayUp', { n: 0 }), stateClass: '' };
    if (item.mode === 'down') {
      if (item.archived) {
        return { text: t('monDownArchTarget', { date: item.date }), stateClass: '' };
      }
      var diff = diffDays(item.date, today);
      if (diff > 0) return { text: t('monDownLeft', { n: diff }), stateClass: '' };
      if (diff === 0) return { text: t('monDownToday'), stateClass: ' is-today' };
      return { text: t('monDownOverdue', { n: Math.abs(diff) }), stateClass: ' is-overdue' };
    }
    var days = calcTrackerUpDays(item, today);
    var isPaused = !item.archived && item.status === 'paused';
    return { text: isPaused ? t('monDayPaused', { n: days }) : t('monDayUp', { n: days }), stateClass: '' };
  }

  /* ---------------- auto-archive (monthly schedule) ---------------- */

  function isValidTimeHm(str) {
    return typeof str === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(str);
  }

  function isValidYm(str) {
    return typeof str === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(str);
  }

  function scheduledArchiveDate(year, month0, day, timeStr) {
    var daysInMonth = new Date(year, month0 + 1, 0).getDate();
    var actualDay = Math.min(Math.max(1, day), daysInMonth);
    var hh = 0;
    var mm = 0;
    if (isValidTimeHm(timeStr)) {
      hh = parseInt(timeStr.slice(0, 2), 10);
      mm = parseInt(timeStr.slice(3, 5), 10);
    }
    return new Date(year, month0, actualDay, hh, mm, 0, 0);
  }

  function ymOfDate(dateObj) {
    return dateObj.getFullYear() + '-' + pad2(dateObj.getMonth() + 1);
  }

  function prevYmOfDate(dateObj) {
    return ymOfDate(new Date(dateObj.getFullYear(), dateObj.getMonth() - 1, 1));
  }

  function baselineLastCycle(day, timeStr, nowDateObj) {
    var now = nowDateObj || new Date();
    var thisTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), day, timeStr);
    return now.getTime() >= thisTarget.getTime() ? ymOfDate(now) : prevYmOfDate(now);
  }

  function defaultAutoArchive(nowDateObj) {
    return {
      enabled: true,
      day: 1,
      time: '00:00',
      lastCycle: baselineLastCycle(1, '00:00', nowDateObj || new Date())
    };
  }

  function normalizeAutoArchive(raw, nowDateObj) {
    var now = nowDateObj || new Date();
    if (!raw || typeof raw !== 'object') {
      return defaultAutoArchive(now);
    }
    var enabled = typeof raw.enabled === 'boolean' ? raw.enabled : true;
    var day = (typeof raw.day === 'number' && isFinite(raw.day))
      ? Math.max(1, Math.min(31, Math.floor(raw.day)))
      : 1;
    var time = isValidTimeHm(raw.time) ? raw.time : '00:00';
    var lastCycle = isValidYm(raw.lastCycle) ? raw.lastCycle : baselineLastCycle(day, time, now);
    return {
      enabled: enabled,
      day: day,
      time: time,
      lastCycle: lastCycle
    };
  }

  function syncAutoArchive(nowDateObj) {
    if (!state || !state.autoArchive) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var aa = state.autoArchive;
    if (!aa.enabled) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var now = nowDateObj || new Date();
    var monthTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), aa.day, aa.time);
    var dueYm = now.getTime() >= monthTarget.getTime() ? ymOfDate(now) : prevYmOfDate(now);
    if (aa.lastCycle >= dueYm) {
      return { changed: false, count: 0, archivedIds: [] };
    }
    var archivedIds = [];
    state.tasks.forEach(function (task) {
      if (task.done && !task.archived) {
        task.archived = true;
        archivedIds.push(task.id);
      }
    });
    aa.lastCycle = dueYm;
    return { changed: true, count: archivedIds.length, archivedIds: archivedIds };
  }

  function nextAutoArchiveLabel(aa, nowDateObj) {
    if (!aa || !aa.enabled) return t('setAaOff');
    var now = nowDateObj || new Date();
    var thisTarget = scheduledArchiveDate(now.getFullYear(), now.getMonth(), aa.day, aa.time);
    var nextDate = (aa.lastCycle < ymOfDate(now) && now.getTime() < thisTarget.getTime())
      ? thisTarget
      : scheduledArchiveDate(now.getFullYear(), now.getMonth() + 1, aa.day, aa.time);
    if (isEn()) {
      return MONTHS_EN[nextDate.getMonth()] + ' ' + nextDate.getDate() + ', ' +
        nextDate.getFullYear() + ' ' + pad2(nextDate.getHours()) + ':' + pad2(nextDate.getMinutes());
    }
    return nextDate.getFullYear() + ' 年 ' + (nextDate.getMonth() + 1) + ' 月 ' +
      nextDate.getDate() + ' 日 ' + pad2(nextDate.getHours()) + ':' + pad2(nextDate.getMinutes());
  }

  function notifyAutoArchiveToast(aaRes) {
    if (!aaRes || !aaRes.count) return;
    var ids = aaRes.archivedIds.slice();
    showToast(t('setAaToastAuto', { n: ids.length }), t('undo'), function () {
      var restored = 0;
      ids.forEach(function (id) {
        var task = taskById(id);
        if (task && task.archived) {
          task.archived = false;
          restored++;
        }
      });
      if (restored > 0) {
        save();
        renderAll();
      }
    });
  }

  function isMonitorEditingActive() {
    if (!els.monitorsPanel) return false;
    var active = document.activeElement;
    return !!(active && els.monitorsPanel.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
  }

  function isSettingsEditingActive() {
    if (!els.settingsBody) return false;
    var active = document.activeElement;
    return !!(active && els.settingsBody.contains(active) && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
  }

  function checkDateTick() {
    var now = new Date();
    var nowDate = dateKeyOfDate(now);
    var dateChanged = nowDate !== lastObservedDate;
    var rolled = syncGoalRollover(now);
    var aaRes = syncAutoArchive(now);
    if (!rolled && !aaRes.changed && !dateChanged) {
      return;
    }
    lastObservedDate = nowDate;
    if (aaRes.count > 0) {
      var idMap = {};
      aaRes.archivedIds.forEach(function (id) { idMap[id] = true; });
      clearEditingForArchivedIds(idMap);
    }
    if (rolled || aaRes.changed) {
      save();
    }
    if (dateChanged) {
      renderHeader();
    }
    if ((rolled || dateChanged) && !isMonitorEditingActive()) {
      renderMonitors();
    }
    if (aaRes.count > 0) {
      renderFilters();
      renderList();
      renderFooter();
      if (compactMode) renderCompact();
    }
    if ((rolled || dateChanged || aaRes.count > 0) && historyOpen) {
      renderHistory();
    }
    if ((aaRes.changed || dateChanged) && settingsOpen && !isSettingsEditingActive()) {
      renderSettings();
    }
    if (aaRes.count > 0) {
      notifyAutoArchiveToast(aaRes);
    }
  }

  function startRolloverWatcher() {
    if (rolloverTimer) clearInterval(rolloverTimer);
    rolloverTimer = setInterval(checkDateTick, 60000);
  }

  function goalItemById(id) {
    var items = state.goalMonitor ? state.goalMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function trackerItemById(id) {
    var items = state.trackerMonitor ? state.trackerMonitor.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function colorPickerHtml(selectedColor, fieldName) {
    var html = '<div class="bt-mon-color-pick" role="radiogroup" aria-label="' + esc(t('monColorAria')) + '">';
    COLORS.forEach(function (c) {
      var on = c === selectedColor;
      html += '<button type="button" class="bt-mon-color-opt c-' + c + (on ? ' is-on' : '') + '" data-mon-action="pick-color" data-field="' + fieldName + '" data-color="' + c + '" title="' + c + '" aria-checked="' + (on ? 'true' : 'false') + '"></button>';
    });
    return html + '</div>';
  }

  function renderMonitorTitleEditHtml(sec, value) {
    var inputId = sec === 'goal' ? 'monGoalTitleInput' : 'monTrkTitleInput';
    return '<div class="bt-mon-sec-title-form" data-mon-form="title">' +
      '<input id="' + inputId + '" class="bt-mon-input title-edit" type="text" maxlength="20" autocomplete="off" placeholder="' + esc(t('monTitlePh')) + '" data-mon-field="sec-title" value="' + esc(value) + '">' +
      '<button type="button" class="bt-mon-btn" data-mon-action="title-cancel">' + esc(t('cancel')) + '</button>' +
      '<button type="button" class="bt-mon-btn primary" data-mon-action="title-save">' + esc(t('confirm')) + '</button>' +
    '</div>';
  }

  function renderGoalEditorForm(ed) {
    var cycleOpts = GOAL_CYCLES.map(function (c) {
      return '<option value="' + c + '"' + (ed.cycle === c ? ' selected' : '') + '>' + esc(cycleLabel(c)) + '</option>';
    }).join('');
    var extraHtml = '';
    if (ed.expanded) {
      extraHtml = '<div class="bt-mon-form-extra">' +
        '<div class="bt-mon-form-row">' +
          '<input id="monGoalUnitInput" class="bt-mon-input unit" type="text" maxlength="8" autocomplete="off" placeholder="' + esc(t('monGoalUnitPh')) + '" title="' + esc(t('monGoalUnitTip')) + '" data-mon-field="goal-unit" value="' + esc(ed.unit) + '">' +
          '<input id="monGoalStepInput" class="bt-mon-input step" type="number" min="1" max="9999" step="1" placeholder="' + esc(t('monGoalStepPh')) + '" title="' + esc(t('monGoalStepTip')) + '" data-mon-field="goal-step" value="' + esc(ed.step) + '">' +
          '<select id="monGoalCycleSelect" class="bt-mon-select" title="' + esc(t('monGoalCycleTip')) + '" data-mon-field="goal-cycle">' + cycleOpts + '</select>' +
        '</div>' +
        '<div class="bt-mon-form-row">' +
          '<input id="monGoalCategoryInput" class="bt-mon-input cat" type="text" maxlength="16" autocomplete="off" placeholder="' + esc(t('monGoalCatPh')) + '" data-mon-field="goal-category" value="' + esc(ed.category) + '">' +
          colorPickerHtml(ed.color, 'goal') +
        '</div>' +
      '</div>';
    }
    return '<div class="bt-mon-form" data-mon-form="goal">' +
      '<div class="bt-mon-form-main">' +
        '<input id="monGoalLabelInput" class="bt-mon-input" type="text" maxlength="24" autocomplete="off" placeholder="' + esc(t('monGoalNamePh')) + '" data-mon-field="goal-label" value="' + esc(ed.label) + '">' +
        '<input id="monGoalTargetInput" class="bt-mon-input num" type="number" min="1" max="99999" step="1" placeholder="' + esc(t('monGoalTargetPh')) + '" title="' + esc(t('monGoalTargetTip')) + '" data-mon-field="goal-target" value="' + esc(ed.target) + '">' +
        '<button type="button" class="bt-mon-more-btn' + (ed.expanded ? ' is-open' : '') + '" data-mon-action="goal-toggle-more" title="' + esc(t('monMoreTip')) + '">' + esc(ed.expanded ? t('monCollapse') : t('monMore')) + '</button>' +
        '<div class="bt-mon-form-actions">' +
          '<button type="button" class="bt-mon-btn" data-mon-action="goal-cancel">' + esc(t('cancel')) + '</button>' +
          '<button type="button" class="bt-mon-btn primary" data-mon-action="goal-save">' + esc(t('save')) + '</button>' +
        '</div>' +
      '</div>' +
      extraHtml +
    '</div>';
  }

  function renderTrackerEditorForm(ed) {
    var isDown = ed.mode === 'down';
    var extraHtml = '';
    if (ed.expanded) {
      extraHtml = '<div class="bt-mon-form-extra">' +
        '<div class="bt-mon-form-row">' +
          '<input id="monTrkCategoryInput" class="bt-mon-input cat" type="text" maxlength="16" autocomplete="off" placeholder="' + esc(t('monTrkCatPh')) + '" data-mon-field="trk-category" value="' + esc(ed.category) + '">' +
          colorPickerHtml(ed.color, 'trk') +
        '</div>' +
      '</div>';
    }
    return '<div class="bt-mon-form" data-mon-form="trk">' +
      '<div class="bt-mon-form-main">' +
        '<input id="monTrkNameInput" class="bt-mon-input" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(t('monTrkNamePh')) + '" data-mon-field="trk-name" value="' + esc(ed.name) + '">' +
        '<div class="bt-mon-mode-seg" role="group" aria-label="' + esc(t('monTrkModeAria')) + '">' +
          '<button type="button" class="bt-mon-mode-btn' + (!isDown ? ' is-on' : '') + '" data-mon-action="trk-set-mode" data-mode="up">' + esc(t('monTrkUp')) + '</button>' +
          '<button type="button" class="bt-mon-mode-btn' + (isDown ? ' is-on' : '') + '" data-mon-action="trk-set-mode" data-mode="down">' + esc(t('monTrkDown')) + '</button>' +
        '</div>' +
        '<input id="monTrkDateInput" class="bt-mon-input date" type="date" title="' + esc(isDown ? t('monTrkDateDownTip') : t('monTrkDateUpTip')) + '" data-mon-field="trk-date" value="' + esc(ed.date) + '">' +
        '<button type="button" class="bt-mon-more-btn' + (ed.expanded ? ' is-open' : '') + '" data-mon-action="trk-toggle-more" title="' + esc(t('monMoreTip')) + '">' + esc(ed.expanded ? t('monCollapse') : t('monMore')) + '</button>' +
        '<div class="bt-mon-form-actions">' +
          '<button type="button" class="bt-mon-btn" data-mon-action="trk-cancel">' + esc(t('cancel')) + '</button>' +
          '<button type="button" class="bt-mon-btn primary" data-mon-action="trk-save">' + esc(t('save')) + '</button>' +
        '</div>' +
      '</div>' +
      extraHtml +
    '</div>';
  }

  function monitorNewMenuPopoverHtml() {
    return '<div class="pop-head">' + esc(t('monPopMenuTitle')) + '</div>' +
      '<button type="button" class="pop-opt" data-mon-new="goal">' + ICONS.plus + '<span>' + esc(t('monPopNewGoal')) + '</span></button>' +
      '<button type="button" class="pop-opt" data-mon-new="tracker">' + ICONS.plus + '<span>' + esc(t('monPopNewTracker')) + '</span></button>' +
      '<div class="pop-sep"></div>' +
      '<button type="button" class="pop-opt" data-mon-new="templates">' + ICONS.templates + '<span>' + esc(t('monPopApplyTpl')) + '</span></button>';
  }

  function goalMenuPopoverHtml(item) {
    var decDisabled = item.count <= 0;
    var step = item.step || 1;
    return '<div class="pop-head">' + esc(clip(item.label, 18)) + '</div>' +
      '<button type="button" class="pop-opt" data-mon-pop-act="goal-dec" data-id="' + esc(item.id) + '"' + (decDisabled ? ' disabled aria-disabled="true"' : '') + '>' + ICONS.minus + '<span>' + esc(t('monActDecStep', { step: step })) + '</span></button>' +
      '<button type="button" class="pop-opt" data-mon-pop-act="goal-open-edit" data-id="' + esc(item.id) + '">' + ICONS.pencil + '<span>' + esc(t('monActEditGoal')) + '</span></button>' +
      '<div class="pop-sep"></div>' +
      '<button type="button" class="pop-opt danger" data-mon-pop-act="goal-del" data-id="' + esc(item.id) + '">' + ICONS.trash + '<span>' + esc(t('monActDelete')) + '</span></button>';
  }

  function trackerMenuPopoverHtml(item) {
    if (item.archived) {
      return '<div class="pop-head">' + esc(clip(item.name, 18)) + '</div>' +
        '<button type="button" class="pop-opt" data-mon-pop-act="trk-restore" data-id="' + esc(item.id) + '">' + ICONS.play + '<span>' + esc(t('monActRestore')) + '</span></button>' +
        '<div class="pop-sep"></div>' +
        '<button type="button" class="pop-opt danger" data-mon-pop-act="trk-del" data-id="' + esc(item.id) + '">' + ICONS.trash + '<span>' + esc(t('monActDelete')) + '</span></button>';
    }
    var isDown = item.mode === 'down';
    var isPaused = !isDown && item.status === 'paused';
    return '<div class="pop-head">' + esc(clip(item.name, 18)) + '</div>' +
      (!isDown
        ? '<button type="button" class="pop-opt" data-mon-pop-act="trk-toggle-pause" data-id="' + esc(item.id) + '">' + (isPaused ? ICONS.play : ICONS.pause) + '<span>' + esc(isPaused ? t('monActResume') : t('monActPause')) + '</span></button>'
        : '') +
      '<button type="button" class="pop-opt" data-mon-pop-act="trk-open-edit" data-id="' + esc(item.id) + '">' + ICONS.pencil + '<span>' + esc(t('monActEditTrk')) + '</span></button>' +
      '<button type="button" class="pop-opt" data-mon-pop-act="trk-archive" data-id="' + esc(item.id) + '">' + ICONS.archive + '<span>' + esc(t('monActArchive')) + '</span></button>' +
      '<div class="pop-sep"></div>' +
      '<button type="button" class="pop-opt danger" data-mon-pop-act="trk-del" data-id="' + esc(item.id) + '">' + ICONS.trash + '<span>' + esc(t('monActDelete')) + '</span></button>';
  }

  function renderMonitors() {
    if (!els.monitorsPanel) return;
    var prevBody = els.monitorsPanel.querySelector('.bt-mon-body');
    var prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    var gm = state.goalMonitor || defaultGoalMonitor();
    var trk = state.trackerMonitor || defaultTrackerMonitor();
    var today = todayIso();
    var isTabs = state.layoutMode === 'tabs';
    var monExpanded = isTabs || !state.monitorsCollapsed;

    els.monitorsPanel.classList.toggle('is-collapsed', !isTabs && !!state.monitorsCollapsed);

    var goalDoneCount = 0;
    gm.items.forEach(function (it) {
      if (it.count >= it.target) goalDoneCount++;
    });
    var allGoalDone = gm.items.length > 0 && goalDoneCount === gm.items.length;

    var activeTrackers = [];
    var archivedTrackers = [];
    trk.items.forEach(function (item) {
      if (item.archived) archivedTrackers.push(item);
      else activeTrackers.push(item);
    });

    var summaryParts = [];
    if (gm.items.length > 0) {
      var firstParts = [];
      for (var s = 0; s < gm.items.length && s < 2; s++) {
        firstParts.push(esc(gm.items[s].label) + ' ' + gm.items[s].count + '/' + gm.items[s].target);
      }
      if (gm.items.length > 2) firstParts.push('+' + (gm.items.length - 2));
      summaryParts.push('<b class="' + (allGoalDone ? 'is-done' : '') + '">' + firstParts.join(' · ') + '</b>');
    } else {
      summaryParts.push(esc(t('monSummaryItems0', { title: gm.title })));
    }
    summaryParts.push(esc(trk.title) + ' <b>' + activeTrackers.length + '</b>');

    var html = '';
    html += '<div class="bt-mon-bar">' +
      (isTabs
        ? '<div class="bt-mon-bar-toggle is-static">' +
            '<span class="bt-mon-bar-title">' + esc(t('monPanelTitle')) + '</span>' +
            '<span class="bt-mon-bar-summary">' + summaryParts.join(' · ') + '</span>' +
          '</div>'
        : '<button type="button" class="bt-mon-bar-toggle" data-mon-action="toggle-panel" aria-expanded="' + (!state.monitorsCollapsed ? 'true' : 'false') + '" title="' + esc(state.monitorsCollapsed ? t('monPanelExpand') : t('monPanelCollapse')) + '">' +
            '<span class="bt-mon-chev' + (state.monitorsCollapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span class="bt-mon-bar-title">' + esc(t('monPanelTitle')) + '</span>' +
            '<span class="bt-mon-bar-summary">' + summaryParts.join(' · ') + '</span>' +
          '</button>') +
      '<button type="button" id="monNewBtn" class="bt-mon-new-btn bt-mon-edit-only" data-mon-action="open-new-menu" data-popover-anchor="monNew" title="' + esc(t('monNewTip')) + '">' + esc(t('monNewBtn')) + '</button>' +
    '</div>';

    if (monExpanded) {
      var bothEmpty = gm.items.length === 0 && trk.items.length === 0 && !monGoalEditor && !monTrkEditor && !monTitleEditor;
      html += '<div class="bt-mon-body">';

      if (bothEmpty) {
        html += '<div class="bt-mon-empty-guide">' +
          '<p class="bt-mon-guide-text">' + esc(t('monEmptyGuideText')) + '</p>' +
          '<div class="bt-mon-guide-actions">' +
            (state.locked
              ? '<button type="button" class="bt-mon-guide-btn" data-mon-action="guide-unlock">' + esc(t('monEmptyGuideUnlock')) + '</button>'
              : '<button type="button" class="bt-mon-guide-btn" data-mon-action="guide-templates" data-popover-anchor="monNew">' + esc(t('monEmptyGuideTpl')) + '</button>') +
          '</div>' +
        '</div>' +
        '</div>';
        els.monitorsPanel.innerHTML = html;
        if (prevScrollTop > 0) {
          var nextBodyEmpty = els.monitorsPanel.querySelector('.bt-mon-body');
          if (nextBodyEmpty) nextBodyEmpty.scrollTop = prevScrollTop;
        }
        renderMainTabs();
        renderCompactPinButtons();
        if (compactMode) renderCompact();
        return;
      }

      /* Section 1: Goal Monitor */
      html += '<div class="bt-mon-sec' + (gm.collapsed ? ' is-collapsed' : '') + '">';
      if (!state.locked && monTitleEditor && monTitleEditor.sec === 'goal') {
        html += renderMonitorTitleEditHtml('goal', monTitleEditor.value);
      } else {
        html += '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-goal" aria-expanded="' + (!gm.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (gm.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span class="bt-mon-sec-title-text">' + esc(gm.title) + '</span>' +
            '<span class="bt-mon-badge' + (allGoalDone ? ' is-done' : '') + '">' + esc(t('monBadgeDone', { done: goalDoneCount, total: gm.items.length })) + '</span>' +
          '</button>' +
          '<button type="button" class="bt-sec-pin-btn' + (state.compactPin === 'goals' ? ' is-pinned' : '') + '" data-pin-sec="goals" aria-pressed="' + (state.compactPin === 'goals' ? 'true' : 'false') + '" title="' + esc(state.compactPin === 'goals' ? t('secUnpinTip') : t('secPinTip')) + '">' + ICONS.pinMini + '</button>' +
          '<div class="bt-mon-sec-ops bt-mon-edit-only">' +
            '<button type="button" class="bt-mon-icon-btn" data-mon-action="goal-edit-title" title="' + esc(t('monEditTitleTip')) + '">' + ICONS.pencil + '</button>' +
          '</div>' +
        '</div>';
      }

      if (!gm.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (gm.items.length === 0 && (!monGoalEditor || monGoalEditor.mode !== 'add')) {
          html += '<div class="bt-mon-empty">' + esc(state.locked ? t('monGoalEmptyLocked') : t('monGoalEmptyUnlocked')) + '</div>';
        }
        gm.items.forEach(function (it) {
          if (!state.locked && monGoalEditor && monGoalEditor.mode === 'edit' && monGoalEditor.id === it.id) {
            html += renderGoalEditorForm(monGoalEditor);
            return;
          }
          var reached = it.count >= it.target;
          var decDisabled = it.count <= 0;
          var unitText = it.unit ? (' ' + it.unit) : '';
          var cycleTag = it.cycle !== 'daily' ? '<span class="bt-mon-cycle-tag">' + esc(cycleShort(it.cycle)) + '</span>' : '';
          var catTag = it.category ? '<span class="bt-mon-cat-pill c-' + it.color + '">' + esc(it.category) + '</span>' : '';
          var stepLabel = it.step > 1 ? t('monStepSuffix', { step: it.step }) : '';
          var tip = it.label + (it.category ? (' [' + it.category + ']') : '') + ' · ' + cycleLabel(it.cycle) + ' ' + it.count + '/' + it.target + unitText + stepLabel;

          html += '<div class="bt-mon-goal-row' + (reached ? ' is-done' : '') + '">' +
            '<div class="bt-mon-goal-left" title="' + esc(tip) + '">' +
              (reached
                ? '<span class="bt-mon-goal-check c-' + it.color + '">' + ICONS.subcheck + '</span>'
                : '<span class="bt-mon-dot c-' + it.color + '"></span>') +
              '<span class="bt-mon-goal-label">' + esc(it.label) + '</span>' +
              catTag +
              cycleTag +
            '</div>' +
            '<div class="bt-mon-goal-right">' +
              '<span class="bt-mon-goal-ratio">' + it.count + ' / ' + it.target + (it.unit ? '<span class="bt-mon-unit">' + esc(it.unit) + '</span>' : '') + '</span>' +
              (state.locked
                ? '<button type="button" class="bt-mon-step-btn bt-mon-dec-hover' + (decDisabled ? ' is-disabled' : '') + '" data-mon-action="goal-dec" data-id="' + esc(it.id) + '"' + (decDisabled ? ' disabled aria-disabled="true"' : '') + ' title="' + esc(t('monStepDec', { step: it.step })) + '">−</button>'
                : '') +
              '<button type="button" class="bt-mon-step-btn plus" data-mon-action="goal-inc" data-id="' + esc(it.id) + '" title="' + esc(t('monStepInc', { step: it.step })) + '">+</button>' +
              (!state.locked
                ? '<button type="button" class="bt-mon-more-menu-btn bt-mon-edit-only" data-mon-action="open-goal-menu" data-id="' + esc(it.id) + '" data-popover-anchor="goalMenu" title="' + esc(t('monMoreAria')) + '" aria-label="' + esc(t('monMoreAria')) + '">' + ICONS.moreDots + '</button>'
                : '') +
            '</div>' +
          '</div>';
        });
        if (!state.locked && monGoalEditor && monGoalEditor.mode === 'add') {
          html += renderGoalEditorForm(monGoalEditor);
        }
        html += '</div>';
      }
      html += '</div>';

      /* Section 2: Cycle Tracker Monitor */
      html += '<div class="bt-mon-sec' + (trk.collapsed ? ' is-collapsed' : '') + '">';
      if (!state.locked && monTitleEditor && monTitleEditor.sec === 'trk') {
        html += renderMonitorTitleEditHtml('trk', monTitleEditor.value);
      } else {
        html += '<div class="bt-mon-sec-head">' +
          '<button type="button" class="bt-mon-sec-toggle" data-mon-action="toggle-tracker" aria-expanded="' + (!trk.collapsed ? 'true' : 'false') + '">' +
            '<span class="bt-mon-chev' + (trk.collapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
            '<span class="bt-mon-sec-title-text">' + esc(trk.title) + '</span>' +
            '<span class="bt-mon-badge">' + activeTrackers.length + '</span>' +
          '</button>' +
          '<button type="button" class="bt-sec-pin-btn' + (state.compactPin === 'trackers' ? ' is-pinned' : '') + '" data-pin-sec="trackers" aria-pressed="' + (state.compactPin === 'trackers' ? 'true' : 'false') + '" title="' + esc(state.compactPin === 'trackers' ? t('secUnpinTip') : t('secPinTip')) + '">' + ICONS.pinMini + '</button>' +
          '<div class="bt-mon-sec-ops bt-mon-edit-only">' +
            '<button type="button" class="bt-mon-icon-btn" data-mon-action="trk-edit-title" title="' + esc(t('monEditTitleTip')) + '">' + ICONS.pencil + '</button>' +
          '</div>' +
        '</div>';
      }

      if (!trk.collapsed) {
        html += '<div class="bt-mon-sec-content">';
        if (activeTrackers.length === 0 && (!monTrkEditor || monTrkEditor.modeForm !== 'add')) {
          html += '<div class="bt-mon-empty">' + esc(state.locked ? t('monTrkEmptyLocked') : t('monTrkEmptyUnlocked')) + '</div>';
        }
        html += '<div class="bt-mon-trk-list">';
        activeTrackers.forEach(function (item) {
          if (!state.locked && monTrkEditor && monTrkEditor.modeForm === 'edit' && monTrkEditor.id === item.id) {
            html += renderTrackerEditorForm(monTrkEditor);
            return;
          }
          var isDown = item.mode === 'down';
          var isPaused = !isDown && item.status === 'paused';
          var pill = trackerPillInfo(item, today);
          var tip = item.name + (item.category ? (' [' + item.category + ']') : '') + ' · ' + (isDown
            ? t('monTipDownDate', { date: item.date })
            : t('monTipUpDate', { date: item.date, status: isPaused ? t('monPausedSuffix') : t('monActiveSuffix') }));

          html += '<div class="bt-mon-trk-row' + (isPaused ? ' is-paused' : '') + (isDown ? ' is-down' : '') + '" title="' + esc(tip) + '">' +
            '<div class="bt-mon-trk-info">' +
              '<span class="bt-mon-dot c-' + item.color + (isPaused ? ' is-paused' : '') + '"></span>' +
              '<span class="bt-mon-trk-name">' + esc(item.name) + '</span>' +
            '</div>' +
            '<div class="bt-mon-trk-right">' +
              '<span class="bt-mon-day-pill' + pill.stateClass + '">' + esc(pill.text) + '</span>' +
              (!state.locked
                ? '<button type="button" class="bt-mon-more-menu-btn bt-mon-edit-only" data-mon-action="open-trk-menu" data-id="' + esc(item.id) + '" data-popover-anchor="trkMenu" title="' + esc(t('monMoreAria')) + '" aria-label="' + esc(t('monMoreAria')) + '">' + ICONS.moreDots + '</button>'
                : '') +
            '</div>' +
          '</div>';
        });
        html += '</div>';

        if (!state.locked && monTrkEditor && monTrkEditor.modeForm === 'add') {
          html += renderTrackerEditorForm(monTrkEditor);
        }

        if (archivedTrackers.length > 0) {
          html += '<div class="bt-mon-archived-sec' + (trk.archivedCollapsed ? ' is-collapsed' : '') + '">' +
            '<button type="button" class="bt-mon-archived-toggle" data-mon-action="toggle-trk-archived" aria-expanded="' + (!trk.archivedCollapsed ? 'true' : 'false') + '">' +
              '<span class="bt-mon-chev' + (trk.archivedCollapsed ? ' is-collapsed' : '') + '">' + ICONS.chevMini + '</span>' +
              '<span>' + esc(t('monArchivedLabel', { n: archivedTrackers.length })) + '</span>' +
            '</button>';
          if (!trk.archivedCollapsed) {
            html += '<div class="bt-mon-archived-list">';
            archivedTrackers.forEach(function (ait) {
              var apill = trackerPillInfo(ait, today);
              html += '<div class="bt-mon-trk-row is-archived">' +
                '<div class="bt-mon-trk-info">' +
                  '<span class="bt-mon-dot c-' + ait.color + '"></span>' +
                  '<span class="bt-mon-trk-name">' + esc(ait.name) + '</span>' +
                '</div>' +
                '<div class="bt-mon-trk-right">' +
                  '<span class="bt-mon-day-pill is-archived">' + esc(apill.text) + '</span>' +
                  (!state.locked
                    ? '<button type="button" class="bt-mon-more-menu-btn bt-mon-edit-only" data-mon-action="open-trk-menu" data-id="' + esc(ait.id) + '" data-popover-anchor="trkMenu" title="' + esc(t('monMoreAria')) + '" aria-label="' + esc(t('monMoreAria')) + '">' + ICONS.moreDots + '</button>'
                    : '') +
                '</div>' +
              '</div>';
            });
            html += '</div>';
          }
          html += '</div>';
        }

        html += '</div>';
      }
      html += '</div>';

      html += '</div>';
    }

    els.monitorsPanel.innerHTML = html;
    if (prevScrollTop > 0) {
      var nextBody = els.monitorsPanel.querySelector('.bt-mon-body');
      if (nextBody) nextBody.scrollTop = prevScrollTop;
    }
    renderMainTabs();
    renderCompactPinButtons();
    if (compactMode) renderCompact();
  }

  function monitorTemplatesPopoverHtml() {
    var lang = curLang();
    var html = '<div class="pop-head">' + esc(t('monTplHead')) + '</div>';
    MONITOR_TEMPLATES.forEach(function (tpl) {
      var loc = tpl[lang] || tpl.zh;
      html += '<button type="button" class="pop-opt bt-mon-tpl-opt" data-mon-tpl="' + esc(tpl.id) + '">' +
        '<span class="bt-mon-tpl-text"><b>' + esc(loc.name) + '</b><span>' + esc(loc.desc) + '</span></span>' +
      '</button>';
    });
    html += '<p class="pop-hint">' + esc(t('monTplHint')) + '</p>';
    return html;
  }

  function applyMonitorTemplate(tplId) {
    if (state.locked) {
      closePopover();
      return;
    }
    var tpl = null;
    for (var i = 0; i < MONITOR_TEMPLATES.length; i++) {
      if (MONITOR_TEMPLATES[i].id === tplId) { tpl = MONITOR_TEMPLATES[i]; break; }
    }
    if (!tpl) return;
    var loc = tpl[curLang()] || tpl.zh;

    var prevGoals = JSON.parse(JSON.stringify(state.goalMonitor.items));
    var prevTrackers = JSON.parse(JSON.stringify(state.trackerMonitor.items));
    var now = new Date();
    var today = todayIso();

    state.goalMonitor.items = loc.goals.map(function (g) {
      return {
        id: uid(),
        label: g.label,
        category: g.category || '',
        color: g.color || 'blue',
        unit: g.unit || '',
        step: g.step || 1,
        count: 0,
        target: g.target || 1,
        cycle: g.cycle || 'daily',
        lastPeriod: periodKeyForCycle(g.cycle || 'daily', now)
      };
    });
    state.trackerMonitor.items = loc.trackers.map(function (trkItem) {
      return {
        id: uid(),
        name: trkItem.name,
        category: trkItem.category || '',
        color: trkItem.color || 'blue',
        mode: trkItem.mode === 'down' ? 'down' : 'up',
        date: addDaysIso(today, trkItem.offsetDays || 0),
        status: 'active',
        pausedDays: null,
        archived: false,
        archivedDays: null
      };
    });

    state.monitorsCollapsed = false;
    state.goalMonitor.collapsed = false;
    state.trackerMonitor.collapsed = false;
    monGoalEditor = null;
    monTrkEditor = null;
    monTitleEditor = null;
    closePopover();
    save();
    renderMonitors();

    showToast(t('monTplApplied', { name: loc.name }), t('undo'), function () {
      state.goalMonitor.items = prevGoals;
      state.trackerMonitor.items = prevTrackers;
      save();
      renderMonitors();
    });
  }

  function onMonitorsInput(event) {
    var field = event.target.getAttribute('data-mon-field');
    if (!field) return;
    if (field === 'sec-title' && monTitleEditor) {
      monTitleEditor.value = event.target.value;
    } else if (field === 'goal-label' && monGoalEditor) {
      monGoalEditor.label = event.target.value;
    } else if (field === 'goal-target' && monGoalEditor) {
      monGoalEditor.target = event.target.value;
    } else if (field === 'goal-unit' && monGoalEditor) {
      monGoalEditor.unit = event.target.value;
    } else if (field === 'goal-step' && monGoalEditor) {
      monGoalEditor.step = event.target.value;
    } else if (field === 'goal-cycle' && monGoalEditor) {
      monGoalEditor.cycle = isValidCycle(event.target.value) ? event.target.value : 'daily';
    } else if (field === 'goal-category' && monGoalEditor) {
      monGoalEditor.category = event.target.value;
    } else if (field === 'trk-name' && monTrkEditor) {
      monTrkEditor.name = event.target.value;
    } else if (field === 'trk-date' && monTrkEditor) {
      monTrkEditor.date = event.target.value;
    } else if (field === 'trk-category' && monTrkEditor) {
      monTrkEditor.category = event.target.value;
    }
  }

  function onMonitorsKeyDown(event) {
    var form = event.target.closest('[data-mon-form]');
    if (!form) return;
    var kind = form.getAttribute('data-mon-form');
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'title') commitTitleEditor();
      else if (kind === 'goal') commitGoalEditor();
      else if (kind === 'trk') commitTrackerEditor();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (kind === 'title') monTitleEditor = null;
      else if (kind === 'goal') monGoalEditor = null;
      else if (kind === 'trk') monTrkEditor = null;
      renderMonitors();
    }
  }

  function commitTitleEditor() {
    if (state.locked || !monTitleEditor) return;
    var clean = String(monTitleEditor.value || '').trim().slice(0, 20);
    if (!clean) {
      showToast(t('monNeedTitle'));
      focusElement(monTitleEditor.sec === 'goal' ? 'monGoalTitleInput' : 'monTrkTitleInput');
      return;
    }
    if (monTitleEditor.sec === 'goal') {
      state.goalMonitor.title = clean;
    } else if (monTitleEditor.sec === 'trk') {
      state.trackerMonitor.title = clean;
    }
    monTitleEditor = null;
    save();
    renderMonitors();
  }

  function commitGoalEditor() {
    if (state.locked || !monGoalEditor) return;
    syncGoalRollover();
    var label = String(monGoalEditor.label || '').trim().slice(0, 24);
    if (!label) {
      showToast(t('monNeedGoalName'));
      focusElement('monGoalLabelInput');
      return;
    }
    var targetNum = parseInt(monGoalEditor.target, 10);
    if (isNaN(targetNum) || targetNum < 1) {
      showToast(t('monNeedTarget'));
      focusElement('monGoalTargetInput');
      return;
    }
    if (targetNum > 99999) targetNum = 99999;

    var stepNum = parseInt(monGoalEditor.step, 10);
    if (isNaN(stepNum) || stepNum < 1) {
      showToast(t('monNeedStep'));
      monGoalEditor.expanded = true;
      renderMonitors();
      focusElement('monGoalStepInput');
      return;
    }
    if (stepNum > 9999) stepNum = 9999;

    var cycle = isValidCycle(monGoalEditor.cycle) ? monGoalEditor.cycle : 'daily';
    var category = String(monGoalEditor.category || '').trim().slice(0, 16);
    var unit = String(monGoalEditor.unit || '').trim().slice(0, 8);
    var color = COLORS.indexOf(monGoalEditor.color) >= 0 ? monGoalEditor.color : 'blue';
    var now = new Date();

    if (monGoalEditor.mode === 'add') {
      if (state.goalMonitor.items.length >= 20) {
        showToast(t('monMaxGoals'));
        return;
      }
      state.goalMonitor.items.push({
        id: uid(),
        label: label,
        category: category,
        color: color,
        unit: unit,
        step: stepNum,
        count: 0,
        target: targetNum,
        cycle: cycle,
        lastPeriod: periodKeyForCycle(cycle, now)
      });
    } else if (monGoalEditor.mode === 'edit') {
      var item = goalItemById(monGoalEditor.id);
      if (item) {
        var cycleChanged = item.cycle !== cycle;
        item.label = label;
        item.target = targetNum;
        item.unit = unit;
        item.step = stepNum;
        item.category = category;
        item.color = color;
        item.cycle = cycle;
        if (cycleChanged) {
          item.lastPeriod = periodKeyForCycle(cycle, now);
        }
      }
    }
    monGoalEditor = null;
    save();
    renderMonitors();
  }

  function commitTrackerEditor() {
    if (state.locked || !monTrkEditor) return;
    var name = String(monTrkEditor.name || '').trim().slice(0, 40);
    if (!name) {
      showToast(t('monNeedTrkName'));
      focusElement('monTrkNameInput');
      return;
    }
    var dateVal = String(monTrkEditor.date || '').trim();
    if (!isValidIsoDate(dateVal)) {
      showToast(t('monNeedTrkDate'));
      focusElement('monTrkDateInput');
      return;
    }
    var nextMode = monTrkEditor.mode === 'down' ? 'down' : 'up';
    var category = String(monTrkEditor.category || '').trim().slice(0, 16);
    var color = COLORS.indexOf(monTrkEditor.color) >= 0 ? monTrkEditor.color : 'blue';

    if (monTrkEditor.modeForm === 'add') {
      if (state.trackerMonitor.items.length >= 50) {
        showToast(t('monMaxTrk'));
        return;
      }
      state.trackerMonitor.items.push({
        id: uid(),
        name: name,
        category: category,
        color: color,
        mode: nextMode,
        date: dateVal,
        status: 'active',
        pausedDays: null,
        archived: false,
        archivedDays: null
      });
    } else if (monTrkEditor.modeForm === 'edit') {
      var trk = trackerItemById(monTrkEditor.id);
      if (trk) {
        var modeChanged = trk.mode !== nextMode;
        var dateChanged = trk.date !== dateVal;
        trk.name = name;
        trk.category = category;
        trk.color = color;
        trk.mode = nextMode;
        trk.date = dateVal;
        if (modeChanged || nextMode === 'down') {
          trk.status = 'active';
          trk.pausedDays = null;
        } else if (trk.status === 'paused' && dateChanged) {
          trk.pausedDays = calcUpDaysFromDate(dateVal, todayIso());
        }
      }
    }
    monTrkEditor = null;
    save();
    renderMonitors();
  }

  function onMonitorsClick(event) {
    var btn = event.target.closest('[data-mon-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-mon-action');
    var id = btn.getAttribute('data-id');

    if (action === 'open-new-menu' || action === 'guide-templates') {
      event.stopPropagation();
      if (state.locked) return;
      var anchorEl = action === 'guide-templates' ? ($('monNewBtn') || btn) : btn;
      var anchorKey = 'monNew';
      if (isPopoverOpen() && popoverAnchorKey === anchorKey) {
        closePopover();
        return;
      }
      openPopover(
        action === 'guide-templates' ? monitorTemplatesPopoverHtml() : monitorNewMenuPopoverHtml(),
        anchorEl,
        anchorKey
      );
      return;
    }
    if (action === 'open-goal-menu') {
      event.stopPropagation();
      if (state.locked) return;
      var gItem = goalItemById(id);
      if (!gItem) return;
      var gKey = 'goalMenu:' + id;
      if (isPopoverOpen() && popoverAnchorKey === gKey) {
        closePopover();
        return;
      }
      openPopover(goalMenuPopoverHtml(gItem), btn, gKey);
      return;
    }
    if (action === 'open-trk-menu') {
      event.stopPropagation();
      if (state.locked) return;
      var tItem = trackerItemById(id);
      if (!tItem) return;
      var tKey = 'trkMenu:' + id;
      if (isPopoverOpen() && popoverAnchorKey === tKey) {
        closePopover();
        return;
      }
      openPopover(trackerMenuPopoverHtml(tItem), btn, tKey);
      return;
    }

    executeMonitorAction(action, id, btn);
  }

  function executeMonitorAction(action, id, btn) {
    /* Allowed in both locked & unlocked states */
    if (action === 'toggle-panel') {
      if (state.layoutMode === 'tabs') return;
      state.monitorsCollapsed = !state.monitorsCollapsed;
      if (state.monitorsCollapsed) {
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
      }
      save();
      renderLayout();
      renderMonitors();
      return;
    }
    if (action === 'toggle-goal') {
      state.goalMonitor.collapsed = !state.goalMonitor.collapsed;
      if (state.goalMonitor.collapsed) monGoalEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-tracker') {
      state.trackerMonitor.collapsed = !state.trackerMonitor.collapsed;
      if (state.trackerMonitor.collapsed) monTrkEditor = null;
      save();
      renderMonitors();
      return;
    }
    if (action === 'toggle-trk-archived') {
      state.trackerMonitor.archivedCollapsed = !state.trackerMonitor.archivedCollapsed;
      save();
      renderMonitors();
      return;
    }
    if (action === 'goal-inc') {
      var rolledOnInc = syncGoalRollover();
      lastObservedDate = todayIso();
      if (rolledOnInc) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var incItem = goalItemById(id);
      if (!incItem) {
        if (rolledOnInc) {
          save();
          renderMonitors();
        }
        return;
      }
      incItem.count = Math.min(99999, incItem.count + (incItem.step || 1));
      save();
      renderMonitors();
      return;
    }
    if (action === 'goal-dec') {
      var rolledOnDec = syncGoalRollover();
      lastObservedDate = todayIso();
      if (rolledOnDec) {
        renderHeader();
        if (historyOpen) renderHistory();
      }
      var decItem = goalItemById(id);
      if (!decItem) {
        if (rolledOnDec) {
          save();
          renderMonitors();
        }
        return;
      }
      if (decItem.count <= 0) {
        if (rolledOnDec) {
          save();
          renderMonitors();
        }
        return;
      }
      decItem.count = Math.max(0, decItem.count - (decItem.step || 1));
      save();
      renderMonitors();
      return;
    }
    if (action === 'guide-unlock') {
      if (state.locked) toggleLock();
      return;
    }

    /* Require unlocked state below */
    if (state.locked) return;

    if (action === 'goal-edit-title') {
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = { sec: 'goal', value: state.goalMonitor.title };
      renderMonitors();
      focusElement('monGoalTitleInput');
      return;
    }
    if (action === 'trk-edit-title') {
      monGoalEditor = null;
      monTrkEditor = null;
      monTitleEditor = { sec: 'trk', value: state.trackerMonitor.title };
      renderMonitors();
      focusElement('monTrkTitleInput');
      return;
    }
    if (action === 'title-cancel') {
      monTitleEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'title-save') {
      commitTitleEditor();
      return;
    }

    if (action === 'goal-open-add') {
      if (isPopoverOpen()) closePopover();
      var goalTabSwitched = state.layoutMode === 'tabs' && state.activeTab !== 'monitor';
      if (goalTabSwitched) state.activeTab = 'monitor';
      var expandGoalSave = goalTabSwitched || state.monitorsCollapsed || state.goalMonitor.collapsed;
      state.monitorsCollapsed = false;
      state.goalMonitor.collapsed = false;
      monTrkEditor = null;
      monTitleEditor = null;
      monGoalEditor = {
        mode: 'add',
        label: '',
        target: '1',
        unit: '',
        step: '1',
        cycle: 'daily',
        category: '',
        color: 'blue',
        expanded: false
      };
      if (expandGoalSave) save();
      renderLayout();
      renderMonitors();
      focusElement('monGoalLabelInput');
      return;
    }
    if (action === 'goal-open-edit') {
      var editItem = goalItemById(id);
      if (!editItem) return;
      if (isPopoverOpen()) closePopover();
      state.monitorsCollapsed = false;
      state.goalMonitor.collapsed = false;
      monTrkEditor = null;
      monTitleEditor = null;
      monGoalEditor = {
        mode: 'edit',
        id: editItem.id,
        label: editItem.label,
        target: String(editItem.target),
        unit: editItem.unit || '',
        step: String(editItem.step || 1),
        cycle: editItem.cycle || 'daily',
        category: editItem.category || '',
        color: editItem.color || 'blue',
        expanded: !!(editItem.unit || editItem.step > 1 || editItem.cycle !== 'daily' || editItem.category || editItem.color !== 'blue')
      };
      renderMonitors();
      focusElement('monGoalLabelInput');
      return;
    }
    if (action === 'goal-toggle-more' && monGoalEditor) {
      monGoalEditor.expanded = !monGoalEditor.expanded;
      renderMonitors();
      return;
    }
    if (action === 'goal-cancel') {
      monGoalEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'goal-save') {
      commitGoalEditor();
      return;
    }
    if (action === 'goal-del') {
      var gList = state.goalMonitor.items;
      var gIdx = -1;
      for (var gi = 0; gi < gList.length; gi++) {
        if (gList[gi].id === id) { gIdx = gi; break; }
      }
      if (gIdx < 0) return;
      var removedGoal = gList.splice(gIdx, 1)[0];
      if (monGoalEditor && monGoalEditor.id === id) monGoalEditor = null;
      save();
      renderMonitors();
      showToast(t('monDelGoalToast', { name: clip(removedGoal.label, 14) }), t('undo'), function () {
        var list = state.goalMonitor.items;
        if (!goalItemById(removedGoal.id) && list.length < 20) {
          var pos = Math.min(gIdx, list.length);
          list.splice(pos, 0, removedGoal);
          save();
          renderMonitors();
        }
      });
      return;
    }

    if (action === 'pick-color') {
      var field = btn.getAttribute('data-field');
      var pickedColor = btn.getAttribute('data-color');
      if (COLORS.indexOf(pickedColor) < 0) return;
      if (field === 'goal' && monGoalEditor) {
        monGoalEditor.color = pickedColor;
        renderMonitors();
      } else if (field === 'trk' && monTrkEditor) {
        monTrkEditor.color = pickedColor;
        renderMonitors();
      }
      return;
    }

    if (action === 'trk-open-add') {
      if (isPopoverOpen()) closePopover();
      var trkTabSwitched = state.layoutMode === 'tabs' && state.activeTab !== 'monitor';
      if (trkTabSwitched) state.activeTab = 'monitor';
      var expandTrkSave = trkTabSwitched || state.monitorsCollapsed || state.trackerMonitor.collapsed;
      state.monitorsCollapsed = false;
      state.trackerMonitor.collapsed = false;
      monGoalEditor = null;
      monTitleEditor = null;
      monTrkEditor = {
        modeForm: 'add',
        name: '',
        mode: 'up',
        date: todayIso(),
        category: '',
        color: 'blue',
        expanded: false
      };
      if (expandTrkSave) save();
      renderLayout();
      renderMonitors();
      focusElement('monTrkNameInput');
      return;
    }
    if (action === 'trk-open-edit') {
      var editTrk = trackerItemById(id);
      if (!editTrk) return;
      if (isPopoverOpen()) closePopover();
      state.monitorsCollapsed = false;
      state.trackerMonitor.collapsed = false;
      monGoalEditor = null;
      monTitleEditor = null;
      monTrkEditor = {
        modeForm: 'edit',
        id: editTrk.id,
        name: editTrk.name,
        mode: editTrk.mode || 'up',
        date: editTrk.date,
        category: editTrk.category || '',
        color: editTrk.color || 'blue',
        expanded: !!(editTrk.category || editTrk.color !== 'blue')
      };
      renderMonitors();
      focusElement('monTrkNameInput');
      return;
    }
    if (action === 'trk-set-mode' && monTrkEditor) {
      var m = btn.getAttribute('data-mode');
      monTrkEditor.mode = m === 'down' ? 'down' : 'up';
      renderMonitors();
      return;
    }
    if (action === 'trk-toggle-more' && monTrkEditor) {
      monTrkEditor.expanded = !monTrkEditor.expanded;
      renderMonitors();
      return;
    }
    if (action === 'trk-cancel') {
      monTrkEditor = null;
      renderMonitors();
      return;
    }
    if (action === 'trk-save') {
      commitTrackerEditor();
      return;
    }
    if (action === 'trk-toggle-pause') {
      var targetTrk = trackerItemById(id);
      if (!targetTrk || targetTrk.mode !== 'up' || targetTrk.archived) return;
      var today = todayIso();
      if (targetTrk.status === 'paused') {
        var lockedDays = typeof targetTrk.pausedDays === 'number' ? Math.floor(targetTrk.pausedDays) : 0;
        if (lockedDays <= 0) {
          targetTrk.date = today;
        } else {
          targetTrk.date = addDaysIso(today, -(lockedDays - 1));
        }
        targetTrk.status = 'active';
        targetTrk.pausedDays = null;
      } else {
        targetTrk.pausedDays = calcTrackerUpDays(targetTrk, today);
        targetTrk.status = 'paused';
      }
      save();
      renderMonitors();
      return;
    }
    if (action === 'trk-archive') {
      var archTrk = trackerItemById(id);
      if (!archTrk || archTrk.archived) return;
      var prevSnap = {
        archived: archTrk.archived,
        archivedDays: archTrk.archivedDays,
        date: archTrk.date,
        status: archTrk.status,
        pausedDays: archTrk.pausedDays
      };
      var nowDay = todayIso();
      if (archTrk.mode === 'up') {
        archTrk.archivedDays = calcTrackerUpDays(archTrk, nowDay);
      } else {
        archTrk.archivedDays = null;
      }
      archTrk.archived = true;
      if (monTrkEditor && monTrkEditor.id === id) monTrkEditor = null;
      save();
      renderMonitors();
      showToast(t('monArchTrkToast', { name: clip(archTrk.name, 14) }), t('undo'), function () {
        var cur = trackerItemById(id);
        if (!cur) return;
        cur.archived = prevSnap.archived;
        cur.archivedDays = prevSnap.archivedDays;
        cur.date = prevSnap.date;
        cur.status = prevSnap.status;
        cur.pausedDays = prevSnap.pausedDays;
        save();
        renderMonitors();
      });
      return;
    }
    if (action === 'trk-restore') {
      var resTrk = trackerItemById(id);
      if (!resTrk || !resTrk.archived) return;
      var beforeRestore = {
        archived: resTrk.archived,
        archivedDays: resTrk.archivedDays,
        date: resTrk.date,
        status: resTrk.status,
        pausedDays: resTrk.pausedDays
      };
      var todayStr = todayIso();
      if (resTrk.mode === 'up') {
        var frozen = (typeof resTrk.archivedDays === 'number' && isFinite(resTrk.archivedDays))
          ? Math.floor(resTrk.archivedDays)
          : calcTrackerUpDays(resTrk, todayStr);
        if (resTrk.status === 'paused') {
          resTrk.pausedDays = Math.max(0, frozen);
        } else {
          resTrk.status = 'active';
          resTrk.pausedDays = null;
          if (frozen <= 0) {
            resTrk.date = todayStr;
          } else {
            resTrk.date = addDaysIso(todayStr, -(frozen - 1));
          }
        }
      } else {
        resTrk.status = 'active';
        resTrk.pausedDays = null;
      }
      resTrk.archived = false;
      resTrk.archivedDays = null;
      save();
      renderMonitors();
      showToast(t('monRestTrkToast', { name: clip(resTrk.name, 14) }), t('undo'), function () {
        var cur = trackerItemById(id);
        if (!cur) return;
        cur.archived = beforeRestore.archived;
        cur.archivedDays = beforeRestore.archivedDays;
        cur.date = beforeRestore.date;
        cur.status = beforeRestore.status;
        cur.pausedDays = beforeRestore.pausedDays;
        save();
        renderMonitors();
      });
      return;
    }
    if (action === 'trk-del') {
      var tList = state.trackerMonitor.items;
      var tIdx = -1;
      for (var ti = 0; ti < tList.length; ti++) {
        if (tList[ti].id === id) { tIdx = ti; break; }
      }
      if (tIdx < 0) return;
      var removedTrk = tList.splice(tIdx, 1)[0];
      if (monTrkEditor && monTrkEditor.id === id) monTrkEditor = null;
      save();
      renderMonitors();
      showToast(t('monDelTrkToast', { name: clip(removedTrk.name, 14) }), t('undo'), function () {
        var list = state.trackerMonitor.items;
        if (!trackerItemById(removedTrk.id) && list.length < 50) {
          var pos = Math.min(tIdx, list.length);
          list.splice(pos, 0, removedTrk);
          save();
          renderMonitors();
        }
      });
      return;
    }
  }

  /* ---------------- onboarding (3-step guide) ---------------- */

  function onboardingStepsData() {
    var step1Desc = hotkeyLabel
      ? t('onb1DescKey', { hotkey: esc(hotkeyLabel) })
      : t('onb1DescNoKey');
    return [
      { title: t('onb1Title'), desc: step1Desc },
      { title: t('onb2Title'), desc: t('onb2Desc') },
      { title: t('onb3Title'), desc: t('onb3Desc') }
    ];
  }

  function maybeOpenOnboarding() {
    if (DEMO || compactMode || state.onboardingDone) return;
    if (!onboardingOpen) {
      openOnboarding(0);
    }
  }

  function openOnboarding(step) {
    if (!els.onboardingOverlay) return;
    onboardingStep = Math.max(0, Math.min(2, step || 0));
    onboardingOpen = true;
    closePopover();
    renderOnboarding();
    els.onboardingOverlay.classList.add('open');
    els.onboardingOverlay.setAttribute('aria-hidden', 'false');
  }

  function closeOnboarding(markDone) {
    onboardingOpen = false;
    if (els.onboardingOverlay) {
      els.onboardingOverlay.classList.remove('open');
      els.onboardingOverlay.setAttribute('aria-hidden', 'true');
      els.onboardingOverlay.innerHTML = '';
    }
    if (markDone && !state.onboardingDone) {
      state.onboardingDone = true;
      save();
      if (settingsOpen) renderSettings();
    }
  }

  function skipOnboarding() {
    closeOnboarding(true);
  }

  function finishOnboarding(unlockAndPickTpl) {
    if (unlockAndPickTpl) {
      closeOnboarding(false);
      state.onboardingDone = true;
      if (state.locked) {
        state.locked = false;
        monGoalEditor = null;
        monTrkEditor = null;
        monTitleEditor = null;
        editor = null;
        editingSub = null;
        addingSubFor = null;
      }
      state.monitorsCollapsed = false;
      if (state.layoutMode === 'tabs') {
        state.activeTab = 'monitor';
      }
      save();
      renderAll();
      var newAnchor = $('monNewBtn');
      if (newAnchor) {
        openPopover(monitorTemplatesPopoverHtml(), newAnchor, 'monNew');
      }
      return;
    }
    closeOnboarding(true);
  }

  function renderOnboarding() {
    if (!onboardingOpen || !els.onboardingOverlay) return;
    var steps = onboardingStepsData();
    var cur = steps[onboardingStep] || steps[0];
    var enMode = isEn();
    var dotsHtml = '';
    for (var i = 0; i < steps.length; i++) {
      dotsHtml += '<span class="bt-onb-dot' + (i === onboardingStep ? ' is-on' : '') + '"></span>';
    }
    var actionsHtml = '';
    if (onboardingStep > 0) {
      actionsHtml += '<button type="button" class="bt-onb-btn" data-onb-act="prev">' + esc(t('onbPrev')) + '</button>';
    }
    if (onboardingStep < steps.length - 1) {
      actionsHtml += '<button type="button" class="bt-onb-btn primary" data-onb-act="next">' + esc(t('onbNext')) + '</button>';
    } else {
      actionsHtml += '<button type="button" class="bt-onb-btn" data-onb-act="finish">' + esc(t('onbStart')) + '</button>';
      actionsHtml += '<button type="button" class="bt-onb-btn primary" data-onb-act="unlock-template">' + esc(t('onbUnlockTpl')) + '</button>';
    }

    els.onboardingOverlay.innerHTML =
      '<div class="bt-onb-card" role="dialog" aria-modal="true" aria-label="' + esc(t('onbAria')) + '">' +
        '<div class="bt-onb-head">' +
          '<div class="bt-onb-step-info">' +
            '<span class="bt-onb-step-badge">' + esc(t('onbStepBadge', { cur: onboardingStep + 1, total: steps.length })) + '</span>' +
            '<div class="bt-onb-dots">' + dotsHtml + '</div>' +
          '</div>' +
          '<div class="bt-onb-head-actions">' +
            '<button type="button" class="bt-onb-lang-btn" data-onb-act="toggle-lang" title="Switch language / 切换语言">' +
              '<span class="l-opt' + (!enMode ? ' is-on' : '') + '">中文</span><span class="l-sep">/</span><span class="l-opt' + (enMode ? ' is-on' : '') + '">EN</span>' +
            '</button>' +
            '<button type="button" class="bt-onb-skip" data-onb-act="skip">' + esc(t('onbSkip')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="bt-onb-body">' +
          '<h3 class="bt-onb-title">' + esc(cur.title) + '</h3>' +
          '<p class="bt-onb-desc">' + cur.desc + '</p>' +
        '</div>' +
        '<div class="bt-onb-foot">' + actionsHtml + '</div>' +
      '</div>';
  }

  function onOnboardingClick(event) {
    var btn = event.target.closest('[data-onb-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-onb-act');
    if (act === 'toggle-lang') {
      switchLanguage(isEn() ? 'zh' : 'en');
    } else if (act === 'skip') {
      skipOnboarding();
    } else if (act === 'prev') {
      if (onboardingStep > 0) {
        onboardingStep--;
        renderOnboarding();
      }
    } else if (act === 'next') {
      if (onboardingStep < 2) {
        onboardingStep++;
        renderOnboarding();
      }
    } else if (act === 'finish') {
      finishOnboarding(false);
    } else if (act === 'unlock-template') {
      finishOnboarding(true);
    }
  }

  /* ---------------- GitHub release update checker ---------------- */

  function parseSemverParts(ver) {
    var clean = String(ver || '').trim().replace(/^[vV]/, '').split('-')[0];
    if (!/^\d+(\.\d+){0,3}$/.test(clean)) return null;
    var raw = clean.split('.');
    return [
      parseInt(raw[0] || '0', 10),
      parseInt(raw[1] || '0', 10),
      parseInt(raw[2] || '0', 10)
    ];
  }

  function compareSemver(remoteVer, localVer) {
    var a = parseSemverParts(remoteVer);
    var b = parseSemverParts(localVer);
    if (!a || !b) return 0;
    for (var i = 0; i < 3; i++) {
      if (a[i] > b[i]) return 1;
      if (a[i] < b[i]) return -1;
    }
    return 0;
  }

  function isSafeReleaseZipUrl(url) {
    return typeof url === 'string' &&
      url.indexOf(GITHUB_DOWNLOAD_PREFIX) === 0 &&
      !/\/\.\.?\//.test(url) &&          // 拦截 .. 与 . 路径段，防穿越
      // 前缀自身以 / 结尾，故从 length-1 起查 //，拦协议相对跳转（//evil.com/x.zip）
      url.indexOf('//', GITHUB_DOWNLOAD_PREFIX.length - 1) < 0 &&
      /\.zip$/i.test(url);
  }

  function extractChangelogBullets(block, lang) {
    var lines = block.split(/\r?\n/);
    var hasZhSub = /^###\s+中文/m.test(block);
    var hasEnSub = /^###\s+English\b/im.test(block);
    var useLangSub = (lang === 'en' && hasEnSub) || (lang === 'zh' && hasZhSub);
    var inTarget = !useLangSub;
    var picked = [];
    var limit = lang === 'en' ? 56 : 44;

    for (var i = 0; i < lines.length && picked.length < 3; i++) {
      var rawLine = lines[i];
      if (useLangSub) {
        if (/^###\s+/.test(rawLine)) {
          if (lang === 'en' && /^###\s+English\b/i.test(rawLine)) { inTarget = true; continue; }
          if (lang === 'zh' && /^###\s+中文/.test(rawLine)) { inTarget = true; continue; }
          if (inTarget) break;
          continue;
        }
        if (!inTarget) continue;
      }
      if (!/^\s*-\s+/.test(rawLine) || /^\s{2,}-\s+/.test(rawLine)) continue;
      var text = rawLine.replace(/^\s*-\s+/, '').replace(/\*\*/g, '').replace(/\x60([^\x60]*)\x60/g, '$1').replace(/[：:]$/, '').trim();
      if (text) picked.push(clip(text, limit));
    }
    return picked.join(lang === 'en' ? '; ' : '；');
  }

  function extractChangelogLatest(markdown, lang) {
    if (typeof markdown !== 'string' || !markdown.trim()) return null;
    var match = markdown.match(/^##\s+\[([vV]?\d+\.\d+\.\d+)\]/m);
    if (!match || !match[1]) return null;
    var rawTag = match[1].trim();
    if (!parseSemverParts(rawTag)) return null;
    var cleanVer = rawTag.replace(/^[vV]/, '');
    var tag = 'v' + cleanVer;

    var startIdx = markdown.indexOf(match[0]) + match[0].length;
    var rest = markdown.slice(startIdx);
    var nextSec = rest.search(/^##\s+\[/m);
    var block = nextSec >= 0 ? rest.slice(0, nextSec) : rest;

    var targetLang = (lang === 'zh' || lang === 'en') ? lang : curLang();
    var summaryZh = extractChangelogBullets(block, 'zh');
    var summaryEn = extractChangelogBullets(block, 'en');
    var summary = targetLang === 'en' ? (summaryEn || summaryZh) : (summaryZh || summaryEn);

    var zipUrl = GITHUB_DOWNLOAD_PREFIX + tag + '/BlueTodo-Monitor-' + tag + '.zip';
    if (!isSafeReleaseZipUrl(zipUrl)) zipUrl = '';

    return {
      tag: tag,
      version: cleanVer,
      zipUrl: zipUrl,
      summary: summary,
      summaryZh: summaryZh,
      summaryEn: summaryEn
    };
  }

  function syncSettingsUpdateBadge() {
    if (!els.settingsBtn) return;
    var hasNew = !!(updateResult && updateResult.status === 'available');
    els.settingsBtn.classList.toggle('has-update', hasNew);
    els.settingsBtn.title = hasNew ? t('setUpdBadgeTip', { tag: updateResult.tag }) : t('settingsTitle');
  }

  function copyPlainText(text, successMsg) {
    if (!text) return;
    var done = function () { showToast(successMsg || t('setUpdCopied')); };
    var fail = function () { showToast(t('setUpdCopyFail')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (legacyCopy(text)) done(); else fail();
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      fail();
    }
  }

  function triggerZipDownload(url) {
    if (!isSafeReleaseZipUrl(url)) {
      showToast(t('setUpdUnsafeUrl'));
      return;
    }
    if (els.downloadFrame) {
      els.downloadFrame.src = 'about:blank';
      setTimeout(function () {
        if (els.downloadFrame) els.downloadFrame.src = url;
      }, 20);
    }
    showToast(t('setUpdDlStarted'));
  }

  function maybeScheduleBootUpdateCheck() {
    if (DEMO || bootUpdateScheduled || !state.autoCheckUpdate) return;
    bootUpdateScheduled = true;
    setTimeout(function () {
      if (!state.autoCheckUpdate) return;
      checkForUpdates(false);
    }, 1800);
  }

  function checkForUpdates(manual) {
    if (updateChecking) return;
    if (typeof XMLHttpRequest === 'undefined') {
      if (manual) showToast(t('setUpdErrNoXhr'));
      return;
    }
    updateChecking = true;
    if (settingsOpen && !isSettingsEditingActive()) renderSettings();

    function finishWithInfo(info) {
      updateChecking = false;
      if (compareSemver(info.version, APP_VERSION) > 0) {
        updateResult = {
          status: 'available',
          tag: info.tag,
          latestVersion: info.version,
          zipUrl: info.zipUrl,
          summary: info.summary,
          summaryZh: info.summaryZh,
          summaryEn: info.summaryEn
        };
        syncSettingsUpdateBadge();
        if (manual) {
          showToast(t('setUpdFoundToast', { tag: info.tag }));
        } else if (!onboardingOpen && !settingsOpen && !compactMode) {
          showToast(t('setUpdBannerToast', { tag: info.tag }), t('setUpdGo'), function () {
            openSettings();
            if (updateResult && updateResult.zipUrl) {
              triggerZipDownload(updateResult.zipUrl);
            }
          });
        }
      } else {
        updateResult = {
          status: 'latest',
          latestVersion: info.version
        };
        syncSettingsUpdateBadge();
        if (manual) {
          showToast(t('setUpdLatestToast', { ver: APP_VERSION }));
        }
      }
      if (settingsOpen && !isSettingsEditingActive()) {
        renderSettings();
      }
    }

    function failAll(errKey) {
      updateChecking = false;
      var msg = t(errKey);
      updateResult = { status: 'error', errorKey: errKey, errorMsg: msg };
      if (settingsOpen && !isSettingsEditingActive()) renderSettings();
      if (manual) showToast(t(errKey));
    }

    function tryEndpoint(index) {
      if (index >= CHANGELOG_URLS.length) {
        failAll('setUpdErrTimeout');
        return;
      }
      var url = CHANGELOG_URLS[index];
      var xhr = new XMLHttpRequest();
      try {
        xhr.open('GET', url, true);
        xhr.timeout = 6000;
      } catch (err) {
        tryEndpoint(index + 1);
        return;
      }

      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          var info = extractChangelogLatest(xhr.responseText);
          if (info) {
            finishWithInfo(info);
          } else {
            tryEndpoint(index + 1);
          }
        } else {
          tryEndpoint(index + 1);
        }
      };

      xhr.ontimeout = function () {
        tryEndpoint(index + 1);
      };

      try {
        xhr.send(null);
      } catch (err) {
        tryEndpoint(index + 1);
      }
    }

    tryEndpoint(0);
  }

  function renderUpdateCardHtml() {
    var autoOn = state.autoCheckUpdate !== false;
    var statusHtml = '';
    if (updateChecking) {
      statusHtml = '<div class="set-note upd-status">' + esc(t('setUpdCheckingNote')) + '</div>';
    } else if (updateResult && updateResult.status === 'available') {
      var updSummary = isEn()
        ? (updateResult.summaryEn || updateResult.summary || '')
        : (updateResult.summaryZh || updateResult.summary || '');
      statusHtml = '<div class="upd-box is-new">' +
        '<div class="upd-box-title">' + t('setUpdFound', { tag: esc(updateResult.tag) }) + '</div>' +
        (updSummary ? '<div class="upd-box-desc">' + esc(updSummary) + '</div>' : '') +
        '<div class="upd-actions">' +
          (updateResult.zipUrl ? '<button class="set-btn primary" id="downloadUpdateBtn">' + esc(t('setUpdDlBtn')) + '</button>' : '') +
          '<button class="set-btn" id="copyUpdateUrlBtn">' + esc(t('setUpdCopyBtn')) + '</button>' +
        '</div>' +
        '<div class="upd-tip">' + esc(t('setUpdTip')) + '</div>' +
      '</div>';
    } else if (updateResult && updateResult.status === 'latest') {
      statusHtml = '<div class="set-note upd-status is-ok">' + esc(t('setUpdLatest', { ver: APP_VERSION })) + '</div>';
    } else if (updateResult && updateResult.status === 'error') {
      var errText = updateResult.errorKey ? t(updateResult.errorKey) : (updateResult.errorMsg || t('setUpdErrFail'));
      statusHtml = '<div class="upd-box is-err">' +
        '<div class="upd-box-desc">' + esc(errText) + '</div>' +
        '<div class="upd-actions"><button class="set-btn" id="copyUpdateUrlBtn">' + esc(t('setUpdCopyPageBtn')) + '</button></div>' +
      '</div>';
    }

    return '<div class="set-card update-card">' +
      '<div class="set-row">' +
        '<div class="set-label"><b>' + esc(t('setUpdTitle')) + '</b><span>' + esc(t('setUpdDesc', { ver: APP_VERSION })) + '</span></div>' +
        '<button class="set-btn" id="checkUpdateBtn"' + (updateChecking ? ' disabled' : '') + '>' + esc(updateChecking ? t('setUpdChecking') : t('setUpdBtn')) + '</button>' +
      '</div>' +
      '<div class="set-row upd-auto-row">' +
        '<div class="set-label"><span>' + esc(t('setUpdAutoLabel')) + '</span></div>' +
        '<button class="switch' + (autoOn ? ' on' : '') + '" id="autoUpdateSwitch" role="switch" aria-checked="' + (autoOn ? 'true' : 'false') + '" title="' + esc(autoOn ? t('setUpdAutoOnTip') : t('setUpdAutoOffTip')) + '"></button>' +
      '</div>' +
      statusHtml +
    '</div>';
  }

  init();
})();
