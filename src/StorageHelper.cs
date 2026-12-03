using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Win32;

namespace BlueTodo
{
    internal sealed class WindowIni
    {
        public int? X;
        public int? Y;
        public int? Width;
        public int? Height;
        public bool TopMost = true;
    }

    internal static class StorageHelper
    {
        /// <summary>自启动项追加的启动开关，用于区分"开机拉起"与用户手动启动。</summary>
        public const string AutoStartLaunchArgument = "--autostart";

        private static readonly UTF8Encoding Utf8NoBom = new UTF8Encoding(false);
        private static readonly Regex SafeFileRegex = new Regex("^[A-Za-z0-9._-]{1,120}$", RegexOptions.Compiled);

        public static string DefaultBaseDir
        {
            get
            {
                return Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "BlueTodo");
            }
        }

        public static string DataDirPointerFile
        {
            get { return Path.Combine(DefaultBaseDir, "data_dir.txt"); }
        }

        public static string ResolveDataDir()
        {
            string envDir = Environment.GetEnvironmentVariable("BLUETODO_DATA_DIR");
            if (!string.IsNullOrEmpty(envDir))
            {
                string trimmedEnv = envDir.Trim();
                // 环境变量指定的目录可能不可达（不存在的盘符 / 无写权限），
                // 此时必须降级到默认目录，而不是让 CreateDirectory 抛出
                // UnauthorizedAccessException 把构造函数整个打掉。
                if (trimmedEnv.Length > 0 &&
                    EnsureDirectory(trimmedEnv) &&
                    EnsureDirectory(Path.Combine(trimmedEnv, "images")))
                {
                    return trimmedEnv;
                }
            }

            try
            {
                if (File.Exists(DataDirPointerFile))
                {
                    string saved = File.ReadAllText(DataDirPointerFile, Utf8NoBom).Trim();
                    if (saved.Length > 0 && Directory.Exists(saved) &&
                        EnsureDirectory(Path.Combine(saved, "images")))
                    {
                        return saved;
                    }
                }
            }
            catch
            {
            }

            string fallback = DefaultBaseDir;
            EnsureDirectory(fallback);
            EnsureDirectory(Path.Combine(fallback, "images"));
            return fallback;
        }

        public static void SavePendingDataDir(string newDir)
        {
            EnsureDirectory(DefaultBaseDir);
            EnsureDirectory(newDir);
            EnsureDirectory(Path.Combine(newDir, "images"));
            File.WriteAllText(DataDirPointerFile, newDir.Trim(), Utf8NoBom);
        }

        /// <summary>
        /// 确保目录存在。返回 false 表示无法创建（盘符不存在、权限不足等），
        /// 调用方据此降级而不是让异常冒泡到构造函数。
        /// </summary>
        public static bool EnsureDirectory(string path)
        {
            if (string.IsNullOrEmpty(path)) return false;
            try
            {
                if (Directory.Exists(path)) return true;
                Directory.CreateDirectory(path);
                return Directory.Exists(path);
            }
            catch
            {
                return false;
            }
        }

        public static string ReadTodosJson(string dataDir)
        {
            string path = Path.Combine(dataDir, "todos.json");
            if (!File.Exists(path)) return null;
            try
            {
                string raw = File.ReadAllText(path, Utf8NoBom);
                if (string.IsNullOrWhiteSpace(raw)) return null;
                return raw.Trim();
            }
            catch
            {
                return null;
            }
        }

        public static void WriteTodosJsonAtomic(string dataDir, string json)
        {
            EnsureDirectory(dataDir);
            string target = Path.Combine(dataDir, "todos.json");
            string tmp = target + ".tmp";
            File.WriteAllText(tmp, json, Utf8NoBom);
            try
            {
                if (File.Exists(target))
                {
                    File.Replace(tmp, target, null, true);
                }
                else
                {
                    File.Move(tmp, target);
                }
            }
            catch
            {
                File.Copy(tmp, target, true);
                try { File.Delete(tmp); } catch { }
            }
        }

        public static WindowIni ReadWindowIni(string dataDir)
        {
            WindowIni ini = new WindowIni();
            string path = Path.Combine(dataDir, "window.ini");
            if (!File.Exists(path)) return ini;
            try
            {
                string[] lines = File.ReadAllLines(path, Utf8NoBom);
                for (int i = 0; i < lines.Length; i++)
                {
                    string line = lines[i].Trim();
                    if (line.Length == 0 || line.StartsWith("#") || line.StartsWith(";")) continue;
                    int eq = line.IndexOf('=');
                    if (eq <= 0) continue;
                    string key = line.Substring(0, eq).Trim().ToLowerInvariant();
                    string val = line.Substring(eq + 1).Trim();
                    int num;
                    if (key == "x" && int.TryParse(val, out num)) ini.X = num;
                    else if (key == "y" && int.TryParse(val, out num)) ini.Y = num;
                    else if ((key == "w" || key == "width") && int.TryParse(val, out num)) ini.Width = num;
                    else if ((key == "h" || key == "height") && int.TryParse(val, out num)) ini.Height = num;
                    else if (key == "topmost") ini.TopMost = (val != "0" && val.ToLowerInvariant() != "false");
                }
            }
            catch
            {
            }
            return ini;
        }

        public static void WriteWindowIni(string dataDir, WindowIni ini)
        {
            try
            {
                EnsureDirectory(dataDir);
                StringBuilder sb = new StringBuilder();
                if (ini.X.HasValue) sb.AppendLine("x=" + ini.X.Value);
                if (ini.Y.HasValue) sb.AppendLine("y=" + ini.Y.Value);
                if (ini.Width.HasValue) sb.AppendLine("w=" + ini.Width.Value);
                if (ini.Height.HasValue) sb.AppendLine("h=" + ini.Height.Value);
                sb.AppendLine("topmost=" + (ini.TopMost ? "1" : "0"));
                string path = Path.Combine(dataDir, "window.ini");
                File.WriteAllText(path, sb.ToString(), Utf8NoBom);
            }
            catch
            {
            }
        }

        public static bool IsSafeImageFileName(string file)
        {
            if (string.IsNullOrEmpty(file)) return false;
            if (file.IndexOf("..", StringComparison.Ordinal) >= 0) return false;
            return SafeFileRegex.IsMatch(file);
        }

        public static string SaveCopiedImage(string dataDir, string sourcePath, out string error)
        {
            error = null;
            try
            {
                string imagesDir = Path.Combine(dataDir, "images");
                EnsureDirectory(imagesDir);
                string ext = Path.GetExtension(sourcePath);
                if (string.IsNullOrEmpty(ext)) ext = ".png";
                ext = ext.ToLowerInvariant();
                if (ext != ".png" && ext != ".jpg" && ext != ".jpeg" && ext != ".gif" && ext != ".webp" && ext != ".bmp")
                {
                    ext = ".png";
                }

                string id = "img" + DateTime.UtcNow.Ticks.ToString("x");
                string fileName = id + ext;
                string destPath = Path.Combine(imagesDir, fileName);
                File.Copy(sourcePath, destPath, true);

                int w = 0;
                int h = 0;
                try
                {
                    using (Image img = Image.FromFile(destPath))
                    {
                        w = img.Width;
                        h = img.Height;
                    }
                }
                catch
                {
                }

                string origName = Path.GetFileName(sourcePath);
                return BuildImageJson(id, fileName, origName, w, h);
            }
            catch (Exception ex)
            {
                error = ex.Message;
                return null;
            }
        }

        public static string SaveClipboardImage(string dataDir, Image clipImg, out string error)
        {
            error = null;
            try
            {
                string imagesDir = Path.Combine(dataDir, "images");
                EnsureDirectory(imagesDir);
                string id = "img" + DateTime.UtcNow.Ticks.ToString("x");
                string fileName = id + ".png";
                string destPath = Path.Combine(imagesDir, fileName);
                clipImg.Save(destPath, ImageFormat.Png);
                return BuildImageJson(id, fileName, "clipboard.png", clipImg.Width, clipImg.Height);
            }
            catch (Exception ex)
            {
                error = ex.Message;
                return null;
            }
        }

        public static void DeleteImage(string dataDir, string fileName)
        {
            if (!IsSafeImageFileName(fileName)) return;
            try
            {
                string full = Path.Combine(Path.Combine(dataDir, "images"), fileName);
                if (File.Exists(full)) File.Delete(full);
            }
            catch
            {
            }
        }

        public static int PruneUnusedImages(string dataDir, string usedCsv)
        {
            int removed = 0;
            try
            {
                string imagesDir = Path.Combine(dataDir, "images");
                if (!Directory.Exists(imagesDir)) return 0;
                HashSet<string> used = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                if (!string.IsNullOrEmpty(usedCsv))
                {
                    string[] parts = usedCsv.Split(',');
                    for (int i = 0; i < parts.Length; i++)
                    {
                        string p = parts[i].Trim();
                        if (p.Length > 0) used.Add(p);
                    }
                }
                string[] files = Directory.GetFiles(imagesDir);
                for (int j = 0; j < files.Length; j++)
                {
                    string name = Path.GetFileName(files[j]);
                    if (!used.Contains(name))
                    {
                        try
                        {
                            File.Delete(files[j]);
                            removed++;
                        }
                        catch
                        {
                        }
                    }
                }
            }
            catch
            {
            }
            return removed;
        }

        public static string BuildImageJson(string id, string file, string name, int w, int h)
        {
            return "{" +
                "\"id\":" + JsonEscape(id) + "," +
                "\"file\":" + JsonEscape(file) + "," +
                "\"name\":" + JsonEscape(name) + "," +
                "\"w\":" + w + "," +
                "\"h\":" + h +
                "}";
        }

        public static string JsonEscape(string s)
        {
            if (s == null) return "\"\"";
            StringBuilder sb = new StringBuilder(s.Length + 8);
            sb.Append('"');
            for (int i = 0; i < s.Length; i++)
            {
                char ch = s[i];
                if (ch == '\\') sb.Append("\\\\");
                else if (ch == '"') sb.Append("\\\"");
                else if (ch == '\r') sb.Append("\\r");
                else if (ch == '\n') sb.Append("\\n");
                else if (ch == '\t') sb.Append("\\t");
                else if (ch < 32) sb.AppendFormat("\\u{0:x4}", (int)ch);
                else sb.Append(ch);
            }
            sb.Append('"');
            return sb.ToString();
        }

        private const long MaxLogBytes = 256 * 1024;

        /// <summary>
        /// 是否抑制模态弹窗。自动化测试（含故障注入用例）会故意制造启动失败，
        /// 此时弹窗没有人去点，既会阻塞测试进程、又会把对话框弹到用户桌面上。
        /// 由 BLUETODO_NO_DIALOG=1 关闭；日志照常写入，不损失诊断信息。
        /// </summary>
        public static bool IsDialogSuppressed()
        {
            string v = null;
            try { v = Environment.GetEnvironmentVariable("BLUETODO_NO_DIALOG"); }
            catch { return false; }
            if (string.IsNullOrEmpty(v)) return false;
            v = v.Trim();
            return string.Equals(v, "1", StringComparison.OrdinalIgnoreCase)
                || string.Equals(v, "true", StringComparison.OrdinalIgnoreCase);
        }

        /// <summary>
        /// 统一的错误提示出口。抑制模式下静默返回，否则弹模态框。
        /// </summary>
        public static void ShowError(string message, string caption)
        {
            if (IsDialogSuppressed()) return;
            MessageBox.Show(message, caption, MessageBoxButtons.OK, MessageBoxIcon.Error);
        }

        /// <summary>
        /// 把异常压成一行——error.log 是行式日志，写入带换行的 ex.ToString()
        /// 会让一条故障散成十几行，后续 grep 全废。Program 与 WidgetForm 共用。
        /// </summary>
        public static string DescribeException(string tag, Exception ex)
        {
            if (ex == null) return tag + ": <null exception>";

            StringBuilder sb = new StringBuilder();
            sb.Append(tag).Append(": ");
            sb.Append(ex.GetType().Name).Append(": ").Append(ex.Message);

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

        /// <summary>
        /// 兜底日志：常态写 data\error.log；若数据目录本身不可用（正是崩溃成因之一），
        /// 退到 %TEMP% 写一份 crash-*.log，保证「启动即死」这类故障也留下证据。
        /// </summary>
        public static bool AppendFatalLog(string message)
        {
            if (message == null) return false;

            string dir = null;
            try { dir = ResolveDataDir(); }
            catch { }

            if (AppendLog(dir, message)) return true;

            // 数据目录不可用时上面静默失败，此处退到临时目录补一份，保证有证据可查
            try
            {
                string tmpDir = Path.Combine(Path.GetTempPath(), "BlueTodo");
                if (!EnsureDirectory(tmpDir)) return false;
                File.AppendAllText(
                    Path.Combine(tmpDir, "crash.log"),
                    DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture)
                        + " " + message + Environment.NewLine,
                    Utf8NoBom);
                return true;
            }
            catch
            {
                return false;
            }
        }

        /// <summary>
        /// 追加一行启动/自启动诊断日志到 data\error.log。超过 256 KB 时轮转一份 .old，
        /// 避免长期运行把日志写爆。任何异常都吞掉——日志失败不能影响主流程。
        /// 返回 false 表示没写进去（目录不可达），调用方据此决定是否换位置重试。
        /// </summary>
        public static bool AppendLog(string dataDir, string message)
        {
            if (string.IsNullOrEmpty(dataDir) || message == null) return false;
            try
            {
                if (!EnsureDirectory(dataDir)) return false;
                string path = Path.Combine(dataDir, "error.log");
                try
                {
                    FileInfo fi = new FileInfo(path);
                    if (fi.Exists && fi.Length > MaxLogBytes)
                    {
                        string old = path + ".old";
                        if (File.Exists(old)) File.Delete(old);
                        File.Move(path, old);
                    }
                }
                catch
                {
                }

                string line = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture)
                    + " " + message + Environment.NewLine;
                File.AppendAllText(path, line, Utf8NoBom);
                return true;
            }
            catch
            {
                return false;
            }
        }

        public static bool IsAutoStartEnabled()
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", false))
                {
                    if (key == null) return false;
                    object val = key.GetValue("BlueTodo");
                    return val != null && !string.IsNullOrEmpty(val.ToString());
                }
            }
            catch
            {
                return false;
            }
        }

        /// <summary>
        /// 写入/删除 HKCU Run 项。启用时追加 --autostart 开关，便于程序区分
        /// "开机拉起" 与 "用户手动启动"，在 error.log 留下可核查的启动记录。
        /// </summary>
        public static bool SetAutoStart(bool enabled, string exePath)
        {
            try
            {
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                {
                    if (key == null) return false;
                    if (enabled)
                    {
                        key.SetValue("BlueTodo", "\"" + exePath + "\" " + AutoStartLaunchArgument);
                    }
                    else
                    {
                        if (key.GetValue("BlueTodo") != null) key.DeleteValue("BlueTodo", false);
                    }
                    return true;
                }
            }
            catch
            {
                return false;
            }
        }
    }
}
