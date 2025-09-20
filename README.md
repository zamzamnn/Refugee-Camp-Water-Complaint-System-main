# Refugee Camp Water Complaint System

A full-stack web application designed to help refugee camps manage water-related complaints efficiently and transparently. The system provides a digital platform where refugees can report water issues and track their resolution, while administrators can manage and resolve complaints effectively.

## 🎯 Project Overview

This system addresses the critical need for clean water access in refugee camps by providing:
- **Transparent complaint reporting** for refugees
- **Efficient complaint management** for administrators
- **Real-time tracking** of complaint status
- **Photo evidence upload** for better issue documentation
- **Email-based password reset** for user security

## 🏗️ Architecture

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React Hooks

### Backend
- **Framework**: Flask 3.0
- **Database**: SQLite3
- **Authentication**: JWT (Flask-JWT-Extended)
- **Email Service**: Gmail SMTP
- **File Upload**: Werkzeug
- **Password Hashing**: bcrypt

## 🚀 Features

### 🔑 Authentication & User Management
- **Role-based access**: Refugee and Admin roles
- **Secure registration** for refugees
- **Admin login** with seeded credentials
- **JWT-based authentication**
- **Email-based password reset** with 7-digit codes
- **Profile management** and password changes

### 💧 Complaint Management
- **Submit complaints** with detailed information
- **Photo evidence upload** (optional)
- **Real-time status tracking**
- **Admin complaint resolution** workflow
- **Complaint history** and analytics

### 📊 Dashboard Features
- **Refugee Dashboard**: Personal complaint tracking
- **Admin Dashboard**: System-wide complaint management
- **Real-time statistics** and analytics
- **User management** (admin only)

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8 or higher
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Flask server**
   ```bash
   python app.py
   ```

The backend will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

The frontend will start on `http://localhost:5173`

## 🔧 Configuration

### Backend Configuration
The backend uses the following default configuration:
- **Email**: curiosityunlocked0@gmail.com (Gmail SMTP)
- **Admin Login**: curiosityunlocked0@gmail.com / zamzam123
- **Database**: SQLite (auto-created)

### Environment Variables
Create a `.env` file in the backend directory for production:
```env
FLASK_ENV=production
SECRET_KEY=your-super-secret-key
JWT_SECRET_KEY=your-jwt-secret-key
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

## 📱 Usage

### For Refugees
1. **Register** an account with your details
2. **Login** to access your dashboard
3. **Submit complaints** with photos and descriptions
4. **Track complaint status** in real-time
5. **Update profile** and change password

### For Administrators
1. **Login** with admin credentials
2. **View all complaints** in the system
3. **Resolve complaints** with detailed notes
4. **Manage refugee users**
5. **Monitor system statistics**

## 🗄️ Database Schema

### Users Table
- `id` (Primary Key)
- `name` (String)
- `email` (String, Unique)
- `password_hash` (String)
- `camp_block` (String)
- `role` (String: 'refugee' or 'admin')
- `created_at` (DateTime)
- `updated_at` (DateTime)

### Complaints Table
- `id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `title` (String)
- `description` (Text)
- `water_issue_type` (String)
- `camp_block` (String)
- `photo_url` (String, Optional)
- `status` (String: 'pending', 'in_progress', 'resolved')
- `assigned_staff` (String)
- `resolution_notes` (Text)
- `created_at` (DateTime)
- `updated_at` (DateTime)
- `resolved_at` (DateTime)

### Password Resets Table
- `id` (Primary Key)
- `email` (String)
- `reset_code` (String)
- `created_at` (DateTime)
- `used` (Boolean)

## 🔒 Security Features

- **Password Hashing**: bcrypt for secure password storage
- **JWT Authentication**: Stateless authentication with token expiration
- **Role-based Access Control**: Different permissions for refugees and admins
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: Restricted file types and size limits
- **CORS Protection**: Cross-origin resource sharing configuration

## 📧 Email Service

The system uses Gmail SMTP for:
- **Password reset codes** (7-digit codes)
- **Email notifications** (future feature)

### Email Configuration
- **SMTP Server**: smtp.gmail.com
- **Port**: 587
- **Security**: TLS
- **Reset Code Expiry**: 10 minutes

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Support**: Automatic theme switching
- **Smooth Animations**: Framer Motion for enhanced UX
- **Loading States**: Visual feedback for all operations
- **Error Handling**: User-friendly error messages
- **Accessibility**: WCAG compliant design

## 🧪 Testing

### Backend Testing
```bash
cd backend
python -m pytest tests/
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set up a production server (Ubuntu recommended)
2. Install Python and required packages
3. Configure environment variables
4. Set up reverse proxy (nginx)
5. Use WSGI server (gunicorn)
6. Configure SSL certificates

### Frontend Deployment
1. Build the production version:
   ```bash
   npm run build
   ```
2. Deploy to a static hosting service (Netlify, Vercel, etc.)
3. Configure environment variables for API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **React Team** for the amazing frontend framework
- **Flask Team** for the lightweight Python web framework
- **Tailwind CSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations
- **Lucide** for beautiful icons

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation in the `/docs` folder

## 🔄 Version History

- **v1.0.0** - Initial MVP release
  - Basic authentication system
  - Complaint submission and management
  - Admin dashboard
  - Email password reset

---

**Built with ❤️ for refugee communities worldwide**