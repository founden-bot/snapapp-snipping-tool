using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

namespace SnapAppWindows
{
    /// <summary>Pixels in memory that Windows draws on and this program reads: blue, green, red and one unused, from the top left.</summary>
    internal sealed class Canvas : IDisposable
    {
        [StructLayout(LayoutKind.Sequential)] private struct HEADER { public int size, width, height; public short planes, bits; public int packing, bytes, x, y, used, important; }
        [DllImport("gdi32.dll")] private static extern IntPtr CreateCompatibleDC(IntPtr dc);
        [DllImport("gdi32.dll")] private static extern IntPtr CreateDIBSection(IntPtr dc, ref HEADER info, uint use, out IntPtr bits, IntPtr section, uint offset);
        [DllImport("gdi32.dll")] private static extern IntPtr SelectObject(IntPtr dc, IntPtr what);
        [DllImport("gdi32.dll")] private static extern bool DeleteDC(IntPtr dc);
        [DllImport("gdi32.dll")] private static extern bool DeleteObject(IntPtr what);
        [DllImport("gdi32.dll")] private static extern bool GdiFlush();
        [DllImport("msvcrt.dll", CallingConvention = CallingConvention.Cdecl)] private static extern int memcmp(IntPtr a, IntPtr b, UIntPtr count);
        [DllImport("kernel32.dll", EntryPoint = "RtlMoveMemory")] private static extern void Copy(IntPtr to, IntPtr from, UIntPtr count);

        public readonly int Width, Height;
        public readonly IntPtr Dc, Bits;
        private readonly IntPtr bitmap, before;

        public Canvas(int width, int height)
        {
            Width = width; Height = height;
            var info = new HEADER { size = 40, width = width, height = -height, planes = 1, bits = 32 };
            Dc = CreateCompatibleDC(IntPtr.Zero);
            bitmap = CreateDIBSection(Dc, ref info, 0, out Bits, IntPtr.Zero, 0);
            if (bitmap == IntPtr.Zero) { DeleteDC(Dc); throw new OutOfMemoryException(); }
            before = SelectObject(Dc, bitmap);
        }

        /// <summary>What is on the screen there now. The pointer is never in it.</summary>
        public void Take(Point at)
        {
            var screen = Native.GetDC(IntPtr.Zero);
            try { Native.BitBlt(Dc, 0, 0, Width, Height, screen, at.X, at.Y, Native.SRCCOPY); GdiFlush(); }
            finally { Native.ReleaseDC(IntPtr.Zero, screen); }
        }

        public void Show(IntPtr dc, Rectangle part) => Native.BitBlt(dc, part.X, part.Y, part.Width, part.Height, Dc, part.X, part.Y, Native.SRCCOPY);
        public void From(Canvas other, Rectangle part) => Native.BitBlt(Dc, part.X, part.Y, part.Width, part.Height, other.Dc, part.X, part.Y, Native.SRCCOPY);

        /// <summary>The same picture with less light, for what is not picked.</summary>
        public unsafe Canvas Dimmed()
        {
            var dim = new Canvas(Width, Height);
            uint* from = (uint*)Bits, to = (uint*)dim.Bits; long all = (long)Width * Height;
            // Five eighths of every colour, all three at once.
            for (long i = 0; i < all; i++) { uint c = from[i]; to[i] = ((c >> 1) & 0x7F7F7F) + ((c >> 3) & 0x1F1F1F); }
            return dim;
        }

        public bool Same(Canvas other) => memcmp(Bits, other.Bits, (UIntPtr)((ulong)Width * (ulong)Height * 4)) == 0;

        /// <summary>A part of it as a picture of its own.</summary>
        public Bitmap Picture(Rectangle part)
        {
            var picture = new Bitmap(part.Width, part.Height, PixelFormat.Format32bppRgb);
            var data = picture.LockBits(new Rectangle(Point.Empty, part.Size), ImageLockMode.WriteOnly, PixelFormat.Format32bppRgb);
            for (int y = 0; y < part.Height; y++) Copy(data.Scan0 + y * data.Stride, Bits + (int)(((long)(part.Y + y) * Width + part.X) * 4), (UIntPtr)(uint)(part.Width * 4));
            picture.UnlockBits(data);
            return picture;
        }

        public void Dispose() { SelectObject(Dc, before); DeleteObject(bitmap); DeleteDC(Dc); }
    }
}
