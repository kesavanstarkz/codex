#!/usr/bin/env python3
"""
Verification script to check if all dependencies are installed correctly
"""
import sys
import importlib

def check_package(package_name, import_name=None):
    """Check if a package is installed"""
    if import_name is None:
        import_name = package_name
    
    try:
        importlib.import_module(import_name)
        print(f"✅ {package_name}")
        return True
    except ImportError:
        print(f"❌ {package_name} - NOT INSTALLED")
        return False

def main():
    print("=" * 50)
    print("Healthcare Platform - Dependency Check")
    print("=" * 50)
    print()
    
    packages = [
        ("fastapi", "fastapi"),
        ("uvicorn", "uvicorn"),
        ("pymongo", "pymongo"),
        ("motor", "motor"),
        ("pytesseract", "pytesseract"),
        ("opencv-python", "cv2"),
        ("pillow", "PIL"),
        ("numpy", "numpy"),
        ("pydantic", "pydantic"),
        ("python-jose", "jose"),
        ("passlib", "passlib"),
        ("apscheduler", "apscheduler"),
    ]
    
    print("Checking Python packages...")
    print()
    
    all_ok = True
    for package, import_name in packages:
        if not check_package(package, import_name):
            all_ok = False
    
    print()
    print("=" * 50)
    
    if all_ok:
        print("✅ All dependencies are installed!")
        print()
        print("Next steps:")
        print("1. Make sure MongoDB is running")
        print("2. Create backend/.env file with MongoDB URL")
        print("3. Start backend: python main.py")
        return 0
    else:
        print("❌ Some dependencies are missing!")
        print()
        print("Install missing packages:")
        print("pip install -r requirements.txt")
        return 1

if __name__ == "__main__":
    sys.exit(main())
