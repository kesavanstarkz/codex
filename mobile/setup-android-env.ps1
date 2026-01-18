# Setup Android Environment Variables for Windows
# Run this script before building Android apps

$androidSdkPath = "$env:LOCALAPPDATA\Android\Sdk"

if (Test-Path $androidSdkPath) {
    Write-Host "[OK] Android SDK found at: $androidSdkPath" -ForegroundColor Green
    
    # Set environment variables for current session
    $env:ANDROID_HOME = $androidSdkPath
    $env:ANDROID_SDK_ROOT = $androidSdkPath
    
    # Add to PATH if not already there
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
    
    Write-Host "[OK] Environment variables set for this session" -ForegroundColor Green
    Write-Host ""
    Write-Host "ANDROID_HOME: $env:ANDROID_HOME" -ForegroundColor Cyan
    Write-Host "ANDROID_SDK_ROOT: $env:ANDROID_SDK_ROOT" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To set permanently, run as Administrator:" -ForegroundColor Yellow
    Write-Host '[System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "'"$androidSdkPath"'", "Machine")' -ForegroundColor Gray
    Write-Host '[System.Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", "'"$androidSdkPath"'", "Machine")' -ForegroundColor Gray
} else {
    Write-Host "[ERROR] Android SDK not found at: $androidSdkPath" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Android Studio or Android SDK:" -ForegroundColor Yellow
    Write-Host "1. Download Android Studio from https://developer.android.com/studio" -ForegroundColor White
    Write-Host "2. Install it (it will install SDK to $androidSdkPath)" -ForegroundColor White
    Write-Host "3. Run this script again" -ForegroundColor White
}
