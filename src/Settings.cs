using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Win32;

namespace SnapAppWindows
{
    /// <summary>What the person chose: the shortcut, and whether the app starts with Windows. Kept on this PC only.</summary>
    internal static class Settings
    {
        public sealed class Shortcut { public string Id; public uint With; public Keys Key; }
        /// <summary>MOD_ALT 1, MOD_CONTROL 2, MOD_SHIFT 4. The first one is what the app comes with: it is free in Windows and in the usual programs.</summary>
        public static readonly Shortcut[] Shortcuts =
        {
            new Shortcut { Id = "Alt+Shift+S", With = 5, Key = Keys.S }, new Shortcut { Id = "Ctrl+Alt+S", With = 3, Key = Keys.S },
            new Shortcut { Id = "Print Screen", With = 0, Key = Keys.PrintScreen }, new Shortcut { Id = "Ctrl+Print Screen", With = 2, Key = Keys.PrintScreen },
        };

        private const string Run = @"Software\Microsoft\Windows\CurrentVersion\Run", Keyboard = @"Control Panel\Keyboard", OwnPrintScreen = "PrintScreenKeyForSnippingEnabled";
        private static readonly string file = Path.Combine(Log.Folder, "settings.json");
        private static Dictionary<string, object> kept;
        private static Dictionary<string, object> Kept { get { if (kept == null) try { kept = File.Exists(file) ? Json.Read(File.ReadAllText(file)) : new Dictionary<string, object>(); } catch (Exception) { kept = new Dictionary<string, object>(); } return kept; } }
        private static void Keep(string key, object value) { if (value == null) Kept.Remove(key); else Kept[key] = value; try { Directory.CreateDirectory(Log.Folder); File.WriteAllText(file, Json.Write(Kept)); } catch (Exception e) { Log.Write("settings: " + e.GetType().Name); } }

        public static Shortcut Chosen { get => Shortcuts.FirstOrDefault(s => s.Id == Json.Text(Kept, "shortcut")) ?? Shortcuts[0]; set => Keep("shortcut", value.Id); }

        /// <summary>
        /// Windows 11 keeps the bare Print Screen key for its own tool, by a setting of its own. Who chooses that key here
        /// gets it: the setting goes off while it is chosen, and back to what it was with another shortcut or without the app.
        /// </summary>
        public static void FreePrintScreen(bool free)
        {
            try
            {
                using (var key = Registry.CurrentUser.CreateSubKey(Keyboard))
                {
                    if (free) { if (Convert.ToInt32(key.GetValue(OwnPrintScreen, 1)) != 0) { Keep("printScreenWas", key.GetValue(OwnPrintScreen) == null ? "none" : "on"); key.SetValue(OwnPrintScreen, 0, RegistryValueKind.DWord); } return; }
                    var was = Json.Text(Kept, "printScreenWas"); if (was == null) return;
                    if (was == "none") key.DeleteValue(OwnPrintScreen, false); else key.SetValue(OwnPrintScreen, 1, RegistryValueKind.DWord);
                    Keep("printScreenWas", null);
                }
            }
            catch (Exception e) { Log.Write("print screen: " + e.GetType().Name); }
        }

        public static bool StartsWithWindows
        {
            get { using (var key = Registry.CurrentUser.OpenSubKey(Run)) return key?.GetValue(App.Name) != null; }
            set { using (var key = Registry.CurrentUser.CreateSubKey(Run)) if (value) key.SetValue(App.Name, "\"" + Application.ExecutablePath + "\" --tray"); else key.DeleteValue(App.Name, false); }
        }

        /// <summary>
        /// The first start after the app was installed: it starts with Windows from then on, since a shortcut that is gone after
        /// a restart is worth nothing. Its first screen shows the switch for it. The Store's edition leaves this to Windows.
        /// </summary>
        public static void FirstStart()
        {
            if (Kept.ContainsKey("since") || App.Setting("HOME") != null) return;
            Keep("since", Program.Version);
            if (!Updater.IsStore) StartsWithWindows = true;
        }

        /// <summary>Before the app is removed: nothing of it stays in Windows' own settings.</summary>
        public static void Leave() { FreePrintScreen(false); StartsWithWindows = false; }
    }
}
