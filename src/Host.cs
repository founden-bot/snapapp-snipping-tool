using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>
    /// The app as it stands next to the clock: it waits for the shortcut, holds the screen still for a snip, and does with it
    /// what the person chose. The window with the editor is there only while they use it.
    /// </summary>
    internal sealed class Host : ApplicationContext
    {
        [DllImport("user32.dll")] private static extern bool RegisterHotKey(IntPtr hwnd, int id, uint with, uint key);
        [DllImport("user32.dll")] private static extern bool UnregisterHotKey(IntPtr hwnd, int id);

        public static readonly string Snips = Path.Combine(Log.Folder, "Snips");
        /// <summary>Where Windows keeps its own screenshots, which is where a save dialog opens.</summary>
        public static string Pictures { get { var all = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures); var own = Path.Combine(all, "Screenshots"); return Directory.Exists(own) ? own : all; } }
        /// <summary>A longer scrolling picture than this many times what was picked is part of Pro (billing-plans.json, windowsSnip).</summary>
        private static int FreeScreens => Convert.ToInt32(Json.Read(File.ReadAllText(Path.Combine(Program.Folder, "web", "free.json")))["screens"]);

        private readonly NotifyIcon icon; private readonly HotKey key; private readonly Control home = new Control();
        private Snipper snipper; private Scroller scroller; private FloatBar note; private SnipWindow window; private Timer leaving;
        private Task<string> update; private readonly Timer daily = new Timer { Interval = 60_000 };
        public bool Taken { get; private set; }

        public Host(bool quiet)
        {
            home.CreateControl(); var _ = home.Handle; // what other threads hand their work to
            Tidy();
            key = new HotKey(Snip); Choose(Settings.Chosen);
            var menu = new ContextMenuStrip();
            menu.Items.Add(Words.Get("newSnip"), null, (s, e) => Snip()).Font = new Font(menu.Font, FontStyle.Bold);
            menu.Items.Add(Words.Get("open"), null, (s, e) => Open(null)); menu.Items.Add(new ToolStripSeparator()); menu.Items.Add(Words.Get("quit"), null, (s, e) => Quit());
            icon = new NotifyIcon { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath), Text = Words.Get("appShort"), ContextMenuStrip = menu, Visible = true };
            icon.MouseClick += (s, e) => { if (e.Button == MouseButtons.Left) Snip(); };
            update = Updater.Look();
            daily.Tick += (s, e) => Renew(); daily.Start();
            if (!quiet) Open(null);
        }

        public void Post(Action what) { try { home.BeginInvoke(what); } catch (InvalidOperationException) { } }

        public void Choose(Settings.Shortcut chosen)
        {
            Settings.Chosen = chosen;
            Settings.FreePrintScreen(chosen.Id == "Print Screen");
            Taken = !key.Set(chosen.With, chosen.Key);
            if (icon != null) icon.Text = Words.Get("appShort");
        }

        // ---------- a snip ----------
        private bool Idle => snipper == null && scroller == null;

        public async void Snip()
        {
            if (!Idle) return;
            Note(null);
            bool hid = window != null && window.Visible && window.WindowState != FormWindowState.Minimized;
            if (hid) { window.Hide(); await Task.Delay(220); } // so that it is not in the picture
            if (!Idle) return;
            try { snipper = new Snipper(); }
            catch (Exception e) { Log.Write("snip: " + e); if (hid) window.Front(); return; }
            snipper.Chosen += (what, part) => Post(() => Chosen(what, part, hid));
            snipper.Show();
        }

        private void Chosen(Snipper.What what, Rectangle part, bool hid)
        {
            var held = snipper; if (held == null) return;
            Bitmap picture = what == Snipper.What.Close || what == Snipper.What.Scroll ? null : held.Picture(part);
            snipper = null; held.Close(); held.Dispose();
            var near = new Point(part.X + part.Width / 2, part.Y + part.Height / 2);
            switch (what)
            {
                case Snipper.What.Close: if (hid) window?.Front(); break;
                case Snipper.What.Copy:
                    try { Put(picture); } catch (Exception e) { Log.Write("copy: " + e.GetType().Name); picture.Dispose(); Note(near, Words.Get("fileFailed")); return; }
                    Note(near, Words.Get("copied"), Words.Get("markUp"), () => Edit(picture), picture); break;
                case Snipper.What.Save: Save(picture, near); break;
                case Snipper.What.Edit: Edit(picture); picture.Dispose(); break;
                case Snipper.What.Text: Text(picture, near); break;
                case Snipper.What.Scroll: Scroll(part, near); break;
            }
        }

        private static string Name() => "Snip " + DateTime.Now.ToString("yyyy-MM-dd HHmmss", System.Globalization.CultureInfo.InvariantCulture);
        private static string Fresh(string end) { Directory.CreateDirectory(Snips); return Path.Combine(Snips, DateTime.Now.ToString("yyyyMMdd-HHmmss-fff", System.Globalization.CultureInfo.InvariantCulture) + end); }

        private void Edit(Bitmap picture)
        {
            var file = Fresh(".png"); picture.Save(file, ImageFormat.Png);
            Open(new Snip { Whole = file, Width = picture.Width, Rows = picture.Height, Screen = picture.Height, Name = Name() });
        }

        private void Save(Bitmap picture, Point near)
        {
            using (picture)
            {
                var file = PageWindow.Files.Ask(null, Name() + ".png", Pictures); if (file == null) return;
                try { picture.Save(file, ImageFormat.Png); Note(near, Words.Get("saved"), Words.Get("showFile"), () => ShowFile(file)); }
                catch (Exception e) { Log.Write("save: " + e.GetType().Name); Note(near, Words.Get("fileFailed")); }
            }
        }

        private static void ShowFile(string file) { try { System.Diagnostics.Process.Start("explorer.exe", "/select,\"" + file + "\""); } catch (Exception e) { Log.Write("explorer: " + e.GetType().Name); } }

        private async void Text(Bitmap picture, Point near)
        {
            using (picture)
                try
                {
                    var text = await Reader.Read(picture);
                    if (!string.IsNullOrEmpty(text)) Clipboard.SetText(text);
                    Note(near, Words.Get(text == null ? "noReader" : text == "" ? "noText" : "textCopied"));
                }
                catch (Exception e) { Log.Write("text: " + e); Note(near, Words.Get("fileFailed")); }
        }

        private async void Scroll(Rectangle part, Point near)
        {
            await Task.Delay(160); // until the held screen has gone
            string whole = Fresh(".png"), first = Fresh("-first.png"); int free = FreeScreens;
            scroller = new Scroller(home, part, whole, first, free, rows =>
            {
                bool cut = scroller.Cut; scroller = null;
                if (rows <= part.Height + 8) { Note(near, Words.Get(rows == 0 ? "fileFailed" : "nothingMoved"), 6000); return; }
                Open(new Snip { Whole = whole, First = File.Exists(first) ? first : null, Width = part.Width, Rows = rows, Screen = part.Height, Name = Name(), Cut = cut });
            });
            scroller.Start();
        }

        // ---------- the note under a finished snip ----------
        private void Note(Point near, string line, int stay) => Note(near, line, null, null, null, stay);
        private void Note(Point? near, string line = null, string word = null, Action then = null, IDisposable holds = null, int stay = 4500)
        {
            leaving?.Stop(); leaving?.Dispose(); leaving = null; note?.Close(); note = null;
            if (near == null) return;
            var bar = word == null ? new FloatBar(near.Value, FloatBar.Foot, line) : new FloatBar(near.Value, FloatBar.Foot, line, new FloatBar.Button { Name = "then", Word = word });
            bar.Pressed += _ => { try { then(); } catch (Exception e) { Log.Write("then: " + e); } if (note == bar) Note(null); };
            bar.FormClosed += (s, e) => holds?.Dispose();
            note = bar; bar.Show();
            leaving = new Timer { Interval = stay }; leaving.Tick += (s, e) => { if (note == bar) Note(null); }; leaving.Start();
        }

        // ---------- the window ----------
        public void Open(Snip snip)
        {
            if (scroller != null || snipper != null) return;
            if (window == null || window.IsDisposed) { window = new SnipWindow(this, snip); window.FormClosed += (s, e) => window = null; window.Show(); window.Front(); }
            else if (snip != null) window.Edit(snip);
            else window.Front();
        }

        // ---------- the clipboard and files ----------
        /// <summary>As a picture for every program, and as a PNG for those that would rather have that.</summary>
        public static void Put(Bitmap picture)
        {
            var data = new DataObject(); var png = new MemoryStream(); picture.Save(png, ImageFormat.Png);
            data.SetData("PNG", false, png); data.SetData(DataFormats.Bitmap, true, picture);
            Clipboard.SetDataObject(data, true, 8, 120);
        }

        /// <summary>A picture from a file, without holding on to the file.</summary>
        public static Bitmap Load(string file)
        {
            using (var from = new Bitmap(file)) { var picture = new Bitmap(from.Width, from.Height, PixelFormat.Format32bppRgb); using (var pen = Graphics.FromImage(picture)) { pen.Clear(Color.White); pen.DrawImage(from, new Rectangle(0, 0, from.Width, from.Height), new Rectangle(0, 0, from.Width, from.Height), GraphicsUnit.Pixel); } return picture; }
        }

        /// <summary>Snips are kept a week, for someone who comes back to one, then go.</summary>
        private static void Tidy()
        {
            try { if (Directory.Exists(Snips)) foreach (var old in new DirectoryInfo(Snips).GetFiles().Where(f => DateTime.UtcNow - f.LastWriteTimeUtc > TimeSpan.FromDays(7) || f.Name.StartsWith("hand-", StringComparison.Ordinal))) old.Delete(); }
            catch (Exception e) { Log.Write("tidy: " + e.GetType().Name); }
        }

        // ---------- staying current, and leaving ----------
        private int minutes;
        /// <summary>A newer version goes in while nobody uses the app: its installer closes this one and starts the new one next to the clock.</summary>
        private void Renew()
        {
            if (update.IsCompleted && update.Status == TaskStatus.RanToCompletion && update.Result != null && Idle && window == null && note == null) { Quit(); return; }
            if (++minutes % 180 == 0 && update.IsCompleted) { update = Updater.Look(); Tidy(); }
        }

        public void Quit() { icon.Visible = false; Note(null); snipper?.Close(); scroller?.Dispose(); window?.Close(); ExitThread(); }
        public Task<string> Update => update;

        protected override void Dispose(bool all) { if (all) { key.Dispose(); icon.Dispose(); daily.Dispose(); home.Dispose(); } base.Dispose(all); }

        private sealed class HotKey : NativeWindow, IDisposable
        {
            private readonly Action pressed; private bool on;
            public HotKey(Action pressed) { this.pressed = pressed; CreateHandle(new CreateParams()); }
            /// <summary>Whether the keys are this app's now; no when another program has them.</summary>
            public bool Set(uint with, Keys key) { if (on) UnregisterHotKey(Handle, 1); return on = RegisterHotKey(Handle, 1, with | 0x4000, (uint)key); }
            protected override void WndProc(ref Message m) { if (m.Msg == 0x0312) pressed(); base.WndProc(ref m); }
            public void Dispose() { if (on) UnregisterHotKey(Handle, 1); DestroyHandle(); }
        }
    }
}
