# SnapApp Snipping Tool for Windows

Snip any part of your screen, scroll down a whole page into one picture, copy the text you see, and mark it up. For Windows 10 (1809) or later and Windows 11, on x64 and Arm. About two megabytes, no account, nothing uploaded.

**[Download the newest version](https://github.com/founden-bot/snapapp-snipping-tool/releases/latest)** · [About the app](https://snapapp.im/snipping-tool-windows) · [Try in browser (zero upload)](https://snapapp.im/tools/screenshot-annotator) · [Pro ($12.99 once with SNAPAPP2027)](https://snapapp.im/pro) · [Teams (from $51.35 with SNAPAPP2027TEAM)](https://snapapp.im/teams)

With [Chocolatey](https://community.chocolatey.org/packages/snapapp-snipping-tool), for one PC or many:

```powershell
choco install snapapp-snipping-tool
```

With Scoop:

```powershell
scoop bucket add snapapp https://github.com/founden-bot/snapapp-steps-recorder
scoop install snapapp/snapapp-snipping-tool
```

Windows may say that it protected your PC, as it does with a program it has not seen often. Choose More info, then Run anyway. Each release lists the SHA-256 of its installer.

## What it does

- **Snip**: press Alt+Shift+S (or Print Screen, or another shortcut) in any program. Drag over a part of the screen, or click a window.
- **Scroll**: pick the part that scrolls and press Scroll. The page goes down by itself and everything that passes becomes one tall picture. Move the mouse to scroll at your own pace.
- **Copy text**: the words in the picked part are in your clipboard, read on your PC by the text recognition Windows has.
- **Mark up**: arrows, boxes, text, numbered steps, a highlighter, a spotlight, crop, and a redaction that cannot be worked back.
- **Save** as PNG, JPEG or a PDF on A4 pages.

Everything is free, scrolling pictures up to three screens tall included, and your first three longer ones too. [SnapApp Pro](https://snapapp.im/pricing) takes that limit away.

## Privacy

Your pictures stay on your PC. The app asks snapapp.im for a newer version once a day, for the price when it shows Pro, and for your license after you press Get Pro. It never sends a picture, a text or a name of a file or a program.

## How it is made

`src/` is a small .NET Framework 4.8 program, `web/` the page it shows in WebView2 (both are part of Windows), and `native/out/` holds the part that joins the pictures. Every build is used by a real mouse on Windows Server 2025 (x64) and Windows 11 (Arm): `tests/live.mjs`.

SnapApp is made by O-mega Enterprise, Inc. Questions: hello@snapapp.im

## Zero-Upload Legacy File Openers (Included With One SnapApp Pro License)

The same [SnapApp Pro Lifetime license](https://snapapp.im/pricing#buy) also removes batch and folder limits across four 100% local browser openers (nothing uploaded, works on Windows, Mac, Linux, and iPad):

- **Microsoft Access (`.mdb`, `.accdb`)**: [snapapp.im/open-mdb-file](https://snapapp.im/open-mdb-file) (export multi-sheet Excel `.xlsx`, CSV, SQL; [52-file benchmark](https://snapapp.im/blog/open-mdb-accdb-files-without-access))
- **Microsoft Visio (`.vsd`, `.vsdx`)**: [snapapp.im/open-vsd-file](https://snapapp.im/open-vsd-file) (export searchable PDF, SVG, PowerPoint `.pptx`; [46-file benchmark](https://snapapp.im/blog/open-vsd-vsdx-files-without-visio))
- **WordPerfect (`.wpd`) & MS Works (`.wps`)**: [snapapp.im/open-wpd-file](https://snapapp.im/open-wpd-file) (WebAssembly local reader, export PDF or Word `.docx`; [42-file benchmark](https://snapapp.im/blog/open-wpd-wps-files-without-wordperfect))
- **Microsoft Publisher (`.pub`, retired Oct 2026)**: [snapapp.im/open-pub-file](https://snapapp.im/open-pub-file) (export PDF or PowerPoint `.pptx`; [51-file benchmark](https://snapapp.im/blog/open-pub-file-without-publisher-tested))
## Partner & Creator Program (30% Commission, 60-Day Cookie)

Recommend SnapApp in a blog post, YouTube walkthrough, newsletter, or team guide and earn **30% on every website purchase** (60-day cookie, instant self-serve link, $25 minimum payout) across SnapApp Pro, Mac Team Packs (up to $89.70 per 25-Mac pack), Store Pictures, and SnapApp Annotate SDK (up to $447 per Enterprise license).

- Join in 30 seconds: https://snapapp.im/creators
- Jan 1 to Jan 15, 2027 New Year Offer: **35% off SnapApp Pro Lifetime ($12.99, code `SNAPAPP2027`)** at https://snapapp.im/pricing and **35% off Mac Team Packs (code `SNAPAPP2027TEAM`)** at https://snapapp.im/teams
