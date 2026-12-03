using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace BlueTodo
{
    internal sealed class WidgetForm : Form
    {
        private const int MinLogicalW = 340;
        private const int MaxLogicalW = 620;
        private const int DefaultLogicalW = 380;
        private const int MinLogicalH = 460;
        private const int MaxLogicalH = 920;
        private const int DefaultLogicalH = 680;
        private const int CompactNormalH = 48;
        private const int CompactXlargeH = 72;
        private const int HotkeyId = 0xB701;

        private readonly string exeDir;
        private readonly string webDir;
        private readonly string dataDir;
        private readonly string imagesDir;
        private readonly EventWaitHandle showEvent;
        private readonly ManualResetEventSlim stopWaitEvent = new ManualResetEventSlim(false);

        private WebView2 webView;
        private NotifyIcon trayIcon;
        private ToolStripMenuItem trayTopMostItem;
        private ToolStripMenuItem trayAutoStartItem;
        private Icon appIcon;

        private bool webReady = false;
        private bool topMost = true;
        private bool compactMode = false;
        private bool isXlarge = false;
        private bool isExiting = false;
        private int expandedLogicalW = DefaultLogicalW;
        private int expandedLogicalH = DefaultLogicalH;
        private string hotkeyLabel = "";
        private bool hotkeyRegistered = false;
        private double cachedScale = 1.0;

        public WidgetForm(EventWaitHandle showEvt)
        {
            this.showEvent = showEvt;
            this.exeDir = AppDomain.CurrentDomain.BaseDirectory;
            this.webDir = Path.Combine(this.exeDir, "web");
            this.dataDir = StorageHelper.ResolveDataDir();
            this.imagesDir = Path.Combine(this.dataDir, "images");
            StorageHelper.EnsureDirectory(this.imagesDir);

            this.Text = "BlueTodo";
            this.FormBorderStyle = FormBorderStyle.None;
            this.StartPosition = FormStartPosition.Manual;
            this.ShowInTaskbar = false;
            this.DoubleBuffered = true;
            this.BackColor = Color.FromArgb(247, 250, 255);

            this.appIcon = CreateAppIcon();
            this.Icon = this.appIcon;

            this.cachedScale = ReadInitialDpiScale();
            SetupTrayIcon();
            SetupWebViewControl();

            this.Load += OnFormLoad;
            this.Shown += OnFormShown;
            this.ResizeEnd += OnFormResizeOrMoveEnd;
            this.FormClosing += OnFormClosingHandler;

            StartShowEventWatcher();
        }

        private void OnFormLoad(object sender, EventArgs e)
        {
            ApplyInitialWindowState();
            if (this.trayTopMostItem != null)
            {
                this.trayTopMostItem.Checked = this.topMost;
            }
        }

        private double ReadInitialDpiScale()
        {
            try
            {
                using (Graphics g = Graphics.FromHwnd(IntPtr.Zero))
                {
                    if (g.DpiX >= 96f && g.DpiX <= 480f)
                    {
                        return g.DpiX / 96.0;
                    }
                }
            }
            catch
            {
            }
            return 1.0;
        }

        private double GetDpiScale()
        {
            if (this.IsHandleCreated)
            {
                double s = NativeMethods.GetWindowDpiScale(this.Handle);
                if (s > 0.5)
                {
                    this.cachedScale = s;
                    return s;
                }
            }
            return this.cachedScale;
        }

        private int LogicalToPx(int dip)
        {
            return (int)Math.Round(dip * GetDpiScale());
        }

        private int PxToLogical(int px)
        {
            double s = GetDpiScale();
            if (s <= 0) s = 1.0;
            return (int)Math.Round(px / s);
        }

        private static int ClampLogicalW(int w)
        {
            if (w < MinLogicalW) return MinLogicalW;
            if (w > MaxLogicalW) return MaxLogicalW;
            return w;
        }

        private static int ClampLogicalH(int h)
        {
            if (h < MinLogicalH) return MinLogicalH;
            if (h > MaxLogicalH) return MaxLogicalH;
            return h;
        }

        private int CompactPixelHeight()
        {
            return LogicalToPx(this.isXlarge ? CompactXlargeH : CompactNormalH);
        }

        private void ApplyInitialWindowState()
        {
            WindowIni ini = StorageHelper.ReadWindowIni(this.dataDir);
            this.topMost = ini.TopMost;
            this.TopMost = this.topMost;

            this.expandedLogicalW = ClampLogicalW(ini.Width.HasValue ? ini.Width.Value : DefaultLogicalW);
            this.expandedLogicalH = ClampLogicalH(ini.Height.HasValue ? ini.Height.Value : DefaultLogicalH);

            int pxW = LogicalToPx(this.expandedLogicalW);
            int pxH = LogicalToPx(this.expandedLogicalH);
            this.Size = new Size(pxW, pxH);

            Rectangle wa = Screen.PrimaryScreen.WorkingArea;
            int targetX = wa.Right - pxW - LogicalToPx(24);
            int targetY = wa.Top + LogicalToPx(48);

            if (ini.X.HasValue && ini.Y.HasValue)
            {
                Point savedPt = new Point(ini.X.Value, ini.Y.Value);
                Screen scr = Screen.FromPoint(savedPt);
                Rectangle swa = scr.WorkingArea;
                targetX = ClampInt(savedPt.X, swa.Left, Math.Max(swa.Left, swa.Right - pxW));
                targetY = ClampInt(savedPt.Y, swa.Top, Math.Max(swa.Top, swa.Bottom - pxH));
            }

            this.Location = new Point(targetX, targetY);
        }

        private static int ClampInt(int v, int min, int max)
        {
            if (v < min) return min;
            if (v > max) return max;
            return v;
        }

        private void ClampToCurrentScreen()
        {
            Screen scr = Screen.FromControl(this);
            Rectangle wa = scr.WorkingArea;
            int nx = ClampInt(this.Left, wa.Left, Math.Max(wa.Left, wa.Right - this.Width));
            int ny = ClampInt(this.Top, wa.Top, Math.Max(wa.Top, wa.Bottom - this.Height));
            if (nx != this.Left || ny != this.Top)
            {
                this.Location = new Point(nx, ny);
            }
        }

        private void SaveWindowIni()
        {
            WindowIni ini = new WindowIni();
            ini.X = this.Left;
            ini.Y = this.Top;
            ini.Width = this.expandedLogicalW;
            ini.Height = this.expandedLogicalH;
            ini.TopMost = this.topMost;
            StorageHelper.WriteWindowIni(this.dataDir, ini);
        }

        private void SetupWebViewControl()
        {
            this.webView = new WebView2();
            this.webView.Dock = DockStyle.Fill;
            this.webView.DefaultBackgroundColor = Color.Transparent;
            this.Controls.Add(this.webView);
        }

        private void SetupTrayIcon()
        {
            ContextMenuStrip menu = new ContextMenuStrip();

            ToolStripMenuItem showItem = new ToolStripMenuItem("显示窗口");
            showItem.Click += delegate { RestoreAndActivate(false); };
            menu.Items.Add(showItem);

            ToolStripMenuItem expandItem = new ToolStripMenuItem("展开待办");
            expandItem.Click += delegate { RestoreAndActivate(true); };
            menu.Items.Add(expandItem);

            menu.Items.Add(new ToolStripSeparator());

            this.trayTopMostItem = new ToolStripMenuItem("窗口置顶");
            this.trayTopMostItem.CheckOnClick = false;
            this.trayTopMostItem.Checked = this.topMost;
            this.trayTopMostItem.Click += delegate { SetTopMost(!this.topMost); };
            menu.Items.Add(this.trayTopMostItem);

            ToolStripMenuItem lockItem = new ToolStripMenuItem("锁定 / 解锁");
            lockItem.Click += delegate
            {
                RestoreAndActivate(false);
                PostWebMessage("hotkey-lock");
            };
            menu.Items.Add(lockItem);

            menu.Items.Add(new ToolStripSeparator());

            ToolStripMenuItem exportItem = new ToolStripMenuItem("导出备份…");
            exportItem.Click += delegate { PostWebMessage("export-request"); };
            menu.Items.Add(exportItem);

            ToolStripMenuItem importItem = new ToolStripMenuItem("导入备份…");
            importItem.Click += delegate { ImportBackupFromDialog(); };
            menu.Items.Add(importItem);

            this.trayAutoStartItem = new ToolStripMenuItem("开机自动启动");
            this.trayAutoStartItem.Checked = StorageHelper.IsAutoStartEnabled();
            this.trayAutoStartItem.Click += delegate
            {
                bool next = !this.trayAutoStartItem.Checked;
                bool ok = StorageHelper.SetAutoStart(next, Application.ExecutablePath);
                // 写注册表成功不代表已生效，读回校验后以运行态为准更新勾选状态
                if (ok)
                {
                    ok = StorageHelper.IsAutoStartEnabled() == next;
                }

                if (ok)
                {
                    this.trayAutoStartItem.Checked = next;
                }
                else
                {
                    // 失败不静默：勾选状态保持原样，并明确告知用户
                    this.trayAutoStartItem.Checked = StorageHelper.IsAutoStartEnabled();
                    if (this.trayIcon != null)
                    {
                        this.trayIcon.ShowBalloonTip(
                            5000,
                            "BlueTodo",
                            "开机自动启动设置失败，请检查注册表写入权限。",
                            ToolTipIcon.Warning);
                    }
                }

                StorageHelper.AppendLog(
                    this.dataDir,
                    "autostart: tray toggle=" + (next ? "enable" : "disable") +
                    " result=" + (ok ? "ok" : "failed"));
            };
            menu.Items.Add(this.trayAutoStartItem);

            menu.Items.Add(new ToolStripSeparator());

            ToolStripMenuItem exitItem = new ToolStripMenuItem("退出 BlueTodo");
            exitItem.Click += delegate { ExitApp(); };
            menu.Items.Add(exitItem);

            this.trayIcon = new NotifyIcon();
            this.trayIcon.Icon = this.appIcon;
            this.trayIcon.Text = "BlueTodo Monitor";
            this.trayIcon.ContextMenuStrip = menu;
            this.trayIcon.Visible = true;
            this.trayIcon.MouseClick += delegate(object s, MouseEventArgs e)
            {
                if (e.Button == MouseButtons.Left)
                {
                    if (this.Visible && this.WindowState != FormWindowState.Minimized)
                    {
                        NativeMethods.SetForegroundWindow(this.Handle);
                        this.Activate();
                    }
                    else
                    {
                        RestoreAndActivate(false);
                    }
                }
            };
        }

        private Icon CreateAppIcon()
        {
            using (Bitmap bmp = new Bitmap(32, 32))
            {
                using (Graphics g = Graphics.FromImage(bmp))
                {
                    g.SmoothingMode = SmoothingMode.AntiAlias;
                    g.Clear(Color.Transparent);
                    using (GraphicsPath path = RoundedRectPath(new Rectangle(2, 2, 28, 28), 7))
                    using (LinearGradientBrush brush = new LinearGradientBrush(
                        new Rectangle(2, 2, 28, 28),
                        Color.FromArgb(59, 130, 246),
                        Color.FromArgb(29, 78, 216),
                        45f))
                    {
                        g.FillPath(brush, path);
                    }
                    using (Pen pen = new Pen(Color.White, 3.2f))
                    {
                        pen.StartCap = LineCap.Round;
                        pen.EndCap = LineCap.Round;
                        pen.LineJoin = LineJoin.Round;
                        g.DrawLines(pen, new Point[]
                        {
                            new Point(9, 16),
                            new Point(14, 21),
                            new Point(23, 11)
                        });
                    }
                }
                IntPtr hIcon = bmp.GetHicon();
                try
                {
                    return (Icon)Icon.FromHandle(hIcon).Clone();
                }
                finally
                {
                    DestroyIconSafe(hIcon);
                }
            }
        }

        [DllImport("user32.dll", SetLastError = true)]
        private static extern bool DestroyIcon(IntPtr hIcon);

        private static void DestroyIconSafe(IntPtr hIcon)
        {
            try { DestroyIcon(hIcon); } catch { }
        }

        private static GraphicsPath RoundedRectPath(Rectangle bounds, int radius)
        {
            int d = radius * 2;
            GraphicsPath path = new GraphicsPath();
            path.AddArc(bounds.X, bounds.Y, d, d, 180, 90);
            path.AddArc(bounds.Right - d, bounds.Y, d, d, 270, 90);
            path.AddArc(bounds.Right - d, bounds.Bottom - d, d, d, 0, 90);
            path.AddArc(bounds.X, bounds.Bottom - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }

        private async void OnFormShown(object sender, EventArgs e)
        {
            ApplyWindowCorners();
            RegisterGlobalHotkey();
            await InitializeWebViewAsync();
        }

        private void ApplyWindowCorners()
        {
            if (!this.IsHandleCreated) return;
            NativeMethods.ApplyRoundedCorners(this.Handle, this.Width, this.Height, GetDpiScale());
        }

        protected override void OnSizeChanged(EventArgs e)
        {
            base.OnSizeChanged(e);
            ApplyWindowCorners();
        }

        private void RegisterGlobalHotkey()
        {
            uint[][] candidates = new uint[][]
            {
                new uint[] { NativeMethods.MOD_CONTROL | NativeMethods.MOD_ALT | NativeMethods.MOD_NOREPEAT, (uint)Keys.L },
                new uint[] { NativeMethods.MOD_CONTROL | NativeMethods.MOD_SHIFT | NativeMethods.MOD_NOREPEAT, (uint)Keys.L },
                new uint[] { NativeMethods.MOD_CONTROL | NativeMethods.MOD_ALT | NativeMethods.MOD_NOREPEAT, (uint)Keys.Q },
                new uint[] { NativeMethods.MOD_CONTROL | NativeMethods.MOD_SHIFT | NativeMethods.MOD_NOREPEAT, (uint)Keys.Space }
            };
            string[] labels = new string[]
            {
                "Ctrl+Alt+L",
                "Ctrl+Shift+L",
                "Ctrl+Alt+Q",
                "Ctrl+Shift+Space"
            };

            for (int i = 0; i < candidates.Length; i++)
            {
                if (NativeMethods.RegisterHotKey(this.Handle, HotkeyId, candidates[i][0], candidates[i][1]))
                {
                    this.hotkeyRegistered = true;
                    this.hotkeyLabel = labels[i];
                    return;
                }
            }
            this.hotkeyRegistered = false;
            this.hotkeyLabel = "";
        }

        /// <summary>
        /// 指定 CDP 调试端口的环境变量名。为空或非法值时不开启端口——
        /// 显式取值而非固定端口，避免与已占用端口冲突。
        /// </summary>
        private const string DevToolsPortVariable = "BLUETODO_DEVTOOLS_PORT";

        /// <summary>
        /// 解析调试端口。只接受 1024-65535 的合法端口号：
        /// 低端口通常需管理员权限且易撞系统服务，超出范围会被运行时拒绝。
        /// 返回 false 表示不开启调试端口。
        /// </summary>
        private static bool TryParseDevToolsPort(string raw, out int port)
        {
            port = 0;
            if (string.IsNullOrEmpty(raw)) return false;

            int parsed;
            if (!int.TryParse(raw.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out parsed))
            {
                return false;
            }
            if (parsed < 1024 || parsed > 65535) return false;

            port = parsed;
            return true;
        }

        private async System.Threading.Tasks.Task InitializeWebViewAsync()
        {
            try
            {
                string userDataFolder = Path.Combine(this.dataDir, "WebView2Data");
                StorageHelper.EnsureDirectory(userDataFolder);

                // CDP 调试端口只在开发模式下开启，随 BLUETODO_DEV 一同门控。
                // 端口即使只绑 127.0.0.1，任何本机进程连上即可执行任意 JS、读取页面数据，
                // 因此绝不能无条件开。注意：WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS 环境变量
                // 与注册表策略在本项目所用的 1.0.2903.40 SDK / Loader 上均不生效（实测），
                // 唯一有效路径是 EnvironmentOptions.AdditionalBrowserArguments。
                CoreWebView2EnvironmentOptions options = null;
                string devPort = Environment.GetEnvironmentVariable(DevToolsPortVariable);
                int port;
                if (TryParseDevToolsPort(devPort, out port))
                {
                    options = new CoreWebView2EnvironmentOptions();
                    options.AdditionalBrowserArguments = "--remote-debugging-port=" + port;
                }

                CoreWebView2Environment env =
                    await CoreWebView2Environment.CreateAsync(null, userDataFolder, options);
                await this.webView.EnsureCoreWebView2Async(env);

                CoreWebView2 core = this.webView.CoreWebView2;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.IsZoomControlEnabled = false;
                core.Settings.AreDevToolsEnabled = !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("BLUETODO_DEV"));

                core.SetVirtualHostNameToFolderMapping(
                    "bluetodo.local",
                    this.webDir,
                    CoreWebView2HostResourceAccessKind.Allow);

                core.SetVirtualHostNameToFolderMapping(
                    "bluetodo.data",
                    this.imagesDir,
                    CoreWebView2HostResourceAccessKind.Allow);

                core.WebMessageReceived += OnWebMessageReceived;
                core.NewWindowRequested += OnNewWindowRequested;

                core.Navigate("https://bluetodo.local/index.html");
            }
            catch (Exception ex)
            {
                // 这条路径原本只弹窗不落盘，用户截图报错时无从定位（弹窗关掉证据就没了）。
                // 日志必须先于弹窗写：弹窗是模态的，用户点掉后进程立即退出。
                StorageHelper.AppendLog(this.dataDir, DescribeWebViewFailure(ex));
                StorageHelper.ShowError(
                    "无法初始化 Microsoft Edge WebView2 Runtime。\n\n"
                        + ex.Message
                        + "\n\n诊断信息已写入 data\\error.log。",
                    "BlueTodo");
                ExitApp();
            }
        }

        /// <summary>
        /// 把异常压成单行——error.log 是行式日志，写入带换行的 ex.ToString()
        /// 会让一条故障散成十几行，后续 grep 全废。
        /// </summary>
        private static string DescribeWebViewFailure(Exception ex)
        {
            if (ex == null) return "webview2 init failed: <null exception>";

            StringBuilder sb = new StringBuilder();
            sb.Append("webview2 init failed: ");
            sb.Append(ex.GetType().Name);
            sb.Append(": ");
            sb.Append(ex.Message);

            // HRESULT 是排查 WebView2 的关键（0x80070003 = 路径找不到，0x80070005 = 拒绝访问），
            // 但 .NET Framework 的 Exception.HResult 需显式格式化才可读。
            try { sb.Append(" (hresult=0x").Append(ex.HResult.ToString("X8")).Append(")"); }
            catch { }

            // 内层异常常承载真实原因（外层多为包装异常），递归展开最多三层防死循环
            Exception inner = ex.InnerException;
            int depth = 0;
            while (inner != null && depth < 3)
            {
                sb.Append(" <- ").Append(inner.GetType().Name).Append(": ").Append(inner.Message);
                inner = inner.InnerException;
                depth++;
            }

            return sb.ToString().Replace("\r", " ").Replace("\n", " ");
        }

        private void OnNewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            e.Handled = true;
            try
            {
                if (!string.IsNullOrEmpty(e.Uri) &&
                    (e.Uri.StartsWith("https://", StringComparison.OrdinalIgnoreCase) ||
                     e.Uri.StartsWith("http://", StringComparison.OrdinalIgnoreCase)))
                {
                    Process.Start(new ProcessStartInfo(e.Uri) { UseShellExecute = true });
                }
            }
            catch
            {
            }
        }

        private void PostWebMessage(string message)
        {
            if (this.webView == null || this.webView.CoreWebView2 == null) return;
            try
            {
                this.webView.CoreWebView2.PostWebMessageAsString(message);
            }
            catch
            {
            }
        }

        private void OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string msg;
            try
            {
                msg = e.TryGetWebMessageAsString();
            }
            catch
            {
                return;
            }
            if (string.IsNullOrEmpty(msg)) return;

            if (msg == "ready")
            {
                this.webReady = true;
                ResetWindowOpacity();
                string json = StorageHelper.ReadTodosJson(this.dataDir);
                PostWebMessage("state:" + (json != null ? json : "null"));
                PostWebMessage("topmost:" + (this.topMost ? "1" : "0"));
                PostWebMessage("hotkey:" + this.hotkeyLabel);
                PostWebMessage("datadir:" + this.dataDir);
                PostWebMessage(string.Format(
                    "host-caps:{{\"resize\":true,\"opacity\":true,\"minW\":{0},\"minH\":{1},\"maxW\":{2},\"maxH\":{3}}}",
                    MinLogicalW, MinLogicalH, MaxLogicalW, MaxLogicalH));
                return;
            }

            if (msg.StartsWith("opacity:", StringComparison.Ordinal))
            {
                SetWindowOpacityFromMessage(msg.Substring(8));
                return;
            }

            if (msg == "drag")
            {
                NativeMethods.ReleaseCapture();
                NativeMethods.SendMessage(this.Handle, NativeMethods.WM_NCLBUTTONDOWN, new IntPtr(NativeMethods.HTCAPTION), IntPtr.Zero);
                return;
            }

            if (msg.StartsWith("resize-edge:", StringComparison.Ordinal))
            {
                StartEdgeResize(msg.Substring(12));
                return;
            }

            if (msg == "min" || msg == "minimize")
            {
                this.Hide();
                return;
            }

            if (msg == "close")
            {
                ExitApp();
                return;
            }

            if (msg == "compact")
            {
                SetCompact(true);
                return;
            }

            if (msg == "expand")
            {
                SetCompact(false);
                return;
            }

            if (msg == "toggle-topmost")
            {
                SetTopMost(!this.topMost);
                return;
            }

            if (msg.StartsWith("topmost:", StringComparison.Ordinal))
            {
                SetTopMost(msg.Substring(8) == "1");
                return;
            }

            if (msg.StartsWith("fontmode:", StringComparison.Ordinal))
            {
                bool nextXlarge = (msg.Substring(9) == "xlarge");
                if (nextXlarge != this.isXlarge)
                {
                    this.isXlarge = nextXlarge;
                    if (this.compactMode)
                    {
                        this.Height = CompactPixelHeight();
                    }
                }
                return;
            }

            if (msg.StartsWith("save:", StringComparison.Ordinal))
            {
                try
                {
                    StorageHelper.WriteTodosJsonAtomic(this.dataDir, msg.Substring(5));
                }
                catch
                {
                }
                return;
            }

            if (msg.StartsWith("export:", StringComparison.Ordinal))
            {
                ExportBackupDialog(msg.Substring(7));
                return;
            }

            if (msg == "open-data-dir")
            {
                try
                {
                    Process.Start(new ProcessStartInfo("explorer.exe", "\"" + this.dataDir + "\"") { UseShellExecute = true });
                }
                catch
                {
                }
                return;
            }

            if (msg == "choose-data-dir")
            {
                ChooseDataDirDialog();
                return;
            }

            if (msg == "ready-to-import")
            {
                ImportBackupFromDialog();
                return;
            }

            if (msg.StartsWith("pick-image:", StringComparison.Ordinal))
            {
                PickImageForTask(msg.Substring(11));
                return;
            }

            if (msg.StartsWith("paste-image:", StringComparison.Ordinal))
            {
                PasteImageForTarget(msg.Substring(12));
                return;
            }

            if (msg.StartsWith("delete-image:", StringComparison.Ordinal))
            {
                StorageHelper.DeleteImage(this.dataDir, msg.Substring(13));
                return;
            }

            if (msg.StartsWith("prune-images:", StringComparison.Ordinal))
            {
                int count = StorageHelper.PruneUnusedImages(this.dataDir, msg.Substring(13));
                PostWebMessage("images-pruned|" + count);
                return;
            }
        }

        private void StartEdgeResize(string dir)
        {
            int ht = 0;
            if (dir == "w") ht = NativeMethods.HTLEFT;
            else if (dir == "e") ht = NativeMethods.HTRIGHT;
            else if (!this.compactMode)
            {
                if (dir == "n") ht = NativeMethods.HTTOP;
                else if (dir == "s") ht = NativeMethods.HTBOTTOM;
                else if (dir == "nw") ht = NativeMethods.HTTOPLEFT;
                else if (dir == "ne") ht = NativeMethods.HTTOPRIGHT;
                else if (dir == "sw") ht = NativeMethods.HTBOTTOMLEFT;
                else if (dir == "se") ht = NativeMethods.HTBOTTOMRIGHT;
            }
            if (ht == 0) return;

            NativeMethods.ReleaseCapture();
            NativeMethods.SendMessage(this.Handle, NativeMethods.WM_NCLBUTTONDOWN, new IntPtr(ht), IntPtr.Zero);
        }

        private void SetWindowOpacityFromMessage(string raw)
        {
            double val;
            if (!double.TryParse((raw ?? "").Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out val) ||
                double.IsNaN(val) || double.IsInfinity(val))
            {
                ResetWindowOpacity();
                return;
            }
            if (val < 0.35) val = 0.35;
            if (val > 1.0) val = 1.0;
            this.Opacity = val;
        }

        private void ResetWindowOpacity()
        {
            if (Math.Abs(this.Opacity - 1.0) > 0.001)
            {
                this.Opacity = 1.0;
            }
        }

        private void SetCompact(bool enable)
        {
            if (enable == this.compactMode)
            {
                if (!enable) PostWebMessage("compact:off");
                return;
            }

            if (enable)
            {
                ResetWindowOpacity();
                this.expandedLogicalW = ClampLogicalW(PxToLogical(this.Width));
                this.expandedLogicalH = ClampLogicalH(PxToLogical(this.Height));
                this.compactMode = true;
                this.Height = CompactPixelHeight();
                ApplyWindowCorners();
                SaveWindowIni();
            }
            else
            {
                this.compactMode = false;
                int targetW = LogicalToPx(this.expandedLogicalW);
                int targetH = LogicalToPx(this.expandedLogicalH);
                this.Size = new Size(targetW, targetH);
                ClampToCurrentScreen();
                ApplyWindowCorners();
                SaveWindowIni();
                PostWebMessage("compact:off");
            }
        }

        private void SetTopMost(bool enable)
        {
            this.topMost = enable;
            this.TopMost = enable;
            if (this.trayTopMostItem != null)
            {
                this.trayTopMostItem.Checked = enable;
            }
            SaveWindowIni();
            if (this.webReady)
            {
                PostWebMessage("topmost:" + (enable ? "1" : "0"));
            }
        }

        private void ExportBackupDialog(string json)
        {
            using (SaveFileDialog dlg = new SaveFileDialog())
            {
                dlg.Title = "导出 BlueTodo 备份";
                dlg.Filter = "JSON 文件 (*.json)|*.json|所有文件 (*.*)|*.*";
                dlg.FileName = "BlueTodo-" + DateTime.Now.ToString("yyyyMMdd-HHmm") + ".json";
                if (dlg.ShowDialog(this) == DialogResult.OK)
                {
                    try
                    {
                        File.WriteAllText(dlg.FileName, json, new UTF8Encoding(false));
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show(this, "导出失败：" + ex.Message, "BlueTodo", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }
                }
            }
        }

        private void ImportBackupFromDialog()
        {
            RestoreAndActivate(false);
            using (OpenFileDialog dlg = new OpenFileDialog())
            {
                dlg.Title = "导入 BlueTodo 备份";
                dlg.Filter = "JSON 文件 (*.json)|*.json|所有文件 (*.*)|*.*";
                if (dlg.ShowDialog(this) == DialogResult.OK)
                {
                    try
                    {
                        string raw = File.ReadAllText(dlg.FileName, new UTF8Encoding(false)).Trim();
                        if (!raw.StartsWith("{") || !raw.EndsWith("}"))
                        {
                            MessageBox.Show(this, "所选文件不是有效的 BlueTodo JSON 备份。", "BlueTodo", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                            return;
                        }
                        StorageHelper.WriteTodosJsonAtomic(this.dataDir, raw);
                        PostWebMessage("state:" + raw);
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show(this, "导入失败：" + ex.Message, "BlueTodo", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }
                }
            }
        }

        private void ChooseDataDirDialog()
        {
            using (FolderBrowserDialog dlg = new FolderBrowserDialog())
            {
                dlg.Description = "选择新的数据存储文件夹（重启后生效）";
                dlg.SelectedPath = this.dataDir;
                if (dlg.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dlg.SelectedPath))
                {
                    try
                    {
                        StorageHelper.SavePendingDataDir(dlg.SelectedPath);
                        PostWebMessage("datadir-pending|" + dlg.SelectedPath);
                    }
                    catch (Exception ex)
                    {
                        PostWebMessage("datadir-error|" + ex.Message);
                    }
                }
            }
        }

        private void PickImageForTask(string taskId)
        {
            using (OpenFileDialog dlg = new OpenFileDialog())
            {
                dlg.Title = "选择图片";
                dlg.Filter = "图片文件 (*.png;*.jpg;*.jpeg;*.gif;*.webp;*.bmp)|*.png;*.jpg;*.jpeg;*.gif;*.webp;*.bmp|所有文件 (*.*)|*.*";
                if (dlg.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dlg.FileName))
                {
                    string err;
                    string payload = StorageHelper.SaveCopiedImage(this.dataDir, dlg.FileName, out err);
                    if (payload != null)
                    {
                        PostWebMessage("image-picked|" + taskId + "|" + payload);
                    }
                    else
                    {
                        PostWebMessage("image-error|" + (err ?? "无法读取图片"));
                    }
                }
            }
        }

        private void PasteImageForTarget(string targetId)
        {
            try
            {
                if (!Clipboard.ContainsImage())
                {
                    PostWebMessage("image-error|剪贴板中没有图片");
                    return;
                }
                using (Image clipImg = Clipboard.GetImage())
                {
                    if (clipImg == null)
                    {
                        PostWebMessage("image-error|无法读取剪贴板图片");
                        return;
                    }
                    string err;
                    string payload = StorageHelper.SaveClipboardImage(this.dataDir, clipImg, out err);
                    if (payload == null)
                    {
                        PostWebMessage("image-error|" + (err ?? "保存粘贴图片失败"));
                        return;
                    }
                    if (targetId == "__new__")
                    {
                        PostWebMessage("image-pasted-new|" + payload);
                    }
                    else
                    {
                        PostWebMessage("image-picked|" + targetId + "|" + payload);
                    }
                }
            }
            catch (Exception ex)
            {
                PostWebMessage("image-error|" + ex.Message);
            }
        }

        private void RestoreAndActivate(bool forceExpand)
        {
            if (!this.Visible)
            {
                this.Show();
            }
            if (this.WindowState == FormWindowState.Minimized)
            {
                NativeMethods.ShowWindow(this.Handle, NativeMethods.SW_RESTORE);
            }
            if (forceExpand && this.compactMode)
            {
                SetCompact(false);
            }
            NativeMethods.SetForegroundWindow(this.Handle);
            this.Activate();
        }

        private void StartShowEventWatcher()
        {
            if (this.showEvent == null) return;
            Thread t = new Thread(delegate()
            {
                WaitHandle[] handles = new WaitHandle[] { this.showEvent, this.stopWaitEvent.WaitHandle };
                while (true)
                {
                    int idx = WaitHandle.WaitAny(handles);
                    if (idx != 0) break;
                    try
                    {
                        if (!this.IsDisposed && this.IsHandleCreated)
                        {
                            this.BeginInvoke(new MethodInvoker(delegate { RestoreAndActivate(false); }));
                        }
                    }
                    catch
                    {
                    }
                }
            });
            t.IsBackground = true;
            t.Start();
        }

        private void OnFormResizeOrMoveEnd(object sender, EventArgs e)
        {
            this.expandedLogicalW = ClampLogicalW(PxToLogical(this.Width));
            if (!this.compactMode)
            {
                this.expandedLogicalH = ClampLogicalH(PxToLogical(this.Height));
            }
            SaveWindowIni();
        }

        private void ExitApp()
        {
            if (this.isExiting) return;
            this.isExiting = true;
            SaveWindowIni();
            CleanupResources();
            Application.Exit();
        }

        private void OnFormClosingHandler(object sender, FormClosingEventArgs e)
        {
            if (!this.isExiting)
            {
                SaveWindowIni();
                CleanupResources();
            }
        }

        private void CleanupResources()
        {
            try { this.stopWaitEvent.Set(); } catch { }
            if (this.hotkeyRegistered && this.IsHandleCreated)
            {
                try { NativeMethods.UnregisterHotKey(this.Handle, HotkeyId); } catch { }
                this.hotkeyRegistered = false;
            }
            if (this.trayIcon != null)
            {
                try
                {
                    this.trayIcon.Visible = false;
                    this.trayIcon.Dispose();
                }
                catch
                {
                }
                this.trayIcon = null;
            }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == NativeMethods.WM_GETMINMAXINFO)
            {
                NativeMethods.MINMAXINFO mmi = (NativeMethods.MINMAXINFO)Marshal.PtrToStructure(
                    m.LParam, typeof(NativeMethods.MINMAXINFO));
                mmi.ptMinTrackSize.x = LogicalToPx(MinLogicalW);
                mmi.ptMaxTrackSize.x = LogicalToPx(MaxLogicalW);
                if (this.compactMode)
                {
                    int ch = CompactPixelHeight();
                    mmi.ptMinTrackSize.y = ch;
                    mmi.ptMaxTrackSize.y = ch;
                }
                else
                {
                    mmi.ptMinTrackSize.y = LogicalToPx(MinLogicalH);
                    mmi.ptMaxTrackSize.y = LogicalToPx(MaxLogicalH);
                }
                Marshal.StructureToPtr(mmi, m.LParam, true);
                m.Result = IntPtr.Zero;
                return;
            }

            if (m.Msg == NativeMethods.WM_NCHITTEST)
            {
                base.WndProc(ref m);
                if ((int)m.Result == NativeMethods.HTCLIENT)
                {
                    long lp = m.LParam.ToInt64();
                    int sx = (short)(lp & 0xFFFF);
                    int sy = (short)((lp >> 16) & 0xFFFF);
                    Point pt = this.PointToClient(new Point(sx, sy));
                    int grip = LogicalToPx(6);
                    int corner = LogicalToPx(10);

                    bool left = pt.X <= grip;
                    bool right = pt.X >= this.ClientSize.Width - grip;
                    bool top = pt.Y <= grip;
                    bool bottom = pt.Y >= this.ClientSize.Height - grip;

                    if (this.compactMode)
                    {
                        if (left) { m.Result = new IntPtr(NativeMethods.HTLEFT); return; }
                        if (right) { m.Result = new IntPtr(NativeMethods.HTRIGHT); return; }
                    }
                    else
                    {
                        if (pt.X <= corner && pt.Y <= corner) { m.Result = new IntPtr(NativeMethods.HTTOPLEFT); return; }
                        if (pt.X >= this.ClientSize.Width - corner && pt.Y <= corner) { m.Result = new IntPtr(NativeMethods.HTTOPRIGHT); return; }
                        if (pt.X <= corner && pt.Y >= this.ClientSize.Height - corner) { m.Result = new IntPtr(NativeMethods.HTBOTTOMLEFT); return; }
                        if (pt.X >= this.ClientSize.Width - corner && pt.Y >= this.ClientSize.Height - corner) { m.Result = new IntPtr(NativeMethods.HTBOTTOMRIGHT); return; }
                        if (left) { m.Result = new IntPtr(NativeMethods.HTLEFT); return; }
                        if (right) { m.Result = new IntPtr(NativeMethods.HTRIGHT); return; }
                        if (top) { m.Result = new IntPtr(NativeMethods.HTTOP); return; }
                        if (bottom) { m.Result = new IntPtr(NativeMethods.HTBOTTOM); return; }
                    }
                }
                return;
            }

            if (m.Msg == NativeMethods.WM_HOTKEY && m.WParam.ToInt32() == HotkeyId)
            {
                PostWebMessage("hotkey-lock");
                return;
            }

            base.WndProc(ref m);
        }
    }
}
