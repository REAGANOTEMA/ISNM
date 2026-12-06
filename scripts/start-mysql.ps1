# ISNM - Ensure MySQL/MariaDB is running (idempotent, safe to run any time)
# Starts XAMPP MySQL only when nothing is already listening on port 3306.
# Never kills, restarts, or reconfigures an already-running server.
$ErrorActionPreference = 'SilentlyContinue'

$mysqlBin = 'C:\xampp\mysql\bin'
$mysqld   = Join-Path $mysqlBin 'mysqld.exe'
$ini      = Join-Path $mysqlBin 'my.ini'
$logDir   = 'C:\xampp\htdocs\ISNM\logs'
$logFile  = Join-Path $logDir 'mysql-autostart.log'

if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
function Write-Log($m) {
    $ts = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
    Add-Content -Path $logFile -Value "$ts $m"
}

if (-not (Test-Path $mysqld)) { Write-Log 'mysqld.exe not found; aborting.'; exit 1 }

$listening = Get-NetTCPConnection -State Listen -LocalPort 3306 -ErrorAction SilentlyContinue
if ($listening) { Write-Log 'MySQL already listening on port 3306; nothing to do.'; exit 0 }

Write-Log 'MySQL not running; starting mysqld...'
Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=$ini", '--standalone' -WindowStyle Hidden

for ($i = 0; $i -lt 90; $i++) {
    Start-Sleep -Seconds 1
    if (Get-NetTCPConnection -State Listen -LocalPort 3306 -ErrorAction SilentlyContinue) {
        Write-Log 'MySQL started successfully.'
        exit 0
    }
}
Write-Log 'MySQL did not start within 90s; check C:\xampp\mysql\data\mysql_error.log'
exit 1
