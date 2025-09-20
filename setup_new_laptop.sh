#!/bin/bash

echo "🚀 Refugee Camp Water Complaint System - New Laptop Setup"
echo "========================================================"

# Check if we're in the right directory
if [ ! -f "backend/app.py" ] || [ ! -f "frontend/package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    echo "   Current directory: $(pwd)"
    echo "   Expected files: backend/app.py, frontend/package.json"
    exit 1
fi

echo "✅ Project structure verified"

# Step 1: Backend Setup
echo ""
echo "🔧 Setting up Backend..."
cd backend

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed or not in PATH"
    echo "   Please install Python 3.8+ and try again"
    exit 1
fi

echo "✅ Python 3 found: $(python3 --version)"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source venv/bin/activate

# Install Python dependencies
echo "📥 Installing Python dependencies..."
pip install -r requirements.txt

# Check if database exists
if [ ! -f "instance/refugee_camp_system.db" ]; then
    echo "🗄️  Database not found. Will be created on first run."
else
    echo "✅ Database found"
fi

# Go back to root
cd ..

# Step 2: Frontend Setup
echo ""
echo "🎨 Setting up Frontend..."
cd frontend

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js is not installed or not in PATH"
    echo "   Please install Node.js 16+ and try again"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm is not installed or not in PATH"
    echo "   Please install npm and try again"
    exit 1
fi

echo "✅ npm found: $(npm --version)"

# Install Node dependencies
echo "📥 Installing Node dependencies..."
npm install

# Go back to root
cd ..

# Step 3: Final Instructions
echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Start the backend:"
echo "   cd backend && source venv/bin/activate && python3 app.py"
echo ""
echo "2. In a new terminal, start the frontend:"
echo "   cd frontend && npm run dev"
echo ""
echo "3. Test the system:"
echo "   - Backend: http://localhost:5000"
echo "   - Frontend: http://localhost:5173"
echo "   - Admin login: curiosityunlocked0@gmail.com / zamzam123"
echo ""
echo "📚 For detailed instructions, see SETUP_NEW_LAPTOP.md"
echo "🆘 If you encounter issues, check the troubleshooting section in the guide"
