# Diagnose Build Issues
# This script checks what's missing and provides specific fixes

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Diagnosing Build Issues" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$issues = @()
$warnings = @()

# Check Android SDK
$androidSdkPath = "$env:LOCALAPPDATA\Android\Sdk"
if (Test-Path $androidSdkPath) {
    Write-Host "[OK] Android SDK found at: $androidSdkPath" -ForegroundColor Green
    
    # Check for required components
    $platformTools = "$androidSdkPath\platform-tools"
    $buildTools = Get-ChildItem "$androidSdkPath\build-tools" -ErrorAction SilentlyContinue
    $platforms = Get-ChildItem "$androidSdkPath\platforms" -ErrorAction SilentlyContinue
    
    if (-not (Test-Path $platformTools)) {
        $issues += "Android SDK Platform-Tools not found"
        Write-Host "[MISSING] Platform-Tools" -ForegroundColor Red
    } else {
        Write-Host "[OK] Platform-Tools found" -ForegroundColor Green
    }
    
    if (-not $buildTools) {
        $issues += "Android SDK Build-Tools not found"
        Write-Host "[MISSING] Build-Tools" -ForegroundColor Red
    } else {
        Write-Host "[OK] Build-Tools found: $($buildTools.Name -join ', ')" -ForegroundColor Green
    }
    
    if (-not $platforms) {
        $issues += "Android SDK Platform not found"
        Write-Host "[MISSING] Android Platform (API level)" -ForegroundColor Red
    } else {
        Write-Host "[OK] Platforms found: $($platforms.Name -join ', ')" -ForegroundColor Green
    }
} else {
    $issues += "Android SDK not installed"
    Write-Host "[MISSING] Android SDK" -ForegroundColor Red
}

Write-Host ""

# Check environment variables
if ($env:ANDROID_HOME) {
    Write-Host "[OK] ANDROID_HOME is set: $env:ANDROID_HOME" -ForegroundColor Green
} else {
    $warnings += "ANDROID_HOME not set (will be set by build script)"
    Write-Host "[WARNING] ANDROID_HOME not set" -ForegroundColor Yellow
}

Write-Host ""

# Check Java
try {
    $javaVersion = java -version 2>&1 | Select-Object -First 1
    Write-Host "[OK] Java found: $javaVersion" -ForegroundColor Green
} catch {
    $issues += "Java not found in PATH"
    Write-Host "[MISSING] Java" -ForegroundColor Red
}

Write-Host ""

# Check gradlew
if (Test-Path "android\gradlew.bat") {
    Write-Host "[OK] gradlew.bat exists" -ForegroundColor Green
} else {
    $warnings += "gradlew.bat not found (will be created by prebuild)"
    Write-Host "[WARNING] gradlew.bat not found" -ForegroundColor Yellow
}

Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($issues.Count -eq 0) {
    Write-Host "[SUCCESS] All required components found!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Try building again:" -ForegroundColor Cyan
    Write-Host "  .\build-android.ps1" -ForegroundColor White
} else {
    Write-Host "[ISSUES FOUND] $($issues.Count) critical issue(s):" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "  - $issue" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "RECOMMENDED: Use EAS Build" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "EAS Build doesn't require local Android SDK setup!" -ForegroundColor White
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor Cyan
    Write-Host "  npm install -g eas-cli" -ForegroundColor White
    Write-Host "  eas login" -ForegroundColor White
    Write-Host "  eas build:configure" -ForegroundColor White
    Write-Host "  eas build --profile development --platform android" -ForegroundColor White
    Write-Host ""
    Write-Host "OR fix local setup:" -ForegroundColor Yellow
    Write-Host "1. Install Android Studio from https://developer.android.com/studio" -ForegroundColor White
    Write-Host "2. Open Android Studio → Tools → SDK Manager" -ForegroundColor White
    Write-Host "3. Install:" -ForegroundColor White
    Write-Host "   - Android SDK Platform-Tools" -ForegroundColor Gray
    Write-Host "   - Android SDK Build-Tools (latest)" -ForegroundColor Gray
    Write-Host "   - Android SDK Platform (API 33 or 34)" -ForegroundColor Gray
    Write-Host "4. Set ANDROID_HOME permanently (see BUILD_GUIDE.md)" -ForegroundColor White
}

if ($warnings.Count -gt 0) {
    Write-Host ""
    Write-Host "[WARNINGS] $($warnings.Count) warning(s):" -ForegroundColor Yellow
    foreach ($warning in $warnings) {
        Write-Host "  - $warning" -ForegroundColor Yellow
    }
}

Write-Host ""
