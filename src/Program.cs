using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

namespace SnapAppWindows
{
    internal static class Program
    {
        public static readonly string Folder = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        public static readonly string Version = Assembly.GetExecutingAssembly().GetName().Version.ToString(3);

        /// <summary>
        /// SnapApp Snipping Tool.exe           opens its window and stays next to the clock
        /// SnapApp Snipping Tool.exe --tray    only next to the clock (how it starts with Windows)
        /// SnapApp Snipping Tool.exe --snip    a snip at once
        /// SnapApp Snipping Tool.exe --quit    closes a running one (the installer's)
        /// SnapApp Snipping Tool.exe --leave   takes back what it set in Windows (the uninstaller's)
        /// </summary>
        [STAThread]
        private static int Main(string[] args)
        {
            if (args.Length == 2 && args[0] == "--self-test") return SelfTest.Run(args[1]);
            if (args.Contains("--leave")) { Settings.Leave(); return 0; }
            var who = Environment.UserName.ToLowerInvariant();
            using (var open = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\SnapAppSnip-open-" + who))
            using (var snip = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\SnapAppSnip-snip-" + who))
            using (var quit = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\SnapAppSnip-quit-" + who))
            using (var one = new Mutex(true, "Local\\SnapAppSnip-" + who, out bool first))
            {
                if (args.Contains("--quit"))
                {
                    if (!first) { quit.Set(); try { one.WaitOne(8000); } catch (AbandonedMutexException) { } }
                    return 0;
                }
                if (!first) { if (!args.Contains("--tray")) (args.Contains("--snip") ? snip : open).Set(); return 0; }

                AppDomain.CurrentDomain.UnhandledException += (s, e) => Log.Write("stopped: " + e.ExceptionObject);
                Application.ThreadException += (s, e) => Log.Write("error: " + e.Exception);
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Words.Load(Path.Combine(Folder, "web")); Settings.FirstStart();
                using (var host = new Host(args.Contains("--tray") || args.Contains("--snip")))
                {
                    if (args.Contains("--snip")) host.Post(host.Snip);
                    new Thread(() =>
                    {
                        while (true)
                        {
                            int which = WaitHandle.WaitAny(new WaitHandle[] { open, snip, quit });
                            host.Post(which == 0 ? () => host.Open(null) : which == 1 ? host.Snip : new Action(host.Quit));
                            if (which == 2) return;
                        }
                    }) { IsBackground = true }.Start();
                    Application.Run(host);
                    one.ReleaseMutex();
                    Updater.Install(host.Update);
                }
                return 0;
            }
        }
    }
}
