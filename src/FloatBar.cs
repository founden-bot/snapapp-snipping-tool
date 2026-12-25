using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>A small white bar over every window: a line of words and a button or two. It never takes the keyboard, and Windows leaves it out of pictures.</summary>
    internal sealed class FloatBar : Form
    {
        public sealed class Button { public string Name, Word; public bool Main; internal Rectangle At; }
        public event Action<string> Pressed;

        private readonly Font font; private readonly double scale; private readonly Rectangle screen;
        private readonly Func<Size, Point> place;
        private readonly List<Button> buttons;
        private string line; private bool warns, cut;
        private Rectangle words; private Button hover, pressed;

        /// <param name="near">A place on the screen it belongs to.</param>
        /// <param name="place">Where its corner goes for how large it is, on that screen's own points.</param>
        public FloatBar(Point near, Func<Size, Rectangle, Point> place, string line, params Button[] buttons)
        {
            screen = Desk.ScreenAt(near, out scale, true); this.place = size => place(size, screen); this.line = line; this.buttons = new List<Button>(buttons);
            Text = Words.Get("appShort"); AccessibleRole = AccessibleRole.ToolBar;
            FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; TopMost = true; AutoScaleMode = AutoScaleMode.None; StartPosition = FormStartPosition.Manual; BackColor = Color.White; DoubleBuffered = true;
            font = Look.Letters(scale);
            Lay();
        }

        public static Point Foot(Size size, Rectangle screen) => new Point(screen.X + (screen.Width - size.Width) / 2, screen.Bottom - size.Height - 24);

        private int S(double points) => (int)Math.Round(points * scale);
        protected override bool ShowWithoutActivation => true;
        protected override CreateParams CreateParams { get { var p = base.CreateParams; p.ExStyle |= Native.WS_EX_NOACTIVATE | Native.WS_EX_TOOLWINDOW | Native.WS_EX_TOPMOST; p.ClassStyle |= 0x20000; return p; } }
        protected override void WndProc(ref Message m) { if (m.Msg == 0x02E0) return; base.WndProc(ref m); }
        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            if (App.Setting("SHOW_BAR") == null) Native.SetWindowDisplayAffinity(Handle, Native.WDA_EXCLUDEFROMCAPTURE);
            int round = 2;
            if (Native.DwmSetWindowAttribute(Handle, 33, ref round, 4) != 0) { cut = true; Lay(); } // Windows 10 leaves corners to the window
        }

        public void Say(string now, bool warn = false) { if (now == line && warn == warns) return; line = now; warns = warn; Lay(); }

        private void Lay()
        {
            int high = S(46), tall = S(32), top = (high - tall) / 2, x = S(18);
            words = new Rectangle(x, 0, Look.Width(line, font) + S(4), high); x = words.Right + S(14);
            foreach (var b in buttons) { b.At = new Rectangle(x, top, Look.Width(b.Word, font) + S(26), tall); x = b.At.Right + S(6); }
            var size = new Size(x + S(1), high);
            Bounds = new Rectangle(place(size), size);
            if (cut) using (var path = Look.Round(new Rectangle(Point.Empty, size), S(10))) Region = new Region(path);
            Invalidate();
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            var pen = e.Graphics; pen.SmoothingMode = SmoothingMode.AntiAlias;
            TextRenderer.DrawText(pen, line, font, words, warns ? Color.FromArgb(180, 35, 24) : Look.Ink, TextFormatFlags.Left | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix | TextFormatFlags.NoPadding | TextFormatFlags.SingleLine);
            foreach (var b in buttons)
            {
                Look.Fill(pen, b.At, S(8), b.Main ? (b == hover ? Look.BlueDeep : Look.Blue) : b == hover ? Look.Softer : Look.Soft);
                TextRenderer.DrawText(pen, b.Word, font, b.At, b.Main ? Color.White : Look.Ink, Look.Middle);
            }
        }

        private Button At(Point p) => buttons.Find(b => b.At.Contains(p));
        protected override void OnMouseMove(MouseEventArgs e) { var now = At(e.Location); if (now != hover) { hover = now; Cursor = now == null ? Cursors.Default : Cursors.Hand; Invalidate(); } }
        protected override void OnMouseLeave(EventArgs e) { hover = null; Invalidate(); }
        protected override void OnMouseDown(MouseEventArgs e) { if (e.Button == MouseButtons.Left) pressed = At(e.Location); }
        protected override void OnMouseUp(MouseEventArgs e) { if (e.Button == MouseButtons.Left && pressed != null && At(e.Location) == pressed) Pressed?.Invoke(pressed.Name); pressed = null; }
        protected override void Dispose(bool all) { if (all) font.Dispose(); base.Dispose(all); }

        protected override AccessibleObject CreateAccessibilityInstance() => new Reading(this);
        private sealed class Reading : ControlAccessibleObject
        {
            private readonly FloatBar on; public Reading(FloatBar on) : base(on) { this.on = on; }
            public override int GetChildCount() => on.buttons.Count;
            public override AccessibleObject GetChild(int index) => new Part(this, on, on.buttons[index]);
            public override string Name { get => on.line; set { } }
        }
        private sealed class Part : AccessibleObject
        {
            private readonly AccessibleObject parent; private readonly FloatBar on; private readonly Button button;
            public Part(AccessibleObject parent, FloatBar on, Button button) { this.parent = parent; this.on = on; this.button = button; }
            public override AccessibleObject Parent => parent;
            public override AccessibleRole Role => AccessibleRole.PushButton;
            public override string Name { get => button.Word; set { } }
            public override Rectangle Bounds => on.RectangleToScreen(button.At);
            public override string DefaultAction => Name;
            public override void DoDefaultAction() => on.BeginInvoke(new Action(() => on.Pressed?.Invoke(button.Name)));
        }
    }
}
