# Creates fde_user, fde_db, the invoices table and sample rows.
# You will be asked for the postgres superuser password (the one set in the installer).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'

$envVars = @{}
Get-Content (Join-Path $here '.env') | Where-Object { $_ -match '^\s*([A-Z_]+)\s*=\s*(.*)$' } |
    ForEach-Object { $envVars[$Matches[1]] = $Matches[2].Trim() }

& $psql -U postgres -h $envVars.DB_HOST -p $envVars.DB_PORT -d postgres `
    -v "fde_pw=$($envVars.DB_PASSWORD)" -f (Join-Path $here 'setup_db.sql')
if ($LASTEXITCODE -eq 0) { Write-Host "`nSetup complete." -ForegroundColor Green }
else { Write-Host "`nSetup failed (exit $LASTEXITCODE)." -ForegroundColor Red }
