$ErrorActionPreference = 'Stop'

$packageArgs = @{
  packageName    = $env:ChocolateyPackageName
  softwareName   = 'SnapApp Snipping Tool*'
  fileType       = 'exe'
  url            = 'https://github.com/founden-bot/snapapp-snipping-tool/releases/download/v1.0.0/SnapApp-Snipping-Tool-Setup-1.0.0.exe'
  checksum       = '00891f0825eaf1fc8cc9b9f3657c2b31f55f5a8d278298b4ffddb5a241cbbdb5'
  checksumType   = 'sha256'
  silentArgs     = '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-'
  validExitCodes = @(0)
}

Install-ChocolateyPackage @packageArgs
