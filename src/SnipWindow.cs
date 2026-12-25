using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace SnapAppWindows
{
    /// <summary>A snip on disk, for the editor to open.</summary>
    internal sealed class Snip
    {
        public string Whole, First; public int Width, Rows, Screen; public bool Cut;
        /// <summary>How the person's files are called: "Snip 2026-12-25 101500".</summary>
        public string Name;
    }

    /// <summary>
    /// The app's window (web/snip.html): how to snip and the settings, or the editor with a snip in it. The page hands every
    /// finished picture over as a download, which goes to the clipboard, to a file, or to the reader of text.
    /// </summary>
    internal sealed class SnipWindow : PageWindow
    {
        public const string Store = "https://snips.snapapp.example";
        private const string Hand = "hand-";
        private readonly Host host; private Snip snip; private bool ready;

        public SnipWindow(Host host, Snip snip) : base("snip.html", new Size(1120, 780), new Size(560, 460))
        {
            this.host = host; this.snip = snip;
            Load += async (s, e) => await Open();
        }

        protected override void Opened(CoreWebView2 web)
        {
            System.IO.Directory.CreateDirectory(Host.Snips); // the mapping refuses a folder that is not there
            web.SetVirtualHostNameToFolderMapping(new Uri(Store).Host, Host.Snips, CoreWebView2HostResourceAccessKind.Allow);
        }

        public void Edit(Snip next) { snip = next; if (ready) Show(next); Front(); }
        public void Front() => Raise();
        /// <summary>Whether something is in the editor.</summary>
        public bool Busy => snip != null;

        private void Show(Snip now)
        {
            if (now == null) { Home(); return; }
            Tell(new { t = "snip", whole = Address(now.Whole), first = Address(now.First), name = now.Name, width = now.Width, rows = now.Rows, screen = now.Screen, cut = now.Cut });
        }
        private static string Address(string file) => file == null ? null : Store + "/" + Path.GetFileName(file);
        public void Home() { if (ready) Tell(new { t = "home", shortcut = Settings.Chosen.Id, shortcuts = Settings.Shortcuts.Select(s => s.Id).ToArray(), taken = host.Taken, start = Settings.StartsWithWindows, startShown = !Updater.IsStore, busy = snip != null }); }

        protected override async Task Heard(Dictionary<string, object> message)
        {
            switch (Json.Text(message, "t"))
            {
                case "ready": ready = true; Home(); if (snip != null) Show(snip); break;
                case "new": host.Snip(); break;
                case "home": snip = null; Home(); break;
                case "shortcut": host.Choose(Settings.Shortcuts.First(s => s.Id == Json.Text(message, "id"))); Home(); break;
                case "start": Settings.StartsWithWindows = Equals(message["on"], true); break;
            }
            await Task.CompletedTask;
        }

        // ---------- what the page hands over ----------
        protected override string Goes(string name)
        {
            if (!name.StartsWith(Hand, StringComparison.Ordinal)) return Ask(name, Host.Pictures);
            Directory.CreateDirectory(Host.Snips);
            return Path.Combine(Host.Snips, Hand + Guid.NewGuid().ToString("N") + "-" + name.Substring(Hand.Length));
        }

        protected override async void Came(string file)
        {
            var name = Path.GetFileName(file);
            if (!name.StartsWith(Hand, StringComparison.Ordinal)) { Tell(new { t = "saved" }); return; }
            var what = name.Substring(Hand.Length + 33); // "copy.png", "text.png" or "pdf-<its name>.png"
            string said = null;
            try
            {
                using (var picture = Host.Load(file))
                {
                    if (what.StartsWith("copy", StringComparison.Ordinal)) { Host.Put(picture); said = "copied"; }
                    else if (what.StartsWith("text", StringComparison.Ordinal))
                    {
                        var text = await Reader.Read(picture);
                        if (!string.IsNullOrEmpty(text)) Clipboard.SetText(text);
                        said = text == null ? "noReader" : text == "" ? "noText" : "textCopied";
                    }
                    else
                    {
                        var to = Ask(Path.GetFileNameWithoutExtension(what.Substring(4)) + ".pdf", Host.Pictures); if (to == null) return;
                        said = await Task.Run(() => Stitch.Pdf(picture, to)) ? "saved" : "fileFailed";
                    }
                }
            }
            catch (Exception e) { Log.Write("hand over: " + e); said = "fileFailed"; }
            finally { try { File.Delete(file); } catch (Exception) { } if (said != null && !IsDisposed) Tell(new { t = said }); }
        }
    }
}
