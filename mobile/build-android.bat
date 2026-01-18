@echo off
setlocal enabledelayedexpansion
echo ========================================
echo Building Android Development Client
echo ========================================
echo.

REM Setup Android environment variables in this script
set ANDROID_SDK=%LOCALAPPDATA%\Android\Sdk

if not exist "%ANDROID_SDK%" (
    echo [ERROR] Android SDK not found at: %ANDROID_SDK%
    echo.
    echo Please install Android Studio from https://developer.android.com/studio
    echo.
    pause
    exit /b 1
)

echo [OK] Android SDK found at: %ANDROID_SDK%
set ANDROID_HOME=%ANDROID_SDK%
set ANDROID_SDK_ROOT=%ANDROID_SDK%

REM Add Android SDK tools to PATH
set "PATH=%ANDROID_SDK%\platform-tools;%ANDROID_SDK%\tools;%ANDROID_SDK%\tools\bin;%PATH%"

echo [OK] Environment variables set:
echo   ANDROID_HOME=%ANDROID_HOME%
echo   ANDROID_SDK_ROOT=%ANDROID_SDK_ROOT%
echo.

REM Check if gradlew exists
if not exist "android\gradlew.bat" (
    echo [WARNING] gradlew.bat not found. Running prebuild...
    call npx expo prebuild --platform android
    if errorlevel 1 (
        echo [ERROR] Prebuild failed!
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo Starting Android build...
echo ========================================
echo.

REM Try to run gradlew directly first to see actual error
echo [INFO] Attempting to build...
echo.

REM Run the build with environment variables set
npx expo run:android

if errorlevel 1 (
    echo.
    echo ========================================
    echo [ERROR] Build failed!
    echo ========================================
    echo.
    echo The error "path not found" usually means:
    echo   1. Android SDK components are missing
    echo   2. Environment variables aren't set correctly
    echo   3. Java/Gradle can't find required tools
    echo.
    echo ========================================
    echo RECOMMENDED: Use EAS Build (Cloud Build)
    echo ========================================
    echo No Android SDK setup needed! Builds in cloud.
    echo.
    echo Quick commands:
    echo   npm install -g eas-cli
    echo   eas login
    echo   eas build:configure
    echo   eas build --profile development --platform android
    echo.
    echo After build: Download APK and install on device.
    echo.
    echo ========================================
    echo OR Diagnose Local Build Issues:
    echo ========================================
    echo Run this to see what's missing:
    echo   powershell -ExecutionPolicy Bypass -File diagnose-build.ps1
    echo.
    echo OR Fix manually:
    echo 1. Install Android Studio: https://developer.android.com/studio
    echo 2. Open Android Studio ^> Tools ^> SDK Manager
    echo 3. Install required components (see BUILD_GUIDE.md)
    echo 4. Set ANDROID_HOME permanently
    echo 5. Restart terminal and try again
    echo.
    echo See BUILD_GUIDE.md for complete instructions.
    echo.
    pause
    exit /b 1
)

pause
