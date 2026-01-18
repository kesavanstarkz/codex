# Check Android Build Setup
# This script verifies if everything is set up correctly

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Android Build Setup Checker" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check Android SDK
$androidSdkPath = "$env:LOCALAPPDATA\Android\Sdk"
if (Test-Path $androidSdkPath) {
    Write-Host "[OK] Android SDK found at: $androidSdkPath" -ForegroundColor Green
} else {
    Write-Host "[MISSING] Android SDK not found at: $androidSdkPath" -ForegroundColor Red
    Write-Host "  Install Android Studio from https://developer.android.com/studio" -ForegroundColor Yellow
    $allGood = $false
}

# Check ANDROID_HOME
if ($env:ANDROID_HOME) {
    Write-Host "[OK] ANDROID_HOME is set: $env:ANDROID_HOME" -ForegroundColor Green
} else {
    Write-Host "[MISSING] ANDROID_HOME environment variable not set" -ForegroundColor Red
    Write-Host "  Run: setup-android-env.bat or set it permanently" -ForegroundColor Yellow
    $allGood = $false
}

# Check Java
try {
    $javaVersion = java -version 2>&1 | Select-Object -First 1
    Write-Host "[OK] Java is installed: $javaVersion" -ForegroundColor Green
} catch {
    Write-Host "[MISSING] Java is not installed or not in PATH" -ForegroundColor Red
    Write-Host "  Install Java JDK from https://adoptium.net/" -ForegroundColor Yellow
    $allGood = $false
}

# Check if we're in mobile directory
if (Test-Path "package.json") {
    Write-Host "[OK] In mobile project directory" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Not in mobile directory. Run this from the mobile folder!" -ForegroundColor Red
    $allGood = $false
}

# Check if android folder exists
if (Test-Path "android") {
    Write-Host "[OK] Android native folder exists" -ForegroundColor Green
} else {
    Write-Host "[INFO] Android folder not found. Will be created during prebuild." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "[SUCCESS] Setup looks good! You can try building now." -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  .\build-android.ps1" -ForegroundColor White
    Write-Host "  OR" -ForegroundColor Gray
    Write-Host "  build-android.bat" -ForegroundColor White
} else {
    Write-Host "[ISSUES FOUND] Please fix the issues above." -ForegroundColor Red
    Write-Host ""
    Write-Host "OR use EAS Build (no local setup needed):" -ForegroundColor Yellow
    Write-Host "  npm install -g eas-cli" -ForegroundColor White
    Write-Host "  eas login" -ForegroundColor White
    Write-Host "  eas build:configure" -ForegroundColor White
    Write-Host "  eas build --profile development --platform android" -ForegroundColor White
    Write-Host ""
    Write-Host "See BUILD_GUIDE.md for detailed instructions." -ForegroundColor Cyan
}

Write-Host ""
