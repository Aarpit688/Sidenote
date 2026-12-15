$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/verified-download.ps1"
$root = Join-Path $env:LOCALAPPDATA 'app.sidenote.desktop\answers-b13304'
$temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null
Get-VerifiedAsset 'https://github.com/ggml-org/llama.cpp/releases/download/b13304/llama-b13304-bin-win-cpu-x64.zip' 'runtime.zip' '8faafd3b3c02daf102bfcfba21714a6299b1d71511fea34f28cf6c262e90dead'
Get-VerifiedAsset 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf' 'model.gguf' '74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db'
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $temp 'runtime.zip'), $temp)
New-Item -ItemType Directory -Force -Path $root | Out-Null
Copy-Item -Path "$temp\*.dll","$temp\llama-completion.exe","$temp\model.gguf" -Destination $root -Force
Write-Output 'Verified local answer runtime installed.'
