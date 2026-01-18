@echo off
REM Setup Android Environment Variables for Windows
REM Run this script before building Android apps

set ANDROID_SDK=%LOCALAPPDATA%\Android\Sdk

if exist "%ANDROID_SDK%" (
    echo [OK] Android SDK found at: %ANDROID_SDK%
    
    REM Set environment variables for current session
    set ANDROID_HOME=%ANDROID_SDK%
    set ANDROID_SDK_ROOT=%ANDROID_SDK%
    
    REM Add to PATH if not already there
    set "PATH=%ANDROID_SDK%\platform-tools;%ANDROID_SDK%\tools\bin;%PATH%"
    
    echo [OK] Environment variables set for this session
    echo.
    echo ANDROID_HOME: %ANDROID_HOME%
    echo ANDROID_SDK_ROOT: %ANDROID_SDK_ROOT%
    echo.
    echo To set permanently, add these to System Environment Variables:
    echo   ANDROID_HOME = %ANDROID_SDK%
    echo   ANDROID_SDK_ROOT = %ANDROID_SDK%
    echo   Add to PATH: %ANDROID_SDK%\platform-tools
    echo                %ANDROID_SDK%\tools\bin
) else (
    echo [ERROR] Android SDK not found at: %ANDROID_SDK%
    echo.
    echo Please install Android Studio or Android SDK:
    echo 1. Download Android Studio from https://developer.android.com/studio
    echo 2. Install it (it will install SDK to %ANDROID_SDK%)
    echo 3. Run this script again
)

pause
