$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'app.sidenote.desktop\speech-b5907'
$temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null
function Get-VerifiedAsset($url, $name, $sha) {
  $file = Join-Path $temp $name
  curl.exe -fsSL --retry 2 --proto '=https' -o $file $url
  if ($LASTEXITCODE -ne 0) { throw "Could not fetch $name" }
  $stream = [IO.File]::OpenRead($file)
  $hasher = [Security.Cryptography.SHA256]::Create()
  try {
    $actual = [BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-', '')
    if ($actual -ne $sha) { throw "Could not verify $name" }
  } finally {
    $stream.Dispose()
    $hasher.Dispose()
  }
}
Get-VerifiedAsset 'https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip' 'cli.zip' 'ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b'
Get-VerifiedAsset 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-tiny.en.bin' 'speech.bin' '921e4cf8686fdd993dcd081a5da5b6c365bfde1162e72b08d75ac75289920b1f'
Get-VerifiedAsset 'https://huggingface.co/ggml-org/whisper-vad/resolve/9ffd54a1e1ee413ddf265af9913beaf518d1639b/ggml-silero-v6.2.0.bin' 'vad.bin' '2aa269b785eeb53a82983a20501ddf7c1d9c48e33ab63a41391ac6c9f7fb6987'
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $temp 'cli.zip'), $temp)
New-Item -ItemType Directory -Force -Path $root | Out-Null
Copy-Item -Path "$temp\Release\*.dll","$temp\Release\whisper-cli.exe","$temp\*.bin" -Destination $root -Force
Write-Output 'Verified local English speech runtime installed.'
