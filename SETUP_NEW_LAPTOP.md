# Refugee Camp Water Complaint System - New Laptop Setup Guide

## Prerequisites
- Python 3.8+ installed
- Node.js 16+ installed
- Git installed

## Step 1: Clone the Project
```bash
git clone <your-repository-url>
cd Refugee-Camp-Water-Complaint-System-main
```

## Step 2: Backend Setup

### Install Python Dependencies
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Initialize Database
```bash
# Make sure you're in the backend directory with venv activated
python3 app.py
```

**IMPORTANT**: The first time you run `python3 app.py`, it will:
- Create the database tables
- Seed an admin user with credentials:
  - Email: `curiosityunlocked0@gmail.com`
  - Password: `zamzam123`

### Verify Backend is Running
```bash
curl http://localhost:5000/api/health
# Should return: {"status": "healthy"}
```

## Step 3: Frontend Setup

### Install Node Dependencies
```bash
cd frontend
npm install
```

### Start Frontend
```bash
npm run dev
```

## Step 4: Test the System

### 1. Test Admin Login
- Go to: `http://localhost:5173/admin-login`
- Use credentials:
  - Email: `curiosityunlocked0@gmail.com`
  - Password: `zamzam123`

### 2. Test User Registration
- Go to: `http://localhost:5173/signup`
- Create a new user account

### 3. Test User Login
- Go to: `http://localhost:5173/login`
- Login with your new user account

## Common Issues & Solutions

### Issue 1: "Failed to load dashboard data"
**Cause**: Database not initialized or backend not running
**Solution**: 
1. Make sure backend is running (`python3 app.py`)
2. Check if database exists: `ls backend/instance/`
3. If no database, restart backend to trigger `init_db()`

### Issue 2: "Module not found" errors
**Cause**: Python dependencies not installed
**Solution**: 
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

### Issue 3: "Port already in use"
**Cause**: Another process using port 5000 or 5173
**Solution**: 
```bash
# Kill processes on port 5000 (backend)
sudo lsof -ti:5000 | xargs kill -9

# Kill processes on port 5173 (frontend)
sudo lsof -ti:5173 | xargs kill -9
```

### Issue 4: "Permission denied" on database
**Cause**: File permissions issue
**Solution**: 
```bash
cd backend
chmod 755 instance/
chmod 644 instance/*.db
```

## Database Verification

To verify the database is properly initialized:

```bash
cd backend
source venv/bin/activate
python3 -c "
from app import app, db, User, Complaint
with app.app_context():
    print('Users:', User.query.count())
    print('Complaints:', Complaint.query.count())
    admin = User.query.filter_by(role='admin').first()
    print('Admin exists:', admin is not None)
"
```

## Environment Variables

The system uses these default configurations:
- **Backend Port**: 5000
- **Frontend Port**: 5173
- **Database**: SQLite (backend/instance/refugee_camp_system.db)
- **Email**: Gmail SMTP (configured in config.py)

## Troubleshooting Checklist

- [ ] Backend is running on port 5000
- [ ] Frontend is running on port 5173
- [ ] Database file exists in backend/instance/
- [ ] Admin user exists in database
- [ ] All Python dependencies installed
- [ ] All Node dependencies installed
- [ ] No firewall blocking ports
- [ ] Virtual environment activated

## Quick Test Commands

```bash
# Test backend health
curl http://localhost:5000/api/health

# Test admin login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "curiosityunlocked0@gmail.com", "password": "zamzam123"}'

# Test frontend
curl http://localhost:5173
```

## Support

If you still encounter issues:
1. Check the backend console for error messages
2. Check the browser console for frontend errors
3. Verify all steps in the checklist above
4. Ensure you're using the same Python and Node.js versions as the original laptop
