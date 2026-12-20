$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/verified-download.ps1"
$root = Join-Path $env:LOCALAPPDATA 'app.sidenote.desktop\answers-b13304'
$temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null
try {
  $assets = Get-Content -Raw -LiteralPath "$PSScriptRoot/../src-tauri/models.json" | ConvertFrom-Json
  foreach ($asset in $assets) {
    if ($asset.group -eq 'answers') { Get-VerifiedAsset $asset.url $asset.name $asset.sha }
  }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $temp 'runtime.zip'), $temp)
  New-Item -ItemType Directory -Force -Path $root | Out-Null
  Copy-Item -Path "$temp\*.dll","$temp\llama-completion.exe","$temp\model.gguf" -Destination $root -Force
  Write-Output 'Verified local answer runtime installed.'
} finally {
  Remove-Item -Path $temp -Recurse -Force -ErrorAction SilentlyContinue
}
