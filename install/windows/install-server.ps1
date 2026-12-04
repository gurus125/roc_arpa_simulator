<#
  Radar simulator: install the classroom server on a Windows PC.
  Training and study use only; not for navigation.

  Run in PowerShell as Administrator, from the unpacked release folder:
      powershell -ExecutionPolicy Bypass -File install\windows\install-server.ps1
  Options:
      -InstallDir C:\RadarSim   where the program goes (the records go in its "data" folder)
      -Port 8080                the network port the displays use

  What it does:
   1. Checks that Node.js 18 or later is installed (it is not bundled: install it from nodejs.org first).
   2. Copies the program to the install folder. An existing "data" folder (records, accounts, licence,
      institute profile) is never touched: installing again is how the program is updated.
   3. Registers a Windows scheduled task, "Radar Simulator Server", that starts the server when the PC starts,
      even before anyone logs in, and restarts it if it stops.
   4. Opens the port in Windows Firewall for private (classroom) networks only.
   5. Starts the server and prints the address for the displays.

  NOT YET TRIED ON A REAL WINDOWS PC (written 30 Nov 2026 without one). Try it on one PC before a class.
#>
param(
  [string]$InstallDir = "C:\RadarSim",
  [int]$Port = 8080
)
$ErrorActionPreference = "Stop"
$TaskName = "Radar Simulator Server"

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { throw "Run PowerShell as Administrator (right-click, Run as administrator), then run this again." }

# 1. Node.js
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { throw "Node.js is not installed. Install the LTS version from https://nodejs.org, then run this again." }
$major = [int]((& node --version).TrimStart("v").Split(".")[0])
if ($major -lt 18) { throw "Node.js $(& node --version) is too old: version 18 or later is needed." }
$nodePath = $node.Source

# 2. Copy the program (everything in the release folder but its data, if any)
$source = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
if (-not (Test-Path (Join-Path $source "server\server.mjs"))) { throw "Run this from the unpacked release folder: server\server.mjs was not found in $source." }
$existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($existing) { Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue; Start-Sleep -Seconds 2 }
# Stopping the task may leave node running: stop the classroom server, so that the files can be replaced and the
# port is free.
Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -like "*server\server.mjs*" } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
if ($source -ne (Resolve-Path $InstallDir).Path) {
  Get-ChildItem -Path $source -Force | Where-Object { $_.Name -ne "data" } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination $InstallDir -Recurse -Force
  }
}
$dataDir = Join-Path $InstallDir "data"
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null

# The data folder holds trainees' names and results: only Administrators and SYSTEM may read it.
& icacls $dataDir /inheritance:r /grant:r "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" | Out-Null

# A small starter, so that the task has the port and the data folder.
$starter = Join-Path $InstallDir "start-server.cmd"
@"
@echo off
rem Starts the radar simulator classroom server (made by install-server.ps1).
set PORT=$Port
set RADAR_SIM_DATA=$dataDir
cd /d "$InstallDir"
"$nodePath" server\server.mjs >> "$dataDir\server-console.txt" 2>&1
"@ | Set-Content -Path $starter -Encoding ASCII

# 3. The scheduled task: at start-up, as SYSTEM, restarted if it fails.
$action = New-ScheduledTaskAction -Execute $starter -WorkingDirectory $InstallDir
$trigger = New-ScheduledTaskTrigger -AtStartup
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null

# 4. Firewall: private networks only.
$rule = "Radar Simulator Server (TCP $Port)"
# Any rule of an earlier install, whatever its port, goes first.
Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP *)" -ErrorAction SilentlyContinue | Remove-NetFirewallRule
New-NetFirewallRule -DisplayName $rule -Direction Inbound -Protocol TCP -LocalPort $Port -Action Allow -Profile Private | Out-Null

# 5. Start it and say where it is.
Start-ScheduledTask -TaskName $TaskName
Start-Sleep -Seconds 3
$ok = $false
try { $ok = (Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:$Port/api/licence" -TimeoutSec 5).StatusCode -eq 200 } catch { $ok = $false }
$ips = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } | Select-Object -ExpandProperty IPAddress
Write-Host ""
if ($ok) { Write-Host "The classroom server is running." -ForegroundColor Green } else { Write-Host "The server did not answer yet. Look in $dataDir\server-console.txt." -ForegroundColor Yellow }
Write-Host "Program: $InstallDir    Records: $dataDir"
foreach ($ip in $ips) { Write-Host "  Displays:            http://${ip}:$Port/" ; Write-Host "  Instructor station:  http://${ip}:$Port/instructor" }
Write-Host "The station key is in $dataDir\station-key.txt."
Write-Host "Put the licence file in $dataDir\licence.json and the institute profile in $dataDir\institute.json."
Write-Host "Make sure the classroom network is set to Private in Windows (the firewall rule is for private networks only)."
