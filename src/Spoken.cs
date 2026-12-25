using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Windows.Automation;
using System.Windows.Automation.Provider;
using System.Windows.Forms;

namespace SnapAppWindows
{
    /// <summary>
    /// The buttons this app draws itself, for whoever has the screen read aloud, or works it by voice or a switch: Windows'
    /// UI Automation sees each one by its name and can press it. A window hands it its messages and says what is on it now.
    /// </summary>
    internal sealed class Spoken : IRawElementProviderFragmentRoot
    {
        internal sealed class Part { public string Word; public Rectangle At; public Action Press; }

        private readonly Control on; private readonly Func<string> name; private readonly Func<IEnumerable<Part>> parts;
        public Spoken(Control on, Func<string> name, Func<IEnumerable<Part>> parts) { this.on = on; this.name = name; this.parts = parts; }

        /// <summary>Answers Windows when it asks for this; true when the message was that question.</summary>
        public bool Answer(ref Message m)
        {
            if (m.Msg != 0x003D || unchecked((int)m.LParam.ToInt64()) != AutomationInteropProvider.RootObjectId) return false;
            m.Result = AutomationInteropProvider.ReturnRawElementProvider(m.HWnd, m.WParam, m.LParam, this); return true;
        }

        /// <summary>Has what is there now read aloud: a bar came up, or its words changed.</summary>
        public void Changed()
        {
            if (on.IsDisposed) return;
            if (AutomationInteropProvider.ClientsAreListening) AutomationInteropProvider.RaiseStructureChangedEvent(this, new StructureChangedEventArgs(StructureChangeType.ChildrenInvalidated, new[] { on.Handle.ToInt32() }));
        }

        private List<Element> All() => parts().Select((part, n) => new Element(this, part, n)).ToList();
        private static System.Windows.Rect On(Control on, Rectangle at) { if (on.IsDisposed) return System.Windows.Rect.Empty; var r = on.RectangleToScreen(at); return new System.Windows.Rect(r.X, r.Y, r.Width, r.Height); }

        /// <summary>A bar that has just closed is gone, in the words a screen reader understands.</summary>
        private IntPtr Handle => on.IsDisposed ? throw new ElementNotAvailableException() : on.Handle;

        // Windows calls on the window's own thread.
        public ProviderOptions ProviderOptions => ProviderOptions.ServerSideProvider | ProviderOptions.UseComThreading;
        public IRawElementProviderSimple HostRawElementProvider => AutomationInteropProvider.HostProviderFromHandle(Handle);
        public object GetPatternProvider(int pattern) => null;
        public object GetPropertyValue(int property) => property == AutomationElementIdentifiers.NameProperty.Id ? name() : property == AutomationElementIdentifiers.ControlTypeProperty.Id ? ControlType.ToolBar.Id : (object)null;
        public System.Windows.Rect BoundingRectangle => On(on, on.ClientRectangle);
        public IRawElementProviderFragmentRoot FragmentRoot => this;
        public IRawElementProviderSimple[] GetEmbeddedFragmentRoots() => null;
        public int[] GetRuntimeId() => null;
        public void SetFocus() { }
        public IRawElementProviderFragment GetFocus() => null;
        public IRawElementProviderFragment Navigate(NavigateDirection to) => to == NavigateDirection.FirstChild ? All().FirstOrDefault() : to == NavigateDirection.LastChild ? All().LastOrDefault() : null;
        public IRawElementProviderFragment ElementProviderFromPoint(double x, double y) { if (on.IsDisposed) return null; var p = on.PointToClient(new Point((int)x, (int)y)); return All().FirstOrDefault(e => e.Part.At.Contains(p)) ?? (IRawElementProviderFragment)this; }

        private sealed class Element : IRawElementProviderFragment, IInvokeProvider
        {
            public readonly Part Part; private readonly Spoken root; private readonly int n;
            public Element(Spoken root, Part part, int n) { this.root = root; Part = part; this.n = n; }

            public ProviderOptions ProviderOptions => root.ProviderOptions;
            public IRawElementProviderSimple HostRawElementProvider => null;
            public object GetPatternProvider(int pattern) => pattern == InvokePatternIdentifiers.Pattern.Id ? this : null;
            public object GetPropertyValue(int property) =>
                property == AutomationElementIdentifiers.NameProperty.Id ? Part.Word :
                property == AutomationElementIdentifiers.ControlTypeProperty.Id ? ControlType.Button.Id :
                property == AutomationElementIdentifiers.IsControlElementProperty.Id || property == AutomationElementIdentifiers.IsContentElementProperty.Id || property == AutomationElementIdentifiers.IsEnabledProperty.Id ? true :
                property == AutomationElementIdentifiers.IsOffscreenProperty.Id ? false : (object)null;
            public System.Windows.Rect BoundingRectangle => On(root.on, Part.At);
            public IRawElementProviderFragmentRoot FragmentRoot => root;
            public IRawElementProviderSimple[] GetEmbeddedFragmentRoots() => null;
            public int[] GetRuntimeId() => new[] { AutomationInteropProvider.AppendRuntimeId, n + 1 };
            public void SetFocus() { }
            public IRawElementProviderFragment Navigate(NavigateDirection to)
            {
                if (to == NavigateDirection.Parent) return root;
                int at = to == NavigateDirection.NextSibling ? n + 1 : to == NavigateDirection.PreviousSibling ? n - 1 : -1;
                return at < 0 ? null : root.All().ElementAtOrDefault(at);
            }
            public void Invoke() { if (root.on.IsDisposed) throw new ElementNotAvailableException(); root.on.BeginInvoke(Part.Press); }
        }
    }
}
