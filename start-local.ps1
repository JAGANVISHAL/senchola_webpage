param(
    [switch]$SkipFrontend
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Get-JavaMajorVersion {
    param([string]$JavaExe)
    if (-not $JavaExe -or -not (Test-Path $JavaExe)) { return 0 }
    try {
        $prev = $ErrorActionPreference; $ErrorActionPreference = "Continue"; $out = & $JavaExe -version 2>&1 | Out-String; $ErrorActionPreference = $prev
        if ($out -match 'version\s+"(\d+)(?:\.(\d+))?') {
            $major = [int]$Matches[1]
            if ($major -eq 1 -and $Matches[2]) { return [int]$Matches[2] }
            return $major
        }
    } catch {}
    return 0
}

function Resolve-Java17Plus {
    $candidates = New-Object System.Collections.Generic.List[string]
    if ($env:JAVA_HOME) {
        $candidates.Add((Join-Path $env:JAVA_HOME "bin\java.exe"))
    }
    $pathJava = Get-Command java -ErrorAction SilentlyContinue
    if ($pathJava -and $pathJava.Source) {
        $candidates.Add($pathJava.Source)
    }

    $searchRoots = @(
        "C:\Program Files\Eclipse Adoptium",
        "C:\Program Files\Java",
        "C:\Program Files\Microsoft",
        "C:\Program Files\Zulu",
        "C:\Program Files\BellSoft",
        "C:\Program Files\Amazon Corretto",
        (Join-Path $env:USERPROFILE ".jdks")
    )
    foreach ($dir in $searchRoots) {
        if (Test-Path $dir) {
            Get-ChildItem -Path $dir -Directory -ErrorAction SilentlyContinue | ForEach-Object {
                $candidates.Add((Join-Path $_.FullName "bin\java.exe"))
            }
        }
    }

    $p2Plugins = Join-Path $env:USERPROFILE ".p2\pool\plugins"
    if (Test-Path $p2Plugins) {
        Get-ChildItem -Path $p2Plugins -Directory -Filter "org.eclipse.justj*" -ErrorAction SilentlyContinue | ForEach-Object {
            $candidates.Add((Join-Path $_.FullName "jre\bin\java.exe"))
        }
    }
    $jetbrainsDir = "C:\Program Files\JetBrains"
    if (Test-Path $jetbrainsDir) {
        Get-ChildItem -Path $jetbrainsDir -Directory -ErrorAction SilentlyContinue | ForEach-Object {
            $candidates.Add((Join-Path $_.FullName "jbr\bin\java.exe"))
        }
    }
    $vscodeExtDir = Join-Path $env:USERPROFILE ".vscode\extensions"
    if (Test-Path $vscodeExtDir) {
        Get-ChildItem -Path $vscodeExtDir -Filter "java.exe" -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
            $candidates.Add($_.FullName)
        }
    }

    $valid = @()
    $seen = @{}
    foreach ($cand in $candidates) {
        if (-not $cand -or $seen.ContainsKey($cand)) { continue }
        $seen[$cand] = $true
        $major = Get-JavaMajorVersion -JavaExe $cand
        if ($major -ge 17) {
            # Prefer LTS/tested runtimes (17, 21, 23) before newer preview/major versions
            $rank = switch ($major) {
                17 { 0 }
                21 { 1 }
                23 { 2 }
                default { 10 + $major }
            }
            $valid += [PSCustomObject]@{ Exe = $cand; Major = $major; Rank = $rank }
        }
    }

    if ($valid.Count -eq 0) {
        return $null
    }
    return ($valid | Sort-Object Rank | Select-Object -First 1)
}

$javaInfo = Resolve-Java17Plus
if (-not $javaInfo) {
    Write-Error "Java 17+ runtime not found. Install JDK 17+ (e.g., Eclipse Temurin 17/21) or set JAVA_HOME to a valid JDK 17+ directory."
    exit 1
}

$javaExe = $javaInfo.Exe
$javaBinDir = Split-Path -Parent $javaExe
$env:JAVA_HOME = Split-Path -Parent $javaBinDir
$env:PATH = "$javaBinDir;$env:PATH"
Write-Host "Using Java $($javaInfo.Major): $javaExe" -ForegroundColor DarkCyan

# Load .env configuration if present
$envFile = Join-Path $root ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if (-not $line -or $line.StartsWith("#")) { return }
        $idx = $line.IndexOf("=")
        if ($idx -gt 0) {
            $k = $line.Substring(0, $idx).Trim()
            $v = $line.Substring($idx + 1).Trim()
            [Environment]::SetEnvironmentVariable($k, $v, "Process")
        }
    }
}

$env:DATA_DIR = (Join-Path $root "data")
$env:UPLOAD_DIR = (Join-Path $root "uploads")

Write-Host "Starting Senchola Full-Stack Microservices..." -ForegroundColor Cyan

$discoveryJar = Get-ChildItem "$root\backend\discovery-service\target\*.jar" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
$contentJar   = Get-ChildItem "$root\backend\content-service\target\*.jar" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
$inquiryJar   = Get-ChildItem "$root\backend\inquiry-service\target\*.jar" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
$adminWar     = Get-ChildItem "$root\backend\admin-jsp-service\target\*.war" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
$gatewayJar   = Get-ChildItem "$root\backend\api-gateway\target\*.jar" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1

if (-not ($discoveryJar -and $contentJar -and $inquiryJar -and $adminWar -and $gatewayJar)) {
    Write-Error "Backend artifacts not found. Run 'cd backend; .\mvnw.cmd package' first."
    exit 1
}

foreach ($port in @(8761, 8081, 8082, 8083, 8080)) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
        Write-Warning "Port $port is already in use on this machine! Stop the existing process on $port if a service fails to start."
    }
}

$escapedJava = $javaExe.Replace("'", "''")
function Start-ServiceWindow {
    param([string]$ArtifactPath)
    $escapedArtifact = $ArtifactPath.Replace("'", "''")
    Start-Process powershell -WorkingDirectory $root -ArgumentList "-NoExit", "-Command", "& '$escapedJava' -jar '$escapedArtifact'"
}

Start-ServiceWindow -ArtifactPath $discoveryJar.FullName
Write-Host "Waiting for Eureka Discovery (:8761)..."
$eurekaUp = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    try {
        $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8761/actuator/health" -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) { $eurekaUp = $true; break }
    } catch {}
}
if (-not $eurekaUp) {
    Write-Warning "Eureka Discovery (:8761) did not report healthy within 30s; continuing launch anyway."
}

Start-ServiceWindow -ArtifactPath $contentJar.FullName
Start-ServiceWindow -ArtifactPath $inquiryJar.FullName
Start-ServiceWindow -ArtifactPath $adminWar.FullName
Start-ServiceWindow -ArtifactPath $gatewayJar.FullName

if (-not $SkipFrontend) {
    if (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue) {
        Write-Warning "Port 5173 is already listening; skipping duplicate frontend launch. Verify it is serving Senchola (or use -SkipFrontend)."
    } else {
        $escapedFrontend = (Join-Path $root "frontend").Replace("'", "''")
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$escapedFrontend'; npm run dev"
    }
}

Write-Host "Waiting for API Gateway (:8080) to route JSP Admin Portal..."
$adminReady = $false
for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep -Seconds 1
    try {
        $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8080/jsp/login" -UseBasicParsing -TimeoutSec 5
        if ($resp.StatusCode -eq 200) { $adminReady = $true; break }
    } catch {}
}

if ($adminReady) {
    Write-Host "All services ready! Frontend: http://localhost:5173 | Gateway: http://localhost:8080 | JSP Admin: http://localhost:8080/jsp/admin/dashboard" -ForegroundColor Green
} else {
    Write-Warning "Services launched, but Gateway (:8080/jsp/login) was not ready within 60s. Check the service terminal windows for details."
}

