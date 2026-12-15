$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$m=[IO.MemoryStream]::new()
$s=[System.Speech.Synthesis.SpeechSynthesizer]::new()
$s.SetOutputToWaveStream($m)
$s.Speak('Can you explain how a database index works?')
$s.SetOutputToNull()
$dir=Join-Path $env:LOCALAPPDATA 'app.sidenote.desktop\speech-b5907'
$p=[Diagnostics.Process]::new()
$p.StartInfo.FileName=Join-Path $dir 'whisper-cli.exe'
$p.StartInfo.WorkingDirectory=$dir
$p.StartInfo.Arguments='-m speech.bin --vad --vad-model vad.bin -nt -np -otxt -of - -f -'
$p.StartInfo.UseShellExecute=$false
$p.StartInfo.RedirectStandardInput=$true
$p.StartInfo.RedirectStandardOutput=$true
$p.StartInfo.CreateNoWindow=$true
$null=$p.Start()
$b=$m.ToArray()
$p.StandardInput.BaseStream.Write($b,0,$b.Length)
$p.StandardInput.Close()
$out=$p.StandardOutput.ReadToEnd()
$p.WaitForExit()
"Exit $($p.ExitCode) synthetic match $($out -match 'database')"
if ($p.ExitCode -ne 0 -or $out -notmatch 'database') {throw 'speech check failed'}
