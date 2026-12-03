using System;
using System.Threading;
using System.Windows.Forms;

namespace BlueTodo
{
    internal static class Program
    {
        private const string SingleInstanceMutexName = "BlueTodo.SingleInstance.v1";
        private const string ShowEventName = "BlueTodo.ShowEvent.v1";

        [STAThread]
        private static void Main()
        {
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
                    return;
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
        }
    }
}
