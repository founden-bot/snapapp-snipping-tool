using System;
using System.Collections.Generic;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>What stands on the desk now: the windows a click can pick, and the screens they are on.</summary>
    internal static class Desk
    {
        private delegate bool Each(IntPtr hwnd, IntPtr extra);
        [DllImport("user32.dll")] private static extern bool EnumWindows(Each each, IntPtr extra);
        [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hwnd);
        [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr hwnd);
        [DllImport("user32.dll", EntryPoint = "GetWindowLongW")] private static extern int Style(IntPtr hwnd, int which);
        [DllImport("dwmapi.dll")] private static extern int DwmGetWindowAttribute(IntPtr hwnd, int what, out Native.RECT value, int size);
        [DllImport("dwmapi.dll")] private static extern int DwmGetWindowAttribute(IntPtr hwnd, int what, out int value, int size);

        /// <summary>Every screen together. A screen left of or above the first one makes its corner negative.</summary>
        public static Rectangle All => SystemInformation.VirtualScreen;

        /// <summary>The windows someone can see, the one in front first, each as large as it looks (without its shadow).</summary>
        public static List<Rectangle> Windows()
        {
            var found = new List<Rectangle>();
            EnumWindows((hwnd, _) =>
            {
                if (!IsWindowVisible(hwnd) || IsIconic(hwnd)) return true;
                if (DwmGetWindowAttribute(hwnd, 14, out int cloaked, 4) == 0 && cloaked != 0) return true; // another desktop, or an app asleep
                var kind = Native.ClassOf(hwnd);
                if (kind == "Progman" || kind == "WorkerW" || (Style(hwnd, -20) & 0x20) != 0) return true; // the desktop itself; what clicks fall through
                if (DwmGetWindowAttribute(hwnd, 9, out Native.RECT r, 16) != 0 && !Native.GetWindowRect(hwnd, out r)) return true;
                if (r.Width >= 40 && r.Height >= 24) found.Add(Rectangle.FromLTRB(r.Left, r.Top, r.Right, r.Bottom));
                return true;
            }, IntPtr.Zero);
            return found;
        }

        /// <summary>The screen a place is on, and how much larger than at 96 dots an inch things are drawn there.</summary>
        public static Rectangle ScreenAt(Point at, out double scale, bool work = false)
        {
            var info = Native.MonitorAt(new Native.POINT { X = at.X, Y = at.Y }, out scale);
            var r = work ? info.rcWork : info.rcMonitor;
            return Rectangle.FromLTRB(r.Left, r.Top, r.Right, r.Bottom);
        }
    }
}
