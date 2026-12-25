using System;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;

namespace SnapAppWindows
{
    /// <summary>The rules, checked on every build: `SnapApp Snipping Tool.exe --self-test report.txt` (exit code 0: all right).</summary>
    internal static class SelfTest
    {
        public static int Run(string file)
        {
            var report = new StringBuilder(); int passed = 0, failed = 0;
            void Is(string what, object got, object want) { if (Equals(got, want)) passed++; else { failed++; report.AppendLine("FAILED " + what + ": got <" + got + ">, want <" + want + ">"); } }

            var screen = new Rectangle(0, 0, 1920, 1040); var bar = new Size(400, 56);
            Is("the bar stands under the part", Snipper.Place(new Rectangle(300, 200, 600, 300), bar, screen, 10), new Point(400, 510));
            Is("above it at the foot of the screen", Snipper.Place(new Rectangle(300, 700, 600, 330), bar, screen, 10), new Point(400, 634));
            Is("inside when the part fills the screen", Snipper.Place(screen, bar, screen, 10), new Point(760, 974));
            Is("never past the left edge", Snipper.Place(new Rectangle(0, 200, 50, 50), bar, screen, 10).X, 10);
            Is("nor past the right one", Snipper.Place(new Rectangle(1880, 200, 40, 50), bar, screen, 10).X, 1510);
            Is("on a screen left of the first", Snipper.Place(new Rectangle(-1500, 100, 600, 300), bar, new Rectangle(-1920, 0, 1920, 1040), 10), new Point(-1400, 410));

            Is("a notch of 100 in 900 can be two, then four", Scroller.Next(1, 100, 900) + ", " + Scroller.Next(2, 200, 900), "2, 4");
            Is("one that moves the whole part stays one", Scroller.Next(1, 900, 900), 1);
            Is("never more than eight", Scroller.Next(8, 24, 900), 8);
            Is("four that moved 480 of 900 stay four", Scroller.Next(4, 480, 900), 4);

            Is("Japanese has no spaces", Reader.Join(new[] { "今 日 は 晴 れ" }), "今日は晴れ");
            Is("Latin keeps them", Reader.Join(new[] { "Room 12 B", " ", "Total 45" }), "Room 12 B" + Environment.NewLine + "Total 45");
            string Pieces(params (string, RectangleF)[] all) => string.Join("|", Reader.Whole(all.ToList()));
            Is("rows read as columns are rows again", Pieces(("Line", new RectangleF(10, 10, 40, 16)), ("Line", new RectangleF(10, 34, 40, 16)), ("3000: agreed", new RectangleF(57, 11, 90, 15)), ("3001: open", new RectangleF(57, 35, 80, 15))), "Line 3000: agreed|Line 3001: open");
            Is("columns stay columns", Pieces(("Home", new RectangleF(10, 10, 40, 16)), ("Desktop", new RectangleF(10, 34, 60, 16)), ("Invoice 1", new RectangleF(200, 11, 70, 15)), ("Invoice 2", new RectangleF(200, 35, 70, 15))), "Home|Desktop|Invoice 1|Invoice 2");
            Is("so does Latin beside Chinese", Reader.Join(new[] { "价 格 45 USD" }), "价格 45 USD");

            var have = new[] { "en", "de", "pt_BR", "pt_PT", "zh_CN", "zh_TW", "no" }.ToList();
            foreach (var (culture, want) in new[] { ("de-AT", "de"), ("pt-BR", "pt_BR"), ("zh-Hant-TW", "zh_TW"), ("nb-NO", "no"), ("ar-SA", "en") }) Is("language of " + culture, Words.Pick(CultureInfo.GetCultureInfo(culture), have), want);
            Words.Load(Path.Combine(Program.Folder, "web"));
            var all = Json.Read(File.ReadAllText(Path.Combine(Program.Folder, "web", "words.json")));
            foreach (var language in all) foreach (var key in ((System.Collections.Generic.Dictionary<string, object>)all["en"]).Keys) Is(language.Key + " has " + key, ((System.Collections.Generic.Dictionary<string, object>)language.Value).ContainsKey(key), true);

            Joins(Is); Lists(Is);
            Is("newer", Updater.Newer("1.0.10", "1.0.9"), true); Is("not newer", Updater.Newer("1.0.9", "1.0.9"), false);
            // Signed with the release key for this app alone; the Steps Recorder's own test signature must not pass here.
            var sha = string.Concat(Enumerable.Repeat("ab", 32));
            const string signature = "yQPAlhuuBiLnnrqm0BbLklcyAtbiItnSJTbmCSigDdyEErOijUUD+zXa/wnRM0HWw0eX1tWhVS8d9MkYgdWEvoGVU54ZlL8Wu0spl4VAOjRKM/OIcv4P2dE9newjFR9IicXRD9x0g5tg+BuxjSPv5ZWFakVu2UrAplmQQfbd4+ZEiHBE2C8/tnCb683NpOODstAejQsyyp+spujkdPPrDl+wH7tZ537Q1XCojZY2TdJV8jcH57kF5mGlEUpoNFIMNU3Afw18zhju3dRXGkrgsFSV8ebge8Ik2dq9iFcvnaTmKYoYr7Ry23bHrneDeAFilMWs7XeWpbZkQV9GNDZLPwHbfc7VnoWyCuZRssz8g1IDokzaQhry7wFM7Ciaz8+owug0k+4bbEmeGWmHgK8XxSucEeO4DJXtZcKGZdx8QOIpsjwQKXfuHNtrN46fNcPw1hCbNYkSq/LQba7Yf7eVdeW7MftfSZN32i/witmdrUuriHPJnD4nopgPyuDwmsKc";
            Is("a signed update", Updater.Signed("9.9.9", sha, signature), true);
            Is("another version under that signature", Updater.Signed("9.9.8", sha, signature), false);
            Is("another file under that signature", Updater.Signed("9.9.9", sha.Replace("ab", "ac"), signature), false);
            Is("no signature", Updater.Signed("9.9.9", "00", ""), false);

            report.Insert(0, passed + " of " + (passed + failed) + " rules passed" + Environment.NewLine);
            File.WriteAllText(file, report.ToString());
            return failed == 0 ? 0 : 1;
        }

        /// <summary>A page of 40 lines goes by behind a window of 480 rows, with a bar that stands still: the joined picture is the page itself.</summary>
        private static void Joins(Action<string, object, object> Is)
        {
            const int width = 640, high = 480, foot = 40, rows = 2600; var folder = Path.Combine(Path.GetTempPath(), "SnapApp-test-" + Guid.NewGuid().ToString("N")); Directory.CreateDirectory(folder);
            try
            {
                using (var page = new Bitmap(width, rows, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
                {
                    var dice = new Random(7);
                    using (var pen = Graphics.FromImage(page)) using (var font = new Font("Segoe UI", 18, GraphicsUnit.Pixel))
                    {
                        pen.Clear(Color.White);
                        for (int y = 14, n = 1; y < rows - 30; y += 34 + dice.Next(18), n++) pen.DrawString(n + ". " + string.Concat(Enumerable.Range(0, 5).Select(_ => (char)('a' + dice.Next(26)) + new string((char)('a' + dice.Next(26)), 1 + dice.Next(7)) + " ")), font, Brushes.Black, 20 + dice.Next(30), y);
                    }
                    string whole = Path.Combine(folder, "ganz é 全.png"), first = Path.Combine(folder, "first.png"), pdf = Path.Combine(folder, "page 全.pdf");
                    int got;
                    using (var stitch = new Stitch(20, 60_000_000, 30000)) using (var seen = new Canvas(width, high))
                    {
                        Is("an empty picture", stitch.Finish(whole, null, 0), 0);
                        for (int top = 0; ; top = Math.Min(top + 60 + dice.Next(170), rows - (high - foot)))
                        {
                            using (var pen = Graphics.FromHdc(seen.Dc)) { pen.DrawImage(page, new Rectangle(0, 0, width, high - foot), new Rectangle(0, top, width, high - foot), GraphicsUnit.Pixel); pen.FillRectangle(Brushes.SteelBlue, 0, high - foot, width, foot); pen.FillRectangle(Brushes.White, 30, high - foot + 10, 90, 20); }
                            stitch.Add(seen);
                            if (top == rows - (high - foot)) break;
                        }
                        got = stitch.Finish(whole, first, 1000);
                    }
                    Is("the joined page has its rows and one bar", got, rows + foot);
                    if (got == 0) return;
                    using (var made = Host.Load(whole)) using (var some = Host.Load(first))
                    {
                        Is("its size", made.Size, new Size(width, rows + foot)); Is("its first part", some.Size, new Size(width, 1000));
                        int wrong = 0; for (int y = 0; y < rows; y += 3) for (int x = 5; x < width - 25; x += 7) if ((made.GetPixel(x, y).ToArgb() & 0xFFFFFF) != (page.GetPixel(x, y).ToArgb() & 0xFFFFFF)) wrong++;
                        Is("every pixel of it", wrong, 0); Is("the bar stands at its foot", made.GetPixel(10, rows + 20).ToArgb(), Color.SteelBlue.ToArgb());
                        Is("a tall one is read in parts", Reader.Parts(made, 900).Sum(p => p.Height), rows + foot);
                        Is("as a PDF", Stitch.Pdf(made, pdf), true); Is("which is one", File.ReadAllText(pdf, Encoding.GetEncoding(28591)).StartsWith("%PDF-", StringComparison.Ordinal), true);
                    }
                }
            }
            catch (Exception e) { Is("joining", e.ToString(), "no error"); }
            finally { try { Directory.Delete(folder, true); } catch (Exception) { } }
        }

        /// <summary>A list of files goes by three rows at a time, of which only a number is another, with one row lit under the pointer: every one of them is there, once.</summary>
        private static void Lists(Action<string, object, object> Is)
        {
            const int width = 860, high = 640, head = 150, pitch = 28, count = 120, rows = count * pitch, view = high - head, pointer = 400; var file = Path.Combine(Path.GetTempPath(), "SnapApp-list-" + Guid.NewGuid().ToString("N") + ".png");
            try
            {
                using (var page = new Bitmap(width, rows, System.Drawing.Imaging.PixelFormat.Format32bppRgb)) using (var font = new Font("Segoe UI", 12, GraphicsUnit.Pixel)) using (var stitch = new Stitch(20, 60_000_000, 30000)) using (var seen = new Canvas(width, high))
                {
                    using (var pen = Graphics.FromImage(page)) { pen.Clear(Color.White); for (int i = 0; i < count; i++) { pen.DrawRectangle(Pens.Gray, 30, i * pitch + 7, 10, 14); pen.DrawString("Invoice " + (2000 + i), font, Brushes.Black, 50, i * pitch + 6); pen.DrawString("12/25/2026 9:42 AM", font, Brushes.DimGray, 290, i * pitch + 6); pen.DrawString("Text Document", font, Brushes.DimGray, 440, i * pitch + 6); pen.DrawString("1 KB", font, Brushes.DimGray, 600, i * pitch + 6); } }
                    bool all = true; int step = 1;
                    for (int top = 0; ; )
                    {
                        using (var pen = Graphics.FromHdc(seen.Dc)) using (var lit = new SolidBrush(Color.FromArgb(40, 0, 117, 222)))
                        {
                            pen.Clear(Color.White); pen.DrawString("Name", font, Brushes.Black, 50, head - 24); pen.DrawImage(page, new Rectangle(0, head, width, view), new Rectangle(0, top, width, view), GraphicsUnit.Pixel);
                            pen.FillRectangle(lit, new Rectangle(20, head + (top + pointer - head) / pitch * pitch - top, width - 60, pitch));
                        }
                        stitch.Add(seen, pointer); all = all && stitch.Placed;
                        if (top == rows - view) break;
                        top = Math.Min(top + 3 * pitch * step, rows - view); step = Math.Min(3, step + 1);
                    }
                    Is("every picture of a list finds its place", all, true); Is("and the list is whole", stitch.Finish(file, null, 0), rows + head);
                    using (var made = Host.Load(file)) { int wrong = 0; for (int y = 0; y < rows; y += 2) for (int x = 52; x < 130; x++) if (Math.Abs(made.GetPixel(x, head + y).R - page.GetPixel(x, y).R) > 60) wrong++; Is("with every number in it", wrong, 0); }
                }
            }
            catch (Exception e) { Is("joining a list", e.ToString(), "no error"); }
            finally { try { File.Delete(file); } catch (Exception) { } }
        }
    }
}
