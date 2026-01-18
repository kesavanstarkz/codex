# Build Android Development Client
# This script sets up environment and builds the app
#
# IMPORTANT: Run this script with: .\build-android.ps1
# (Note the .\ prefix - PowerShell requires this!)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Building Android Development Client" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Setup Android environment
$androidSdkPath = "$env:LOCALAPPDATA\Android\Sdk"

if (-not (Test-Path $androidSdkPath)) {
    Write-Host "[ERROR] Android SDK not found at: $androidSdkPath" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Android Studio:" -ForegroundColor Yellow
    Write-Host "1. Download from https://developer.android.com/studio" -ForegroundColor White
    Write-Host "2. Install it (it will install SDK to $androidSdkPath)" -ForegroundColor White
    Write-Host "3. Open Android Studio and install SDK components:" -ForegroundColor White
    Write-Host "   - Android SDK Platform-Tools" -ForegroundColor Gray
    Write-Host "   - Android SDK Build-Tools" -ForegroundColor Gray
    Write-Host "   - Android SDK Platform (API 33 or 34)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "OR use EAS Build (cloud build - no SDK needed):" -ForegroundColor Yellow
    Write-Host "  npm install -g eas-cli" -ForegroundColor White
    Write-Host "  eas login" -ForegroundColor White
    Write-Host "  eas build:configure" -ForegroundColor White
    Write-Host "  eas build --profile development --platform android" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[OK] Android SDK found at: $androidSdkPath" -ForegroundColor Green

# Set environment variables
$env:ANDROID_HOME = $androidSdkPath
$env:ANDROID_SDK_ROOT = $androidSdkPath

# Add to PATH
$platformTools = "$androidSdkPath\platform-tools"
$tools = "$androidSdkPath\tools"
$toolsBin = "$androidSdkPath\tools\bin"

$currentPath = $env:PATH
if ($currentPath -notlike "*$platformTools*") {
    $env:PATH = "$platformTools;$env:PATH"
}
if ($currentPath -notlike "*$toolsBin*") {
    $env:PATH = "$toolsBin;$env:PATH"
}

Write-Host "[OK] Environment variables set" -ForegroundColor Green
Write-Host "  ANDROID_HOME: $env:ANDROID_HOME" -ForegroundColor Cyan
Write-Host "  ANDROID_SDK_ROOT: $env:ANDROID_SDK_ROOT" -ForegroundColor Cyan
Write-Host ""

# Check if gradlew exists
if (-not (Test-Path "android\gradlew.bat")) {
    Write-Host "[INFO] Running prebuild..." -ForegroundColor Yellow
    npx expo prebuild --platform android
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Prebuild failed!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Android build..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Run the build
npx expo run:android

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "[ERROR] Build failed!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "The error 'path not found' usually means:" -ForegroundColor Yellow
    Write-Host "  1. Android SDK components are missing" -ForegroundColor White
    Write-Host "  2. Environment variables aren't set correctly" -ForegroundColor White
    Write-Host "  3. Java/Gradle can't find required tools" -ForegroundColor White
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "RECOMMENDED: Use EAS Build (Cloud Build)" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "No Android SDK setup needed! Builds in cloud." -ForegroundColor White
    Write-Host ""
    Write-Host "Quick commands:" -ForegroundColor Yellow
    Write-Host "  npm install -g eas-cli" -ForegroundColor White
    Write-Host "  eas login" -ForegroundColor White
    Write-Host "  eas build:configure" -ForegroundColor White
    Write-Host "  eas build --profile development --platform android" -ForegroundColor White
    Write-Host ""
    Write-Host "After build: Download APK and install on device." -ForegroundColor Gray
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "OR Diagnose Local Build Issues:" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Run this to see what's missing:" -ForegroundColor Cyan
    Write-Host "  .\diagnose-build.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "OR see BUILD_GUIDE.md for complete fix instructions." -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "[SUCCESS] Build completed!" -ForegroundColor Green
Read-Host "Press Enter to exit"
