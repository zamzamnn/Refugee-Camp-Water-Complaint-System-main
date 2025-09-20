#!/usr/bin/env python3
"""
Diagnostic script for Refugee Camp Water Complaint System
Run this to identify common setup issues on new laptops
"""

import os
import sys
import subprocess
import sqlite3
from pathlib import Path

def print_header(title):
    print(f"\n{'='*60}")
    print(f"🔍 {title}")
    print(f"{'='*60}")

def print_section(title):
    print(f"\n📋 {title}")
    print("-" * 40)

def check_python():
    print_section("Python Environment")
    
    # Check Python version
    try:
        version = sys.version_info
        print(f"✅ Python Version: {version.major}.{version.minor}.{version.micro}")
        
        if version.major < 3 or (version.major == 3 and version.minor < 8):
            print("❌ Warning: Python 3.8+ required")
        else:
            print("✅ Python version is compatible")
    except Exception as e:
        print(f"❌ Error checking Python version: {e}")
    
    # Check virtual environment
    if hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix):
        print("✅ Virtual environment is active")
    else:
        print("❌ Virtual environment is NOT active")
        print("   Run: cd backend && source venv/bin/activate")

def check_dependencies():
    print_section("Python Dependencies")
    
    required_packages = [
        'flask', 'flask_cors', 'flask_mail', 'flask_sqlalchemy',
        'werkzeug', 'bcrypt', 'pillow', 'python-dotenv', 'pyjwt'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ {package}")
        except ImportError:
            print(f"❌ {package} - MISSING")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\n⚠️  Missing packages: {', '.join(missing_packages)}")
        print("   Run: pip install -r requirements.txt")
    else:
        print("\n✅ All required packages are installed")

def check_database():
    print_section("Database Status")
    
    db_path = Path("backend/instance/refugee_camp_system.db")
    
    if not db_path.exists():
        print("❌ Database file not found")
        print("   Expected: backend/instance/refugee_camp_system.db")
        print("   Solution: Run the backend to initialize the database")
        return
    
    print(f"✅ Database file exists: {db_path}")
    
    # Check database size
    size_mb = db_path.stat().st_size / (1024 * 1024)
    print(f"   Size: {size_mb:.2f} MB")
    
    # Try to connect and check tables
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        print(f"   Tables found: {len(tables)}")
        for table in tables:
            print(f"     - {table[0]}")
        
        # Check if admin user exists
        cursor.execute("SELECT COUNT(*) FROM users WHERE role='admin';")
        admin_count = cursor.fetchone()[0]
        
        if admin_count > 0:
            print("✅ Admin user exists in database")
        else:
            print("❌ No admin user found in database")
            print("   Solution: Restart backend to trigger init_db()")
        
        conn.close()
        
    except Exception as e:
        print(f"❌ Error accessing database: {e}")

def check_backend():
    print_section("Backend Status")
    
    # Check if backend is running
    try:
        import requests
        response = requests.get("http://localhost:5000/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend is running on port 5000")
        else:
            print(f"⚠️  Backend responded with status: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Backend is NOT running on port 5000")
        print("   Solution: cd backend && source venv/bin/activate && python app.py")
    except ImportError:
        print("⚠️  requests module not available - cannot check backend status")
    except Exception as e:
        print(f"⚠️  Error checking backend: {e}")

def check_frontend():
    print_section("Frontend Status")
    
    # Check if frontend is running
    try:
        import requests
        response = requests.get("http://localhost:5173", timeout=5)
        if response.status_code == 200:
            print("✅ Frontend is running on port 5173")
        else:
            print(f"⚠️  Frontend responded with status: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Frontend is NOT running on port 5173")
        print("   Solution: cd frontend && npm run dev")
    except ImportError:
        print("⚠️  requests module not available - cannot check frontend status")
    except Exception as e:
        print(f"⚠️  Error checking frontend: {e}")

def check_file_structure():
    print_section("Project Structure")
    
    required_files = [
        "backend/app.py",
        "backend/models.py", 
        "backend/config.py",
        "backend/requirements.txt",
        "frontend/package.json",
        "frontend/src/App.jsx"
    ]
    
    missing_files = []
    
    for file_path in required_files:
        if Path(file_path).exists():
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING")
            missing_files.append(file_path)
    
    if missing_files:
        print(f"\n⚠️  Missing files: {', '.join(missing_files)}")
        print("   This suggests the project was not cloned completely")
    else:
        print("\n✅ All required project files are present")

def check_ports():
    print_section("Port Availability")
    
    import socket
    
    ports_to_check = [5000, 5173]
    
    for port in ports_to_check:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        result = sock.connect_ex(('localhost', port))
        sock.close()
        
        if result == 0:
            print(f"⚠️  Port {port} is in use")
            if port == 5000:
                print("   This might be the backend or another service")
            elif port == 5173:
                print("   This might be the frontend or another service")
        else:
            print(f"✅ Port {port} is available")

def main():
    print_header("Refugee Camp Water Complaint System - Diagnostic Report")
    
    check_file_structure()
    check_python()
    check_dependencies()
    check_database()
    check_ports()
    check_backend()
    check_frontend()
    
    print_header("Diagnostic Complete")
    print("\n📚 For detailed setup instructions, see SETUP_NEW_LAPTOP.md")
    print("🆘 If you need help, check the troubleshooting section in the guide")
    
    # Summary of common issues
    print("\n🔍 Common Issues Summary:")
    print("1. Virtual environment not activated")
    print("2. Dependencies not installed")
    print("3. Database not initialized")
    print("4. Backend/Frontend not running")
    print("5. Port conflicts")

if __name__ == "__main__":
    main()
