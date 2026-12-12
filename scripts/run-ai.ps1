$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$AiDir = Join-Path $RepoRoot 'ai_service'
$VenvSitePackages = Join-Path $AiDir '.venv\Lib\site-packages'

# Prefer venv python if allowed by OS policy; fallback to base Python 3.12 with venv site-packages
$VenvPython = Join-Path $AiDir '.venv\Scripts\python.exe'
$FallbackPythons = @(
    'C:\Users\Lakshmi\AppData\Roaming\uv\python\cpython-3.12-windows-x86_64-none\python.exe',
    'C:\Users\Lakshmi\AppData\Local\Python\bin\python.exe'
)

$PythonExe = $null
if (Test-Path $VenvPython) {
    try {
        $null = & $VenvPython --version 2>$null
        if ($LASTEXITCODE -eq 0) { $PythonExe = $VenvPython }
    } catch {}
}

if (-not $PythonExe) {
    foreach ($candidate in $FallbackPythons) {
        if (Test-Path $candidate) {
            try {
                $null = & $candidate --version 2>$null
                if ($LASTEXITCODE -eq 0) { $PythonExe = $candidate; break }
            } catch {}
        }
    }
}

if (-not $PythonExe) {
    $cmd = Get-Command python -ErrorAction SilentlyContinue
    if ($cmd) { $PythonExe = $cmd.Source }
}

if (-not $PythonExe) {
    Write-Error 'No runnable Python executable found for AI service.'
    exit 1
}

$env:PYTHONPATH = if (Test-Path $VenvSitePackages) { "$AiDir;$VenvSitePackages" } else { $AiDir }
$Port = if ($env:PORT) { $env:PORT } else { '8000' }

& $PythonExe -u -m uvicorn app:app --app-dir $AiDir --host 0.0.0.0 --port $Port
exit $LASTEXITCODE
