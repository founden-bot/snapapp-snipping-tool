using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>
    /// The screen held still, on every screen at once, to pick a part of it: drag over it, or click a window. Then the picked
    /// part can be moved and pulled at its edges, and a bar under it says what can be done with it.
    /// </summary>
    internal sealed class Snipper : Form
    {
        public enum What { Copy, Save, Edit, Text, Scroll, Close }
        /// <summary>What someone chose, for which part of the screen.</summary>
        public event Action<What, Rectangle> Chosen;

        private sealed class Tool { public What What; public string Symbol, Word; public Rectangle At; }
        private readonly Canvas still, dim, shown;
        private readonly Rectangle desk = Desk.All;
        private readonly List<Rectangle> windows = Desk.Windows();
        private readonly List<Tool> tools = new List<Tool>();
        private Rectangle picked, over, bar; // all from the corner of this window
        private bool chosen;                 // a part is picked and its bar is there
        private Point down; private Rectangle before; private string grip; private bool dragging, moved;
        private Tool hover, pressed;
        private double scale = 1; private Font letters, symbols, small;

        public Snipper()
        {
            still = new Canvas(desk.Width, desk.Height); still.Take(desk.Location);
            dim = still.Dimmed(); shown = new Canvas(desk.Width, desk.Height);
            Text = Words.Get("appShort"); AccessibleRole = AccessibleRole.Window;
            FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; TopMost = true; AutoScaleMode = AutoScaleMode.None; StartPosition = FormStartPosition.Manual; Bounds = desk;
            SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.Opaque, true); SetStyle(ControlStyles.OptimizedDoubleBuffer, false);
            Cursor = Cursors.Cross; KeyPreview = true;
            Fit(Cursor.Position);
            over = Under(Inside(Cursor.Position));
            Draw(new Rectangle(Point.Empty, desk.Size));
        }

        /// <summary>A part of the screen as it was when the snip began.</summary>
        public Bitmap Picture(Rectangle part) { part.Offset(-desk.X, -desk.Y); return still.Picture(part); }

        private Point Inside(Point screen) => new Point(screen.X - desk.X, screen.Y - desk.Y);
        private int S(double points) => (int)Math.Round(points * scale);
        private void Fit(Point screen)
        {
            Desk.ScreenAt(screen, out var now);
            if (letters != null && now == scale) return;
            scale = now; letters?.Dispose(); symbols?.Dispose(); small?.Dispose();
            letters = Look.Letters(scale, 12); symbols = Look.Symbols(scale); small = Look.Letters(scale, 12);
        }

        protected override CreateParams CreateParams { get { var p = base.CreateParams; p.ExStyle |= Native.WS_EX_TOOLWINDOW | Native.WS_EX_TOPMOST; return p; } }
        // Screens of different sizes: this window is in points of the screen itself, so Windows need not make it larger or smaller.
        protected override void WndProc(ref Message m) { if (m.Msg == 0x02E0) return; base.WndProc(ref m); }
        protected override void OnShown(EventArgs e) { base.OnShown(e); Bounds = desk; Activate(); Native.SetForegroundWindow(Handle); }
        // Another program that comes in front (a call, a lock) ends the snip; a held screen nobody can leave is worse than none.
        protected override void OnDeactivate(EventArgs e) { base.OnDeactivate(e); if (Visible && App.Setting("STAY") == null) End(What.Close); }

        private bool ended;
        private void End(What what)
        {
            if (ended) return; ended = true;
            var part = picked; part.Offset(desk.Location);
            Chosen?.Invoke(what, part);
        }

        // ---------- picking ----------
        /// <summary>What a click would pick: the window there, or the whole screen.</summary>
        private Rectangle Under(Point p)
        {
            var at = new Point(p.X + desk.X, p.Y + desk.Y);
            var screen = Desk.ScreenAt(at, out _);
            var r = windows.FirstOrDefault(w => w.Contains(at));
            r = r.IsEmpty ? screen : Rectangle.Intersect(r, desk);
            r.Offset(-desk.X, -desk.Y);
            return r;
        }

        private static readonly (string Name, int X, int Y)[] Grips = { ("nw", 0, 0), ("n", 1, 0), ("ne", 2, 0), ("e", 2, 1), ("se", 2, 2), ("s", 1, 2), ("sw", 0, 2), ("w", 0, 1) };
        private string GripAt(Point p)
        {
            if (!chosen) return null;
            int near = S(9);
            foreach (var g in Grips)
            {
                int x = picked.X + picked.Width * g.X / 2, y = picked.Y + picked.Height * g.Y / 2;
                if (Math.Abs(p.X - x) <= near && Math.Abs(p.Y - y) <= near) return g.Name;
            }
            var wide = Rectangle.Inflate(picked, S(5), S(5)); var slim = Rectangle.Inflate(picked, -S(5), -S(5));
            if (wide.Contains(p) && !slim.Contains(p)) return p.X <= picked.X + S(5) ? "w" : p.X >= picked.Right - S(5) ? "e" : p.Y <= picked.Y + S(5) ? "n" : "s";
            return picked.Contains(p) ? "move" : null;
        }

        protected override void OnMouseDown(MouseEventArgs e)
        {
            if (e.Button == MouseButtons.Right) { if (chosen) Again(); else End(What.Close); return; }
            if (e.Button != MouseButtons.Left) return;
            pressed = ToolAt(e.Location); if (pressed != null || bar.Contains(e.Location)) return;
            grip = GripAt(e.Location); down = e.Location; before = picked; dragging = true; moved = false;
        }

        protected override void OnMouseMove(MouseEventArgs e)
        {
            if (dragging)
            {
                if (!moved && Math.Abs(e.X - down.X) < 4 && Math.Abs(e.Y - down.Y) < 4) return;
                moved = true; var old = Covered();
                if (grip == null) { chosen = false; over = Rectangle.Empty; picked = Rectangle.FromLTRB(Math.Min(down.X, e.X), Math.Min(down.Y, e.Y), Math.Max(down.X, e.X), Math.Max(down.Y, e.Y)); }
                else picked = Pull(before, grip, e.X - down.X, e.Y - down.Y);
                picked = Rectangle.Intersect(picked, new Rectangle(Point.Empty, desk.Size));
                bar = Rectangle.Empty; tools.Clear(); Redraw(old);
                return;
            }
            var tool = ToolAt(e.Location);
            if (tool != hover) { hover = tool; Redraw(bar); }
            if (!chosen) { var now = Under(e.Location); if (now != over) { var old = Covered(); over = now; Fit(Cursor.Position); Redraw(old); } }
            Cursor = tool != null ? Cursors.Hand : bar.Contains(e.Location) ? Cursors.Default : Pointer(GripAt(e.Location));
        }

        private static Cursor Pointer(string grip)
        {
            switch (grip) { case "nw": case "se": return Cursors.SizeNWSE; case "ne": case "sw": return Cursors.SizeNESW; case "n": case "s": return Cursors.SizeNS; case "e": case "w": return Cursors.SizeWE; case "move": return Cursors.SizeAll; default: return Cursors.Cross; }
        }

        private Rectangle Pull(Rectangle r, string grip, int dx, int dy)
        {
            if (grip == "move") { r.X = Math.Max(0, Math.Min(desk.Width - r.Width, r.X + dx)); r.Y = Math.Max(0, Math.Min(desk.Height - r.Height, r.Y + dy)); return r; }
            int l = r.Left, t = r.Top, b = r.Bottom, a = r.Right;
            if (grip.Contains("w")) l += dx; if (grip.Contains("e")) a += dx; if (grip.Contains("n")) t += dy; if (grip.Contains("s")) b += dy;
            return Rectangle.FromLTRB(Math.Min(l, a), Math.Min(t, b), Math.Max(l, a), Math.Max(t, b));
        }

        protected override void OnMouseUp(MouseEventArgs e)
        {
            if (e.Button != MouseButtons.Left) return;
            if (pressed != null) { var tool = pressed; pressed = null; if (ToolAt(e.Location) == tool) End(tool.What); return; }
            if (!dragging) return;
            dragging = false; var old = Covered();
            if (!moved)
            {
                if (chosen && grip != null) return; // a click inside what is picked changes nothing
                picked = Under(e.Location); // a click: the window there
            }
            Pick(old);
        }

        protected override void OnMouseDoubleClick(MouseEventArgs e) { if (e.Button == MouseButtons.Left && chosen && picked.Contains(e.Location) && ToolAt(e.Location) == null) End(What.Copy); }

        private void Pick(Rectangle old)
        {
            if (picked.Width < 3 || picked.Height < 3) { Again(old); return; }
            chosen = true; over = Rectangle.Empty; Fit(new Point(picked.X + picked.Width / 2 + desk.X, picked.Y + picked.Height / 2 + desk.Y));
            Lay(); Redraw(old);
        }

        private void Again(Rectangle? was = null)
        {
            var old = was ?? Covered(); chosen = false; picked = bar = Rectangle.Empty; tools.Clear(); hover = null; over = Under(Inside(Cursor.Position)); Redraw(old);
        }

        protected override bool ProcessCmdKey(ref Message msg, Keys key)
        {
            var step = (key & Keys.Shift) != 0; var plain = key & ~Keys.Shift;
            switch (plain)
            {
                case Keys.Escape: if (chosen) Again(); else End(What.Close); return true;
                case Keys.Enter: case Keys.Control | Keys.C: if (chosen) End(What.Copy); else { var old = Covered(); picked = over; Pick(old); } return true;
                case Keys.Control | Keys.S: if (chosen) End(What.Save); return true;
                case Keys.Control | Keys.A: { var old = Covered(); var at = Desk.ScreenAt(Cursor.Position, out _); at.Offset(-desk.X, -desk.Y); picked = at; Pick(old); return true; }
                case Keys.Left: case Keys.Right: case Keys.Up: case Keys.Down:
                    if (chosen)
                    {
                        var old = Covered(); int dx = plain == Keys.Left ? -1 : plain == Keys.Right ? 1 : 0, dy = plain == Keys.Up ? -1 : plain == Keys.Down ? 1 : 0;
                        picked = Rectangle.Intersect(Pull(picked, step ? "se" : "move", dx, dy), new Rectangle(Point.Empty, desk.Size)); Lay(); Redraw(old);
                    }
                    return true;
            }
            return base.ProcessCmdKey(ref msg, key);
        }

        // ---------- the bar ----------
        private Tool ToolAt(Point p) => tools.FirstOrDefault(t => t.At.Contains(p));

        private void Lay()
        {
            tools.Clear();
            void Add(What what, string symbol, string word) => tools.Add(new Tool { What = what, Symbol = symbol, Word = Words.Get(word) });
            Add(What.Copy, "\uE8C8", "copy"); Add(What.Save, "\uE74E", "save"); Add(What.Edit, "\uE70F", "markUp"); Add(What.Text, "\uE8D2", "copyText"); Add(What.Scroll, "\uE74B", "scroll"); Add(What.Close, "\uE711", "close");
            int pad = S(6), high = S(56), x = pad;
            foreach (var t in tools) { int w = Math.Max(S(58), Look.Width(t.Word, small) + S(20)); t.At = new Rectangle(x, pad, w, high - 2 * pad); x += w + S(2); }
            var size = new Size(x - S(2) + pad, high);
            var screen = Desk.ScreenAt(new Point(picked.X + picked.Width / 2 + desk.X, picked.Y + picked.Height / 2 + desk.Y), out _, true); screen.Offset(-desk.X, -desk.Y);
            bar = new Rectangle(Place(picked, size, screen, S(10)), size);
            foreach (var t in tools) t.At.Offset(bar.Location);
        }

        /// <summary>Under what is picked, else above it, else inside its foot; always whole on the screen.</summary>
        internal static Point Place(Rectangle picked, Size bar, Rectangle screen, int gap)
        {
            int x = Math.Max(screen.Left + gap, Math.Min(screen.Right - bar.Width - gap, picked.X + (picked.Width - bar.Width) / 2));
            int y = picked.Bottom + gap;
            if (y + bar.Height > screen.Bottom) y = picked.Top - gap - bar.Height;
            if (y < screen.Top) y = Math.Min(picked.Bottom, screen.Bottom) - bar.Height - gap;
            return new Point(x, y);
        }

        // ---------- drawing ----------
        /// <summary>Everything that differs from the plain dimmed screen.</summary>
        private Rectangle Covered()
        {
            var all = over.IsEmpty ? picked : over;
            if (!all.IsEmpty) all = Rectangle.Inflate(all, S(10), S(10));
            if (!bar.IsEmpty) all = Rectangle.Union(all, Rectangle.Inflate(bar, S(12), S(12)));
            if (!picked.IsEmpty) all = Rectangle.Union(all, Rectangle.Inflate(Label(out _), 2, 2));
            return Rectangle.Union(all, Hint(out _));
        }

        private void Redraw(Rectangle old)
        {
            var now = Covered(); var both = old.IsEmpty ? now : now.IsEmpty ? old : Rectangle.Union(old, now);
            both.Intersect(new Rectangle(Point.Empty, desk.Size));
            if (both.IsEmpty) return;
            Draw(both); Invalidate(both); Update();
        }

        private void Draw(Rectangle part)
        {
            shown.From(dim, part);
            var light = over.IsEmpty ? picked : over;
            if (!light.IsEmpty) shown.From(still, light);
            using (var pen = Graphics.FromHdc(shown.Dc))
            {
                pen.SetClip(part); pen.SmoothingMode = SmoothingMode.AntiAlias;
                if (!light.IsEmpty) using (var line = new Pen(Look.Blue, Math.Max(2, S(2)))) { pen.SmoothingMode = SmoothingMode.None; pen.DrawRectangle(line, light.X - 1, light.Y - 1, light.Width + 1, light.Height + 1); pen.SmoothingMode = SmoothingMode.AntiAlias; }
                if (chosen)
                {
                    int r = S(4);
                    using (var line = new Pen(Look.Blue, Math.Max(1.5f, S(2)))) foreach (var g in Grips) { float x = picked.X + picked.Width * g.X / 2f, y = picked.Y + picked.Height * g.Y / 2f; pen.FillEllipse(Brushes.White, x - r, y - r, 2 * r, 2 * r); pen.DrawEllipse(line, x - r, y - r, 2 * r, 2 * r); }
                }
                if (!picked.IsEmpty) { var at = Label(out var size); Look.Fill(pen, at, S(6), Color.FromArgb(230, Look.Ink)); TextRenderer.DrawText(pen, size, small, at, Color.White, Look.Middle); }
                var hint = Hint(out var says);
                if (!hint.IsEmpty) { Look.Fill(pen, hint, hint.Height / 2f, Color.FromArgb(236, Look.Ink)); TextRenderer.DrawText(pen, says, letters, hint, Color.White, Look.Middle); }
                if (!bar.IsEmpty) Bar(pen);
            }
        }

        private void Bar(Graphics pen)
        {
            for (int i = 6; i > 0; i--) Look.Fill(pen, Rectangle.Inflate(new Rectangle(bar.X, bar.Y + S(2), bar.Width, bar.Height), S(i), S(i)), S(12 + i), Color.FromArgb(8, 10, 20, 34));
            Look.Fill(pen, bar, S(12), Color.White);
            foreach (var t in tools)
            {
                bool main = t.What == What.Copy, on = t == hover;
                if (main || on) Look.Fill(pen, t.At, S(8), main ? (on ? Look.BlueDeep : Look.Blue) : Look.Soft);
                var ink = main ? Color.White : Look.Ink; int half = t.At.Height * 55 / 100;
                TextRenderer.DrawText(pen, t.Symbol, symbols, new Rectangle(t.At.X, t.At.Y + S(1), t.At.Width, half), ink, Look.Middle);
                TextRenderer.DrawText(pen, t.Word, small, new Rectangle(t.At.X, t.At.Y + half - S(2), t.At.Width, t.At.Height - half), ink, Look.Middle);
            }
        }

        /// <summary>How large the picked part is, over its corner.</summary>
        private Rectangle Label(out string size)
        {
            size = picked.Width + " \u00D7 " + picked.Height;
            if (picked.IsEmpty) return Rectangle.Empty;
            int w = Look.Width(size, small) + S(16), h = S(24), y = picked.Y - h - S(9);
            return new Rectangle(Math.Min(picked.X, desk.Width - w), y >= 0 ? y : picked.Y + S(8), w, h);
        }

        /// <summary>Until something is picked: how it is done, at the top of the screen the pointer is on.</summary>
        private Rectangle Hint(out string says)
        {
            says = Words.Get("snipHint");
            if (chosen || (dragging && moved)) return Rectangle.Empty;
            var screen = Desk.ScreenAt(Cursor.Position, out _); screen.Offset(-desk.X, -desk.Y);
            int w = Look.Width(says, letters) + S(36), h = S(36);
            return new Rectangle(screen.X + (screen.Width - w) / 2, screen.Y + S(28), w, h);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            var dc = e.Graphics.GetHdc();
            try { shown.Show(dc, e.ClipRectangle); } finally { e.Graphics.ReleaseHdc(dc); }
        }
        protected override void OnPaintBackground(PaintEventArgs e) { }

        protected override void Dispose(bool all)
        {
            if (all) { still.Dispose(); dim.Dispose(); shown.Dispose(); letters?.Dispose(); symbols?.Dispose(); small?.Dispose(); }
            base.Dispose(all);
        }

        // ---------- for a screen reader ----------
        protected override AccessibleObject CreateAccessibilityInstance() => new Reading(this);
        private sealed class Reading : ControlAccessibleObject
        {
            private readonly Snipper on; public Reading(Snipper on) : base(on) { this.on = on; }
            public override int GetChildCount() => on.tools.Count;
            public override AccessibleObject GetChild(int index) => index < on.tools.Count ? new Part(this, on, on.tools[index]) : null;
            public override string Name { get => on.chosen ? on.picked.Width + " \u00D7 " + on.picked.Height : Words.Get("snipHint"); set { } }
        }
        private sealed class Part : AccessibleObject
        {
            private readonly AccessibleObject parent; private readonly Snipper on; private readonly Tool tool;
            public Part(AccessibleObject parent, Snipper on, Tool tool) { this.parent = parent; this.on = on; this.tool = tool; }
            public override AccessibleObject Parent => parent;
            public override AccessibleRole Role => AccessibleRole.PushButton;
            public override string Name { get => tool.Word; set { } }
            public override Rectangle Bounds => on.RectangleToScreen(tool.At);
            public override string DefaultAction => Name;
            public override void DoDefaultAction() => on.BeginInvoke(new Action(() => on.End(tool.What)));
        }
    }
}
