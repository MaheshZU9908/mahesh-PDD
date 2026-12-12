$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$MobileDir = Join-Path $RepoRoot 'mobile'

# Locate JDK 21 (never use Java 25 or 27)
$jdk21Candidates = @()
if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
    $verOut = (& (Join-Path $env:JAVA_HOME 'bin\java.exe') -version 2>&1) -join "`n"
    if ($verOut -match '"(17|21)\.') {
        $jdk21Candidates += $env:JAVA_HOME
    }
}

$jdk21Candidates += (Get-ChildItem 'C:\Users\Lakshmi\.gradle\jdks' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName)
$jdk21Candidates += @(
    'C:\Program Files\Eclipse Adoptium\jdk-21',
    'C:\Program Files\Java\jdk-21',
    'C:\Program Files\Java\jdk-17'
)

$found = $jdk21Candidates | Where-Object { $_ -and (Test-Path (Join-Path $_ 'bin\java.exe')) } | Select-Object -First 1
if (-not $found) {
    Write-Error 'JDK 21 not found. Install JDK 21 or set JAVA_HOME to JDK 21.'
    exit 1
}

$env:JAVA_HOME = $found
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Write-Host "Using JAVA_HOME: $env:JAVA_HOME"

Set-Location $MobileDir
& .\gradlew.bat :app:assembleDebug --no-daemon
exit $LASTEXITCODE
