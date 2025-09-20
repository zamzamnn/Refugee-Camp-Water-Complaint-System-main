# Refugee Camp Water Complaint System - Backend

Flask backend API for the Refugee Camp Water Complaint System.

## Features

- **Authentication System**: JWT-based authentication with role-based access
- **User Management**: Refugee registration, admin login, profile management
- **Complaint Management**: Submit, view, and resolve water complaints
- **Email Service**: Password reset via email with 7-digit codes
- **File Upload**: Photo upload for complaint evidence
- **Dashboard Stats**: Real-time statistics for both refugees and admins

## Tech Stack

- **Framework**: Flask 3.0
- **Database**: SQLite3
- **Authentication**: JWT (Flask-JWT-Extended)
- **Email**: Gmail SMTP (Flask-Mail)
- **File Upload**: Werkzeug
- **Password Hashing**: bcrypt
- **CORS**: Flask-CORS

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Environment Configuration

The application uses the following configuration:
- **Email**: curiosityunlocked0@gmail.com (Gmail SMTP)
- **Admin Login**: curiosityunlocked0@gmail.com / zamzam123
- **Database**: SQLite (auto-created)

### 3. Run the Application

```bash
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication

#### Register Refugee
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "camp_block": "Block A"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Forgot Password
```
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Verify Reset Code
```
POST /api/auth/verify-reset-code
Content-Type: application/json

{
  "email": "john@example.com",
  "reset_code": "1234567"
}
```

#### Reset Password
```
POST /api/auth/reset-password
Content-Type: application/json

{
  "email": "john@example.com",
  "reset_code": "1234567",
  "new_password": "newpassword123"
}
```

### Complaints

#### Submit Complaint
```
POST /api/complaints
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

{
  "title": "No Water Supply",
  "description": "No water in Block A for 2 days",
  "water_issue_type": "No Water Supply",
  "camp_block": "Block A",
  "photo": <file> (optional)
}
```

#### Get Complaints
```
GET /api/complaints
Authorization: Bearer <jwt_token>
```

#### Get Single Complaint
```
GET /api/complaints/<complaint_id>
Authorization: Bearer <jwt_token>
```

#### Resolve Complaint (Admin Only)
```
PUT /api/complaints/<complaint_id>/resolve
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "resolution_notes": "Water supply restored. Issue was due to pipe blockage."
}
```

### User Management

#### Get Profile
```
GET /api/users/profile
Authorization: Bearer <jwt_token>
```

#### Update Profile
```
PUT /api/users/profile
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "John Updated",
  "camp_block": "Block B"
}
```

#### Change Password
```
PUT /api/users/change-password
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "current_password": "oldpassword",
  "new_password": "newpassword123"
}
```

#### Get All Users (Admin Only)
```
GET /api/users
Authorization: Bearer <jwt_token>
```

### Dashboard

#### Get Dashboard Stats
```
GET /api/dashboard/stats
Authorization: Bearer <jwt_token>
```

## Database Schema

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

## Security Features

- **Password Hashing**: bcrypt for secure password storage
- **JWT Authentication**: Stateless authentication with token expiration
- **Role-based Access**: Different permissions for refugees and admins
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: Restricted file types and size limits

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

Error responses include a descriptive message:
```json
{
  "error": "Error description"
}
```

## File Upload

- **Supported Formats**: PNG, JPG, JPEG, GIF
- **Max Size**: 16MB
- **Storage**: Local `uploads/` directory
- **URL Format**: `/uploads/<filename>`

## Development

### Adding New Endpoints

1. Add route decorator to `app.py`
2. Implement the function with proper error handling
3. Add JWT protection if needed
4. Test with appropriate HTTP client

### Database Changes

1. Modify models in `models.py`
2. Run database migrations (if using Flask-Migrate)
3. Update API responses accordingly

## Production Deployment

For production deployment:

1. Change secret keys in `config.py`
2. Use environment variables for sensitive data
3. Set up proper database (PostgreSQL recommended)
4. Configure reverse proxy (nginx)
5. Use WSGI server (gunicorn)
6. Set up SSL certificates
7. Configure proper logging
