# How to Run PowerShell Scripts

## ⚠️ Important: PowerShell Syntax

In PowerShell, you **MUST** use `.\` prefix to run scripts from the current directory.

## ✅ Correct Way

```powershell
cd mobile

# Run with .\ prefix
.\build-android.ps1
.\check-setup.ps1
.\setup-android-env.ps1
```

## ❌ Wrong Way

```powershell
# This will NOT work:
build-android.ps1
check-setup.ps1
```

## 📝 Why?

PowerShell doesn't run scripts from the current directory by default for security reasons. The `.\` tells PowerShell to look in the current directory.

## 🔧 Alternative: Use Batch Files

If you prefer, you can use the `.bat` files instead (no prefix needed):

```cmd
cd mobile
build-android.bat
```

## 🚀 Quick Reference

**PowerShell (use .\ prefix):**
```powershell
.\build-android.ps1
.\check-setup.ps1
```

**Command Prompt / Batch (no prefix needed):**
```cmd
build-android.bat
```

---

**TL;DR:** Always use `.\` before PowerShell script names! ✅
