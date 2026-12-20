$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'app.sidenote.desktop\speech-b5907'
$temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null
try {
  . "$PSScriptRoot/verified-download.ps1"
  $assets = Get-Content -Raw -LiteralPath "$PSScriptRoot/../src-tauri/models.json" | ConvertFrom-Json
  foreach ($asset in $assets) {
    if ($asset.group -eq 'speech') { Get-VerifiedAsset $asset.url $asset.name $asset.sha }
  }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $temp 'cli.zip'), $temp)
  New-Item -ItemType Directory -Force -Path $root | Out-Null
  Copy-Item -Path "$temp\Release\*.dll","$temp\Release\whisper-cli.exe","$temp\*.bin" -Destination $root -Force
  Write-Output 'Verified local English speech runtime installed.'
} finally {
  Remove-Item -Path $temp -Recurse -Force -ErrorAction SilentlyContinue
}
