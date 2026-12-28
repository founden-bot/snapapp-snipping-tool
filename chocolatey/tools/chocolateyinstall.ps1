$ErrorActionPreference = 'Stop'

$packageArgs = @{
  packageName    = $env:ChocolateyPackageName
  softwareName   = 'SnapApp Snipping Tool*'
  fileType       = 'exe'
  url            = 'https://github.com/founden-bot/snapapp-snipping-tool/releases/download/v1.0.1/SnapApp-Snipping-Tool-Setup-1.0.1.exe'
  checksum       = 'bc388b3b7fa20471f379574e2b5790f7825c04d9da78b0b6d68e223beca11b18'
  checksumType   = 'sha256'
  silentArgs     = '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-'
  validExitCodes = @(0)
}

Install-ChocolateyPackage @packageArgs
