$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "verified-download.ps1")

$temp = Join-Path ([IO.Path]::GetTempPath()) ("sidenote-verified-download-test-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $temp | Out-Null

try {
  $payload = [Text.Encoding]::UTF8.GetBytes("sidenote-test-asset")
  $sha256 = [Security.Cryptography.SHA256]::Create()
  try {
    $expectedUpper = [BitConverter]::ToString($sha256.ComputeHash($payload)).Replace('-', '')
    $expectedLower = $expectedUpper.ToLowerInvariant()
  } finally {
    $sha256.Dispose()
  }

  function curl.exe {
    $outIdx = [Array]::IndexOf($args, "-o")
    if ($outIdx -lt 0 -or ($outIdx + 1) -ge $args.Length) { throw "Missing -o argument" }
    [IO.File]::WriteAllBytes($args[$outIdx + 1], $payload)
    $global:LASTEXITCODE = 0
  }

  # 1. Lowercase manifest digest passes
  Get-VerifiedAsset "https://example.invalid/asset.bin" "lower.bin" $expectedLower

  # 2. Uppercase manifest digest passes
  Get-VerifiedAsset "https://example.invalid/asset.bin" "upper.bin" $expectedUpper

  # 3. Mismatched digest throws Could not verify <name>
  $threw = $false
  try {
    Get-VerifiedAsset "https://example.invalid/asset.bin" "bad.bin" ("0" * 64)
  } catch {
    $threw = $true
    if ($_.Exception.Message -ne "Could not verify bad.bin") {
      throw "Unexpected error message: $($_.Exception.Message)"
    }
  }
  if (-not $threw) { throw "Expected mismatch to throw" }

  Write-Output "verified-download.ps1 tests passed (lowercase, uppercase, mismatch)"
} finally {
  Remove-Item -Path $temp -Recurse -Force -ErrorAction SilentlyContinue
}
