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

  # 3. Whitespace/newline-padded digest passes (fails on un-trimmed comparison)
  Get-VerifiedAsset "https://example.invalid/asset.bin" "padded.bin" "  $expectedLower `n"

  # 4. Mismatched digest throws Could not verify <name>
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

  # 5. Empty/whitespace digest throws Could not verify <name>
  $threwEmpty = $false
  try {
    Get-VerifiedAsset "https://example.invalid/asset.bin" "empty.bin" "   "
  } catch {
    $threwEmpty = $true
    if ($_.Exception.Message -ne "Could not verify empty.bin") {
      throw "Unexpected error message for empty digest: $($_.Exception.Message)"
    }
  }
  if (-not $threwEmpty) { throw "Expected empty digest to throw" }

  Write-Output "verified-download.ps1 tests passed (lowercase, uppercase, padded, mismatch, empty)"
} finally {
  Remove-Item -Path $temp -Recurse -Force -ErrorAction SilentlyContinue
}
