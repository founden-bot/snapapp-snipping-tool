using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Linq;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;

namespace SnapAppWindows
{
    /// <summary>The words in a picture, read by the text recognition Windows has. Nothing leaves the PC for it.</summary>
    internal static class Reader
    {
        /// <summary>The text, an empty one when there is none, or null when this Windows has no text recognition.</summary>
        public static async Task<string> Read(Bitmap picture)
        {
            var engine = OcrEngine.TryCreateFromUserProfileLanguages();
            if (engine == null) { var any = OcrEngine.AvailableRecognizerLanguages.FirstOrDefault(); if (any != null) engine = OcrEngine.TryCreateFromLanguage(any); }
            if (engine == null) return null;
            int most = (int)OcrEngine.MaxImageDimension; var lines = new List<string>();
            foreach (var part in Parts(picture, Math.Min(2400, most)))
                using (var clear = Clear(picture, part, most))
                using (var soft = Soft(clear))
                    lines.AddRange((await engine.RecognizeAsync(soft)).Lines.Select(l => l.Text));
            return Join(lines);
        }

        internal static string Join(IEnumerable<string> lines) => string.Join(Environment.NewLine, lines.Select(l => tight.Replace(l, "").Trim()).Where(l => l != ""));
        /// <summary>Windows puts a space between any two characters of Chinese and Japanese; those languages have none.</summary>
        private const string Wide = @"[\u3000-\u30FF\u3400-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]";
        private static readonly Regex tight = new Regex("(?<=" + Wide + @")\s+(?=" + Wide + ")", RegexOptions.Compiled);

        /// <summary>A tall picture in pieces, each cut where its row has a single colour, so no line of text is read in halves.</summary>
        internal static IEnumerable<Rectangle> Parts(Bitmap picture, int tall)
        {
            int top = 0;
            while (picture.Height - top > tall)
            {
                int end = top + tall;
                for (int y = end; y > top + tall * 2 / 3; y--) if (Plain(picture, y)) { end = y; break; }
                yield return new Rectangle(0, top, picture.Width, end - top); top = end;
            }
            yield return new Rectangle(0, top, picture.Width, picture.Height - top);
        }

        private static bool Plain(Bitmap picture, int y)
        {
            var row = picture.LockBits(new Rectangle(0, y, picture.Width, 1), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb);
            try { var line = new int[picture.Width]; System.Runtime.InteropServices.Marshal.Copy(row.Scan0, line, 0, line.Length); int first = line[line.Length / 2] & 0xFFFFFF, odd = 0; foreach (var c in line) if ((c & 0xFFFFFF) != first) odd++; return odd < line.Length / 25; }
            finally { picture.UnlockBits(row); }
        }

        /// <summary>Letters of an ordinary screen are small for Windows' reader: twice as large they are read right far more often.</summary>
        private static Bitmap Clear(Bitmap picture, Rectangle part, int most)
        {
            int by = Math.Max(part.Width, part.Height) * 2 <= most && (long)part.Width * part.Height < 6_000_000 ? 2 : 1;
            // Around a very small snip some empty room, which the reader needs to see it as text at all.
            int edge = 24; var ground = picture.GetPixel(part.X, part.Y);
            int w = Math.Min(most, part.Width * by + 2 * edge), h = Math.Min(most, part.Height * by + 2 * edge);
            var clear = new Bitmap(w, h, PixelFormat.Format32bppPArgb);
            using (var pen = Graphics.FromImage(clear)) { pen.Clear(Color.FromArgb(255, ground)); pen.InterpolationMode = InterpolationMode.HighQualityBicubic; pen.PixelOffsetMode = PixelOffsetMode.HighQuality; pen.DrawImage(picture, new Rectangle(edge, edge, w - 2 * edge, h - 2 * edge), part, GraphicsUnit.Pixel); }
            return clear;
        }

        private static SoftwareBitmap Soft(Bitmap picture)
        {
            var data = picture.LockBits(new Rectangle(0, 0, picture.Width, picture.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppPArgb);
            try { var bytes = new byte[data.Stride * data.Height]; System.Runtime.InteropServices.Marshal.Copy(data.Scan0, bytes, 0, bytes.Length); return SoftwareBitmap.CreateCopyFromBuffer(bytes.AsBuffer(), BitmapPixelFormat.Bgra8, picture.Width, picture.Height, BitmapAlphaMode.Premultiplied); }
            finally { picture.UnlockBits(data); }
        }
    }
}
