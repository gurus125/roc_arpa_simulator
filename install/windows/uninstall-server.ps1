<#
  Radar simulator: remove the classroom server's start-up task and firewall rule.
  Run in PowerShell as Administrator:
      powershell -ExecutionPolicy Bypass -File install\windows\uninstall-server.ps1
  The program folder and its "data" folder (records, accounts, licence) are LEFT IN PLACE: they hold trainees'
  records, which the institute must keep or dispose of under its own rules. Delete them by hand if that is meant.
  NOT YET TRIED ON A REAL WINDOWS PC.
#>
$ErrorActionPreference = "Stop"
$TaskName = "Radar Simulator Server"
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
  Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
  Write-Host "Removed the task '$TaskName'."
}
Get-NetFirewallRule -DisplayName "Radar Simulator Server (TCP *)" -ErrorAction SilentlyContinue | Remove-NetFirewallRule
Write-Host "Removed the firewall rule. The program and its data folder were left in place."
