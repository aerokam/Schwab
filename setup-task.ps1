<#
.SYNOPSIS  Registers the daily SchwabMmfYields task (7:00am PT). Run without elevation.
#>
$ErrorActionPreference = 'Stop'
$ProjectDir = $PSScriptRoot
$NodeExe    = (Get-Command node).Source
. 'C:\Users\aerok\projects\Treasuries\scripts\task-helpers.ps1'   # single home of task registration
$trigger = New-ScheduledTaskTrigger -Daily -At '7:00AM'          # machine time zone is Pacific
Register-CmdTask -Name 'SchwabMmfYields' -Description 'Daily Schwab money market fund yields -> R2 misc/SchwabMmfYields.csv' `
    -Triggers @($trigger) -CmdFile "$ProjectDir\run-mmf.cmd"
