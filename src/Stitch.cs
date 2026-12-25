using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

namespace SnapAppWindows
{
    /// <summary>
    /// Pictures of a page while it scrolls become one tall picture. The work is done by snaplong.dll, the joining core of
    /// SnapApp's Android app (native/bridge.cpp), which comes for both kinds of processor Windows runs on.
    /// </summary>
    internal sealed class Stitch : IDisposable
    {
        public enum Came { First, Still, Moved, Lost, Full, Failed }

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] private static extern IntPtr LoadLibrary(string path);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern IntPtr snap_new(int edge, long maxPixels, int maxRows, byte[] spill);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern int snap_add(IntPtr handle, IntPtr rows, int width, int count, int pointer);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern int snap_placed(IntPtr handle);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern int snap_rows(IntPtr handle);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern int snap_finish(IntPtr handle, byte[] kept, byte[] whole, byte[] first, int rows);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern void snap_free(IntPtr handle);
        [DllImport("snaplong", CallingConvention = CallingConvention.Cdecl)] private static extern int snap_pdf(IntPtr rows, int width, int count, int stride, byte[] kept, byte[] pdf);

        static Stitch()
        {
            var kind = RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64" : "x64";
            if (LoadLibrary(Path.Combine(Program.Folder, kind, "snaplong.dll")) == IntPtr.Zero) Log.Write("snaplong.dll: " + Marshal.GetLastWin32Error());
        }

        private static byte[] Name(string path) => Encoding.UTF8.GetBytes((path ?? "") + "\0");
        private static string Aside(string end) => Path.Combine(Path.GetTempPath(), "SnapApp-" + Guid.NewGuid().ToString("N") + end);
        private IntPtr handle;

        /// <param name="edge">How many columns on the right a scroll bar can cover.</param>
        public Stitch(int edge, long maxPixels, int maxRows) { handle = snap_new(edge, maxPixels, maxRows, Name(Aside(".rows"))); if (handle == IntPtr.Zero) throw new OutOfMemoryException(); }

        /// <param name="pointer">The row of the picture the mouse pointer is on, -1 when it is elsewhere: what lights up under it is not the page.</param>
        public Came Add(Canvas picture, int pointer = -1) => (Came)snap_add(handle, picture.Bits, picture.Width, picture.Height, pointer);
        /// <summary>Whether the last picture found its place in the page.</summary>
        public bool Placed => snap_placed(handle) != 0;
        public int Rows => snap_rows(handle);
        /// <summary>Writes the whole picture, and its first rows as a picture of their own when it is longer than they are. Answers its rows, 0 when it could not.</summary>
        public int Finish(string whole, string first, int rows) => snap_finish(handle, Name(Aside(".snap")), Name(whole), Name(Rows > rows ? first : null), rows);
        public void Dispose() { if (handle != IntPtr.Zero) { snap_free(handle); handle = IntPtr.Zero; } }

        /// <summary>A picture as a PDF of A4 pages, cut where no line of text is cut in half.</summary>
        public static bool Pdf(System.Drawing.Bitmap picture, string file)
        {
            var data = picture.LockBits(new System.Drawing.Rectangle(0, 0, picture.Width, picture.Height), System.Drawing.Imaging.ImageLockMode.ReadOnly, System.Drawing.Imaging.PixelFormat.Format32bppRgb);
            try { return snap_pdf(data.Scan0, data.Width, data.Height, data.Stride, Name(Aside(".snap")), Name(file)) > 0; }
            finally { picture.UnlockBits(data); }
        }
    }
}
