using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>How everything outside the page looks: SnapApp's colours, and shapes with round corners.</summary>
    internal static class Look
    {
        public static readonly Color Blue = Color.FromArgb(0, 117, 222), BlueDeep = Color.FromArgb(0, 104, 198), Ink = Color.FromArgb(24, 33, 47), Soft = Color.FromArgb(238, 241, 245), Softer = Color.FromArgb(226, 231, 237), Edge = Color.FromArgb(214, 220, 228);

        public static GraphicsPath Round(RectangleF r, float radius)
        {
            var path = new GraphicsPath(); float d = System.Math.Min(radius * 2, System.Math.Min(r.Width, r.Height));
            path.AddArc(r.X, r.Y, d, d, 180, 90); path.AddArc(r.Right - d, r.Y, d, d, 270, 90); path.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90); path.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            path.CloseFigure(); return path;
        }

        public static void Fill(Graphics pen, RectangleF r, float radius, Color color) { using (var path = Round(r, radius)) using (var fill = new SolidBrush(color)) pen.FillPath(fill, path); }

        public static Font Letters(double scale, double size = 13) => new Font("Segoe UI Semibold", (float)(size * scale), GraphicsUnit.Pixel);
        /// <summary>Windows' own symbols, in the font both Windows 10 and 11 have.</summary>
        public static Font Symbols(double scale, double size = 16) => new Font("Segoe MDL2 Assets", (float)(size * scale), GraphicsUnit.Pixel);

        public const TextFormatFlags Middle = TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPadding | TextFormatFlags.NoPrefix | TextFormatFlags.SingleLine;
        public static int Width(string text, Font font) => TextRenderer.MeasureText(text, font, Size.Empty, TextFormatFlags.NoPadding | TextFormatFlags.NoPrefix | TextFormatFlags.SingleLine).Width;
    }
}
