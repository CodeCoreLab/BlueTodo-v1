using System;
using System.Globalization;
using System.Threading;
using System.Windows.Forms;

namespace BlueTodo
{
    internal static class Program
    {
        private const string SingleInstanceMutexName = "BlueTodo.SingleInstance.v1";
        private const string ShowEventName = "BlueTodo.ShowEvent.v1";
        private const string EnableAutoStartSwitch = "--enable-autostart";
        private const string DisableAutoStartSwitch = "--disable-autostart";

        [STAThread]
        private static int Main(string[] args)
        {
            // 命令行开关属控制式命令：先于单实例互斥体处理，执行完立即退出，
            // 既不进 WinForms 消息循环，也不会被已在运行的实例吞掉。
            int switchExitCode;
            if (TryHandleAutoStartSwitch(args, out switchExitCode))
            {
                return switchExitCode;
            }

            // 由开机自启动项拉起时留一条启动记录，便于排查自启动是否真的生效
            if (HasSwitch(args, StorageHelper.AutoStartLaunchArgument))
            {
                LogStartupMarker();
            }

            NativeMethods.EnablePerMonitorDpi();

            bool createdNew;
            using (Mutex mutex = new Mutex(true, SingleInstanceMutexName, out createdNew))
            {
                if (!createdNew)
                {
                    try
                    {
                        using (EventWaitHandle showEvt = EventWaitHandle.OpenExisting(ShowEventName))
                        {
                            showEvt.Set();
                        }
                    }
                    catch
                    {
                    }
                    return 0;
                }

                EventWaitHandle showEvent = null;
                try
                {
                    showEvent = new EventWaitHandle(false, EventResetMode.AutoReset, ShowEventName);
                }
                catch
                {
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                try
                {
                    Application.Run(new WidgetForm(showEvent));
                }
                finally
                {
                    if (showEvent != null)
                    {
                        try { showEvent.Dispose(); } catch { }
                    }
                    GC.KeepAlive(mutex);
                }
            }
            return 0;
        }

        private static bool HasSwitch(string[] args, string name)
        {
            if (args == null) return false;
            for (int i = 0; i < args.Length; i++)
            {
                if (string.Equals((args[i] ?? string.Empty).Trim(), name, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }
            return false;
        }

        /// <summary>
        /// 处理自启动开关类命令行参数。返回 true 表示本次调用属于控制式命令，
        /// 调用方应立即以 exitCode 退出，不再创建窗口。
        /// 退出码：0 = 已按请求生效；1 = 写入或读回校验失败。
        /// </summary>
        private static bool TryHandleAutoStartSwitch(string[] args, out int exitCode)
        {
            exitCode = 0;
            if (args == null || args.Length == 0)
            {
                return false;
            }

            bool enable = false;
            bool matched = false;
            for (int i = 0; i < args.Length; i++)
            {
                string arg = (args[i] ?? string.Empty).Trim();
                if (string.Equals(arg, EnableAutoStartSwitch, StringComparison.OrdinalIgnoreCase))
                {
                    enable = true;
                    matched = true;
                }
                else if (string.Equals(arg, DisableAutoStartSwitch, StringComparison.OrdinalIgnoreCase))
                {
                    enable = false;
                    matched = true;
                }
            }

            if (!matched)
            {
                return false;
            }

            string exePath = Application.ExecutablePath;
            bool ok = StorageHelper.SetAutoStart(enable, exePath);

            // 写注册表成功不等于已生效，读回校验才是运行态口径
            if (ok)
            {
                ok = StorageHelper.IsAutoStartEnabled() == enable;
            }

            try
            {
                StorageHelper.AppendLog(
                    StorageHelper.ResolveDataDir(),
                    string.Format(
                        CultureInfo.InvariantCulture,
                        "autostart: switch={0} exe=\"{1}\" result={2}",
                        enable ? EnableAutoStartSwitch : DisableAutoStartSwitch,
                        exePath,
                        ok ? "ok" : "failed"));
            }
            catch
            {
            }

            exitCode = ok ? 0 : 1;
            return true;
        }

        private static void LogStartupMarker()
        {
            try
            {
                StorageHelper.AppendLog(
                    StorageHelper.ResolveDataDir(),
                    string.Format(
                        CultureInfo.InvariantCulture,
                        "startup: {0} launch, pid={1} exe=\"{2}\"",
                        StorageHelper.AutoStartLaunchArgument,
                        System.Diagnostics.Process.GetCurrentProcess().Id,
                        Application.ExecutablePath));
            }
            catch
            {
            }
        }
    }
}
