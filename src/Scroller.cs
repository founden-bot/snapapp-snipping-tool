using System;
using System.Drawing;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>
    /// A long screenshot: the picked part is scrolled down to its end by itself, or by the person's own wheel the moment they
    /// take the mouse, and what passes becomes one tall picture. Done, Escape or the end of the page finishes it.
    /// </summary>
    internal sealed class Scroller : IDisposable
    {
        /// <summary>As tall as the editor can still draw on, and as much as an ordinary PC keeps in memory with ease.</summary>
        private const int MostRows = 30000; private const long MostPixels = 60_000_000;
        private const int Beat = 24, Rest = 130, Patience = 650, Longest = 1000, Tries = 2, Asks = 3, Losses = 5;

        [StructLayout(LayoutKind.Sequential)] private struct MOUSEINPUT { public int dx, dy; public int data; public uint flags, time; public IntPtr extra; }
        [StructLayout(LayoutKind.Sequential)] private struct INPUT { public int type; public MOUSEINPUT mi; }
        [DllImport("user32.dll", SetLastError = true)] private static extern uint SendInput(uint n, INPUT[] inputs, int size);
        [DllImport("user32.dll")] private static extern bool SetCursorPos(int x, int y);
        [DllImport("user32.dll")] private static extern bool GetCursorPos(out Native.POINT at);
        [DllImport("user32.dll")] private static extern bool RegisterHotKey(IntPtr hwnd, int id, uint with, uint key);
        [DllImport("user32.dll")] private static extern bool UnregisterHotKey(IntPtr hwnd, int id);

        private readonly Rectangle part; private readonly string whole, first; private readonly Action<int> done;
        private readonly FloatBar bar; private readonly Border border; private readonly KeyWindow keys;
        private readonly double scale; private readonly Control home;
        private volatile bool stop;
        private Thread work;

        /// <param name="done">Told on the window's own thread: how many rows the picture has, 0 when there is none.</param>
        public Scroller(Control home, Rectangle part, string whole, string first, int free, Action<int> done)
        {
            this.home = home; this.part = part; this.whole = whole; this.first = first; this.done = done; Free = free;
            var middle = new Point(part.X + part.Width / 2, part.Y + part.Height / 2); Desk.ScreenAt(middle, out scale);
            border = new Border(part, (int)Math.Round(3 * scale));
            bar = new FloatBar(middle, (size, screen) => Snipper.Place(part, size, screen, (int)Math.Round(12 * scale)), Words.Get("scrolling"), new FloatBar.Button { Name = "done", Word = Words.Get("done"), Main = true });
            bar.Pressed += _ => stop = true;
            keys = new KeyWindow(() => stop = true);
        }

        private int Free { get; }
        /// <summary>It lost its place too often and stopped before the end, which the person is told.</summary>
        public bool Cut { get; private set; }

        public void Start()
        {
            border.Show(); bar.Show();
            // What stands under the part comes to the front, so its own keys and wheel work as they do for the person.
            var under = Native.GetAncestor(Native.WindowFromPoint(new Native.POINT { X = Hold.X, Y = Hold.Y }), Native.GA_ROOT);
            if (under != IntPtr.Zero) Native.SetForegroundWindow(under);
            work = new Thread(() => { int rows = 0; try { rows = Run(); } catch (Exception e) { Log.Write("scroll: " + e); } home.BeginInvoke(new Action(() => { Dispose(); done(rows); })); }) { IsBackground = true, Name = "scroll" };
            work.Start();
        }

        /// <summary>Where the pointer waits while the page moves: over the part, off its middle, where fewer things light up under it.</summary>
        private Point Hold => new Point(part.Right - Math.Max(6, part.Width / 9), part.Y + part.Height / 2);

        private static void Wheel(int notches)
        {
            var turn = new[] { new INPUT { type = 0, mi = new MOUSEINPUT { flags = 0x0800, data = 120 * notches } } };
            SendInput(1, turn, Marshal.SizeOf(typeof(INPUT)));
        }

        private int Run()
        {
            using (var stitch = new Stitch((int)Math.Round(20 * scale), MostPixels, MostRows))
            {
                Canvas now = new Canvas(part.Width, part.Height), last = new Canvas(part.Width, part.Height);
                try
                {
                    Thread.Sleep(180); // until the held screen has gone
                    now.Take(part.Location); stitch.Add(now); (now, last) = (last, now);
                    SetCursorPos(Hold.X, Hold.Y); Thread.Sleep(60); GetCursorPos(out var held); var at = held;
                    bool byHand = false, turned = false, lost = false, fresh = false, answered = true, between = false; int notches = 1, most = 8, quiet = 0, losses = 0, before = stitch.Rows, said = 0;
                    Stopwatch calm = Stopwatch.StartNew(), since = Stopwatch.StartNew();
                    void Tell()
                    {
                        int rows = stitch.Rows; if (lost == (said < 0) && rows / 100 == said) return;
                        said = lost ? -1 : rows / 100; Say(lost ? Words.Get("scrollBack") : Words.Get("scrolled", Screens(rows)), lost);
                    }
                    void Look()
                    {
                        Thread.Sleep(Beat); now.Take(part.Location); GetCursorPos(out at);
                        if (!now.Same(last)) { (now, last) = (last, now); calm.Restart(); fresh = answered = true; }
                    }
                    bool Join() // false when the picture can take no more
                    {
                        var came = stitch.Add(last, Row(at)); fresh = false;
                        if (came == Stitch.Came.Full || came == Stitch.Came.Failed) return false;
                        if (came == Stitch.Came.Moved) { quiet = 0; lost = false; } else if (came == Stitch.Came.Lost) lost = true;
                        Tell(); return true;
                    }
                    void Turn(int by) { Wheel(by); turned = by < 0; answered = lost = false; calm.Restart(); since.Restart(); }
                    // Still, or something in it plays and never will be.
                    bool Rested() => calm.ElapsedMilliseconds >= Rest || since.ElapsedMilliseconds >= Longest;
                    while (!stop)
                    {
                        Look();
                        if (!byHand && (Math.Abs(at.X - held.X) > 12 || Math.Abs(at.Y - held.Y) > 12)) { byHand = true; Say(Words.Get("scrollOn"), false); said = 0; }
                        // On the move a window can be caught half painted, one line in it twice and another not at all, so a page this turns
                        // itself is joined where it stands still. The pictures in between count when a person turns the wheel, whose page may
                        // never stand still, and where a single notch goes further than two pictures share.
                        if (fresh && (byHand || between) && !Join()) break;
                        if (byHand || !Rested()) continue;
                        if (fresh && !Join()) break;
                        // One picture of where it is now is all there is: that one is asked about until it has a place, or there is none.
                        for (int i = 0; i < Asks && !lost && !stitch.Placed; i++) lost = stitch.Add(last, Row(at)) == Stitch.Came.Lost;
                        // A slow program gets its time to answer the wheel, before another turn of it adds up with this one.
                        if (!lost && since.ElapsedMilliseconds < Patience && (turned ? stitch.Rows == before : !answered)) continue;
                        // How far one notch of the wheel took it says how many the next turn can have.
                        int gained = stitch.Rows - before; before = stitch.Rows;
                        if (turned && gained > 0) { notches = Math.Min(most, Next(notches, gained, part.Height)); quiet = losses = 0; }
                        else if (turned && !lost && ++quiet > Tries) break; // nothing moves any more: the end
                        if (lost)
                        {
                            Tell(); if (++losses > Losses) { Cut = true; break; }
                            if (turned) { between |= notches == 1; most = Math.Max(1, notches - 1); } // that many was too far, here
                            Turn(Math.Max(1, (notches + 1) / 2)); notches = 1; continue;
                        }
                        Turn(-notches);
                    }
                    // Whatever moved in the last moment belongs to it too.
                    if (stop) { since.Restart(); do Look(); while (!Rested()); if (fresh) stitch.Add(last, Row(at)); }
                }
                finally { now.Dispose(); last.Dispose(); }
                Say(Words.Get("joining"), false);
                return stitch.Finish(whole, first, Free * part.Height);
            }
        }

        /// <summary>How many notches move the page by about half of the part, so that two pictures always share enough. Never more than twice as many as the last time: one turn that was measured wrong must not send the page past what two pictures share.</summary>
        internal static int Next(int notches, int gained, int height) => Math.Max(1, Math.Min(Math.Min(8, notches * 2), (int)(height * 0.55 * notches / Math.Max(1, gained))));
        private int Row(Native.POINT at) => part.Contains(at.X, at.Y) ? at.Y - part.Y : -1;
        /// <summary>How many parts tall it is: 3.4.</summary>
        private string Screens(int rows) => ((double)rows / part.Height).ToString("0.0", System.Globalization.CultureInfo.CurrentCulture);
        private void Say(string line, bool warn) { try { home.BeginInvoke(new Action(() => { if (!bar.IsDisposed) bar.Say(line, warn); })); } catch (InvalidOperationException) { } }

        public void Dispose() { keys.Dispose(); bar.Close(); border.Dispose(); }

        /// <summary>Escape, wherever the keyboard is.</summary>
        private sealed class KeyWindow : NativeWindow, IDisposable
        {
            private readonly Action pressed;
            public KeyWindow(Action pressed) { this.pressed = pressed; CreateHandle(new CreateParams()); RegisterHotKey(Handle, 1, 0, 0x1B); }
            protected override void WndProc(ref Message m) { if (m.Msg == 0x0312) pressed(); base.WndProc(ref m); }
            public void Dispose() { if (Handle != IntPtr.Zero) { UnregisterHotKey(Handle, 1); DestroyHandle(); } }
        }

        /// <summary>A blue line around the part, outside of it, that clicks go through.</summary>
        private sealed class Border : IDisposable
        {
            private readonly Side[] sides;
            public Border(Rectangle r, int w) => sides = new[] { new Side(new Rectangle(r.X - w, r.Y - w, r.Width + 2 * w, w)), new Side(new Rectangle(r.X - w, r.Bottom, r.Width + 2 * w, w)), new Side(new Rectangle(r.X - w, r.Y, w, r.Height)), new Side(new Rectangle(r.Right, r.Y, w, r.Height)) };
            public void Show() { foreach (var s in sides) s.Show(); }
            public void Dispose() { foreach (var s in sides) s.Close(); }
            private sealed class Side : Form
            {
                private readonly Rectangle at;
                public Side(Rectangle at) { this.at = at; FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; TopMost = true; AutoScaleMode = AutoScaleMode.None; StartPosition = FormStartPosition.Manual; MinimumSize = new Size(1, 1); Bounds = at; BackColor = Look.Blue; }
                protected override bool ShowWithoutActivation => true;
                protected override CreateParams CreateParams { get { var p = base.CreateParams; p.ExStyle |= Native.WS_EX_NOACTIVATE | Native.WS_EX_TOOLWINDOW | Native.WS_EX_TOPMOST | 0x20; return p; } }
                protected override void WndProc(ref Message m) { if (m.Msg == 0x02E0) return; base.WndProc(ref m); }
                protected override void OnHandleCreated(EventArgs e) { base.OnHandleCreated(e); Native.SetWindowDisplayAffinity(Handle, Native.WDA_EXCLUDEFROMCAPTURE); }
                protected override void OnShown(EventArgs e) { base.OnShown(e); Bounds = at; }
            }
        }
    }
}
