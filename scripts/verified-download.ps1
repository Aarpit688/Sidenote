function Get-VerifiedAsset($url, $name, $sha) {
  $file = Join-Path $temp $name
  curl.exe -fsSL --retry 2 --proto '=https' -o $file $url
  if ($LASTEXITCODE -ne 0) { throw "Could not fetch $name" }
  $stream = [IO.File]::OpenRead($file)
  $hasher = [Security.Cryptography.SHA256]::Create()
  try {
    $actual = [BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-', '').ToLowerInvariant()
    if ($actual -ne $sha.ToLowerInvariant()) { throw "Could not verify $name" }
  } finally {
    $stream.Dispose()
    $hasher.Dispose()
  }
}
