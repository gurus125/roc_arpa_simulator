<#
  Radar simulator: remove the classroom server's start-up task and firewall rule.
  Run in PowerShell as Administrator:
      powershell -ExecutionPolicy Bypass -File install\windows\uninstall-server.ps1
  The program folder and its "data" folder (records, accounts, licence) are LEFT IN PLACE: they hold trainees'
  records, which the institute must keep or dispose of under its own rules. Delete them by hand if that is meant.
  NOT YET TRIED ON A REAL WINDOWS PC.
#>
$ErrorActionPreference = "Stop"
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { throw "Run PowerShell as Administrator (right-click, Run as administrator), then run this again." }
$TaskName = "Radar Simulator Server"
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
  Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
  Write-Host "Removed the task '$TaskName'."
} else {
  Write-Host "There was no task '$TaskName'."
}
# Stopping the task may leave node running: stop the classroom server too.
$procs = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*server\server.mjs*" }
foreach ($p in $procs) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
if ($procs) { Write-Host "Stopped the classroom server." }
$rules = Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP *)" -ErrorAction SilentlyContinue
if ($rules) { $rules | Remove-NetFirewallRule; Write-Host "Removed the firewall rule." } else { Write-Host "There was no firewall rule." }
Write-Host "The program and its data folder were left in place."
