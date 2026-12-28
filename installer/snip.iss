; SnapApp Snipping Tool for Windows, the app from snapapp.im: installs for the current user only, so it never asks for an administrator.
#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif
#define Exe "SnapApp Snipping Tool.exe"
[Setup]
AppId={{8C2D7A41-3E96-4B1F-A5D8-534E41505354}
AppName=SnapApp Snipping Tool
AppVersion={#AppVersion}
AppVerName=SnapApp Snipping Tool
AppPublisher=O-mega Enterprise, Inc.
AppPublisherURL=https://snapapp.im
AppSupportURL=https://snapapp.im/snipping-tool-windows
VersionInfoVersion={#AppVersion}
VersionInfoCompany=O-mega Enterprise, Inc.
VersionInfoProductName=SnapApp Snipping Tool
PrivilegesRequired=lowest
; Why 64-bit: scripts/installer.ps1. The app itself runs on 64-bit Windows alone, on x64 and Arm.
SetupArchitecture=x64
DefaultDirName={localappdata}\Programs\SnapApp Snipping Tool
DisableProgramGroupPage=yes
DisableDirPage=yes
DisableReadyPage=yes
DisableWelcomePage=yes
MinVersion=10.0.17763
OutputDir=..\out
OutputBaseFilename=SnapApp-Snipping-Tool-Setup-{#AppVersion}
SetupIconFile=..\assets\icon.ico
UninstallDisplayIcon={app}\{#Exe}
UninstallDisplayName=SnapApp Snipping Tool
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=no

[Files]
Source: "..\out\app\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{autoprograms}\SnapApp Snipping Tool"; Filename: "{app}\{#Exe}"; Comment: "Snip your screen, scroll down a whole page, copy its text"

[Run]
Filename: "{app}\{#Exe}"; Flags: nowait; Check: not WizardSilent
; An update puts itself in without a word: the app goes on waiting next to the clock.
Filename: "{app}\{#Exe}"; Parameters: "--tray"; Flags: nowait; Check: WizardSilent

[UninstallRun]
Filename: "{app}\{#Exe}"; Parameters: "--quit"; RunOnceId: "Quit"; Flags: runhidden
Filename: "{app}\{#Exe}"; Parameters: "--leave"; RunOnceId: "Leave"; Flags: runhidden

[Code]
function HasWebView: Boolean;
var
  Version: String;
begin
  Result := (RegQueryStringValue(HKLM32, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version)
    or RegQueryStringValue(HKCU, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version))
    and (Version <> '') and (Version <> '0.0.0.0');
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Code: Integer;
begin
  Result := '';
  if FileExists(ExpandConstant('{app}\{#Exe}')) then
    Exec(ExpandConstant('{app}\{#Exe}'), '--quit', '', SW_HIDE, ewWaitUntilTerminated, Code);
  { Windows 11 has WebView2, and Windows 10 gets it with Microsoft Edge. Where it is missing, Microsoft's own small installer brings it. }
  if not HasWebView then
    try
      DownloadTemporaryFile('https://go.microsoft.com/fwlink/p/?LinkId=2124703', 'MicrosoftEdgeWebview2Setup.exe', '', nil);
      Exec(ExpandConstant('{tmp}\MicrosoftEdgeWebview2Setup.exe'), '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, Code);
    except
      Log('WebView2 could not be fetched: ' + GetExceptionMessage);
    end;
end;
