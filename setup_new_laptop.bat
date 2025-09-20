@echo off
chcp 65001 >nul
echo 🚀 Refugee Camp Water Complaint System - New Laptop Setup
echo ========================================================

REM Check if we're in the right directory
if not exist "backend\app.py" (
    echo ❌ Error: Please run this script from the project root directory
    echo    Current directory: %CD%
    echo    Expected files: backend\app.py, frontend\package.json
    pause
    exit /b 1
)

echo ✅ Project structure verified

REM Step 1: Backend Setup
echo.
echo 🔧 Setting up Backend...
cd backend

REM Check if Python 3 is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Error: Python is not installed or not in PATH
    echo    Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo ✅ Python found: 
python --version

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔌 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo 📥 Installing Python dependencies...
pip install -r requirements.txt

REM Check if database exists
if not exist "instance\refugee_camp_system.db" (
    echo 🗄️  Database not found. Will be created on first run.
) else (
    echo ✅ Database found
)

REM Go back to root
cd ..

REM Step 2: Frontend Setup
echo.
echo 🎨 Setting up Frontend...
cd frontend

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Error: Node.js is not installed or not in PATH
    echo    Please install Node.js 16+ and try again
    pause
    exit /b 1
)

echo ✅ Node.js found: 
node --version

REM Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Error: npm is not installed or not in PATH
    echo    Please install npm and try again
    pause
    exit /b 1
)

echo ✅ npm found: 
npm --version

REM Install Node dependencies
echo 📥 Installing Node dependencies...
npm install

REM Go back to root
cd ..

REM Step 3: Final Instructions
echo.
echo 🎉 Setup Complete!
echo ==================
echo.
echo Next steps:
echo 1. Start the backend:
echo    cd backend ^&^& venv\Scripts\activate.bat ^&^& python app.py
echo.
echo 2. In a new command prompt, start the frontend:
echo    cd frontend ^&^& npm run dev
echo.
echo 3. Test the system:
echo    - Backend: http://localhost:5000
echo    - Frontend: http://localhost:5173
echo    - Admin login: curiosityunlocked0@gmail.com / zamzam123
echo.
echo 📚 For detailed instructions, see SETUP_NEW_LAPTOP.md
echo 🆘 If you encounter issues, check the troubleshooting section in the guide
echo.
pause
