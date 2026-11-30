<#
  Radar simulator: put a kiosk shortcut on a student display (or the instructor's PC).
  Run in PowerShell (as the user who will use the display), from the unpacked release folder:
      powershell -ExecutionPolicy Bypass -File install\windows\install-display.ps1 -Server http://192.168.1.10:8080
  Options:
      -Server <address>   the address the classroom server printed (required)
      -Instructor         a shortcut to the instructor station instead (not in kiosk mode, so that reports can be printed)
      -Browser edge|chrome  default: edge
      -AtLogon            also start it when this user logs on

  The shortcuts use a browser profile of their own (%LOCALAPPDATA%\RadarSimBrowser) that treats the classroom server's
  address as secure, so that the "Hold to talk" voice messages can use the microphone.
  The kiosk shortcut fills the screen with the simulator, with no address bar or tabs. Alt+F4 still closes it and
  Alt+Tab still switches programs: to block those, the PC's administrator sets up a Windows "assigned access"
  (kiosk) account for the trainees (instructor's manual, section 12).
  NOT YET TRIED ON A REAL WINDOWS PC.
#>
param(
  [Parameter(Mandatory = $true)][string]$Server,
  [switch]$Instructor,
  [ValidateSet("edge", "chrome")][string]$Browser = "edge",
  [switch]$AtLogon
)
$ErrorActionPreference = "Stop"
$Server = $Server.TrimEnd("/")
if ($Server -notmatch "^https?://") { throw "Give the server's address as printed by it, e.g. http://192.168.1.10:8080" }
try { Invoke-WebRequest -UseBasicParsing -Uri "$Server/api/licence" -TimeoutSec 5 | Out-Null } catch { Write-Host "Warning: the server at $Server did not answer. The shortcut is made anyway." -ForegroundColor Yellow }

$paths = @{
  edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
  chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")
}
$exe = $paths[$Browser] | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $exe) { throw "$Browser was not found on this PC." }

# Voice messages need the microphone, which a browser allows only on a secure page: this browser profile is told to
# treat the classroom server's address as secure. A profile of its own, so that the flag takes effect even when the
# browser is already open for other work.
$profileDir = Join-Path $env:LOCALAPPDATA "RadarSimBrowser"
$common = "--user-data-dir=`"$profileDir`" --unsafely-treat-insecure-origin-as-secure=`"$Server`" --no-first-run"
if ($Instructor) {
  $url = "$Server/instructor"
  $arguments = "$common --new-window `"$url`""
  $name = "Radar Simulator - Instructor"
} else {
  $url = "$Server/"
  $arguments = if ($Browser -eq "edge") { "$common --kiosk `"$url`" --edge-kiosk-type=fullscreen" } else { "$common --kiosk `"$url`"" }
  $name = "Radar Simulator"
}

$shell = New-Object -ComObject WScript.Shell
$targets = @([Environment]::GetFolderPath("Desktop"))
if ($AtLogon) { $targets += [Environment]::GetFolderPath("Startup") }
foreach ($folder in $targets) {
  $lnk = $shell.CreateShortcut((Join-Path $folder "$name.lnk"))
  $lnk.TargetPath = $exe
  $lnk.Arguments = $arguments
  $lnk.Description = "ROC / ARPA radar training simulator. Training use only, not for navigation."
  $lnk.Save()
  Write-Host "Made '$name' in $folder"
}
