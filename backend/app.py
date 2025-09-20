from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_mail import Mail, Message
from werkzeug.utils import secure_filename
import os
import random
import string
from datetime import datetime, timedelta
import jwt
from functools import wraps
from config import Config
from models import db, User, Complaint, PasswordReset

app = Flask(__name__)
app.config.from_object(Config)

# Debug configuration
print(f"Flask SECRET_KEY: {app.config.get('SECRET_KEY')}")
print(f"JWT_SECRET_KEY: {app.config.get('JWT_SECRET_KEY')}")

# Initialize extensions
CORS(app)
mail = Mail(app)
db.init_app(app)

# Custom JWT functions
def create_access_token(identity):
    """Create a JWT access token"""
    payload = {
        'sub': identity,
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(hours=1),
        'type': 'access'
    }
    return jwt.encode(payload, app.config['JWT_SECRET_KEY'], algorithm='HS256')

def jwt_required(fn):
    """Decorator to protect routes with JWT authentication"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = None
        auth_header = request.headers.get('Authorization')
        
        if auth_header:
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'error': 'Invalid token format'}), 401
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            payload = jwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            current_user_id = payload['sub']
            # Store user ID in request context for use in route handlers
            request.current_user_id = current_user_id
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired', 'msg': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token', 'msg': 'Invalid token'}), 401
        
        return fn(*args, **kwargs)
    
    return wrapper

def get_jwt_identity():
    """Get the current user ID from the JWT token"""
    return getattr(request, 'current_user_id', None)

# Create upload folder
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def generate_reset_code():
    return ''.join(random.choices(string.digits, k=7))

def send_reset_email(email, reset_code):
    try:
        msg = Message(
            'Password Reset Code - Refugee Camp Water Complaint System',
            sender=app.config['MAIL_USERNAME'],
            recipients=[email]
        )
        msg.body = f'''
        Your password reset code is: {reset_code}
        
        This code will expire in 10 minutes.
        
        If you didn't request this reset, please ignore this email.
        
        Best regards,
        Refugee Camp Water Complaint System Team
        '''
        mail.send(msg)
        return True
    except Exception as e:
        print(f"Email error: {e}")
        return False

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Backend is running'})

# Authentication routes
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['name', 'email', 'password', 'camp_block']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    # Check if user already exists
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400
    
    # Create new user
    user = User(
        name=data['name'],
        email=data['email'],
        camp_block=data['camp_block'],
        role='refugee'
    )
    user.set_password(data['password'])
    
    try:
        db.session.add(user)
        db.session.commit()
        
        return jsonify({
            'message': 'User registered successfully',
            'user': user.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed'}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password are required'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.check_password(data['password']):
        access_token = create_access_token(identity=user.id)
        return jsonify({
            'message': 'Login successful',
            'user': user.to_dict(),
            'access_token': access_token
        }), 200
    else:
        return jsonify({'error': 'Invalid email or password'}), 401

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    
    if not data.get('email'):
        return jsonify({'error': 'Email is required'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    if not user:
        return jsonify({'error': 'Email not found'}), 404
    
    # Generate reset code
    reset_code = generate_reset_code()
    
    # Save reset code
    password_reset = PasswordReset(
        email=data['email'],
        reset_code=reset_code
    )
    
    try:
        db.session.add(password_reset)
        db.session.commit()
        
        # Send email
        if send_reset_email(data['email'], reset_code):
            return jsonify({'message': 'Reset code sent to your email'}), 200
        else:
            return jsonify({'error': 'Failed to send reset code'}), 500
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to process request'}), 500

@app.route('/api/auth/verify-reset-code', methods=['POST'])
def verify_reset_code():
    data = request.get_json()
    
    if not data.get('email') or not data.get('reset_code'):
        return jsonify({'error': 'Email and reset code are required'}), 400
    
    password_reset = PasswordReset.query.filter_by(
        email=data['email'],
        reset_code=data['reset_code'],
        used=False
    ).first()
    
    if not password_reset:
        return jsonify({'error': 'Invalid reset code'}), 400
    
    if password_reset.is_expired():
        return jsonify({'error': 'Reset code has expired'}), 400
    
    return jsonify({'message': 'Reset code verified'}), 200

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    
    if not all(key in data for key in ['email', 'reset_code', 'new_password']):
        return jsonify({'error': 'Email, reset code, and new password are required'}), 400
    
    password_reset = PasswordReset.query.filter_by(
        email=data['email'],
        reset_code=data['reset_code'],
        used=False
    ).first()
    
    if not password_reset:
        return jsonify({'error': 'Invalid reset code'}), 400
    
    if password_reset.is_expired():
        return jsonify({'error': 'Reset code has expired'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    try:
        user.set_password(data['new_password'])
        password_reset.used = True
        db.session.commit()
        
        return jsonify({'message': 'Password reset successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to reset password'}), 500

# Complaint routes
@app.route('/api/complaints', methods=['POST'])
@jwt_required
def create_complaint():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.form.to_dict()
    
    # Validate required fields
    required_fields = ['title', 'description', 'water_issue_type', 'camp_block']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    # Handle file upload
    photo_url = None
    if 'photo' in request.files:
        file = request.files['photo']
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"{timestamp}_{filename}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            photo_url = f"/uploads/{filename}"
    
    complaint = Complaint(
        user_id=current_user_id,
        title=data['title'],
        description=data['description'],
        water_issue_type=data['water_issue_type'],
        camp_block=data['camp_block'],
        photo_url=photo_url
    )
    
    try:
        db.session.add(complaint)
        db.session.commit()
        
        return jsonify({
            'message': 'Complaint submitted successfully',
            'complaint': complaint.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to submit complaint'}), 500

@app.route('/api/complaints', methods=['GET'])
@jwt_required
def get_complaints():
    try:
        current_user_id = get_jwt_identity()
        print(f"JWT Identity: {current_user_id}")
        
        user = User.query.get(current_user_id)
        print(f"User found: {user}")
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        if user.role == 'admin':
            # Admin can see all complaints
            complaints = Complaint.query.all()
        else:
            # Refugee can only see their own complaints
            complaints = Complaint.query.filter_by(user_id=current_user_id).all()
        
        return jsonify([complaint.to_dict() for complaint in complaints]), 200
    except Exception as e:
        print(f"Error in get_complaints: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/complaints/<int:complaint_id>', methods=['GET'])
@jwt_required
def get_complaint(complaint_id):
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    complaint = Complaint.query.get_or_404(complaint_id)
    
    # Check if user has permission to view this complaint
    if user.role != 'admin' and complaint.user_id != current_user_id:
        return jsonify({'error': 'Access denied'}), 403
    
    return jsonify({'complaint': complaint.to_dict()}), 200

@app.route('/api/complaints/<int:complaint_id>/resolve', methods=['PUT'])
@jwt_required
def resolve_complaint(complaint_id):
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    
    complaint = Complaint.query.get_or_404(complaint_id)
    data = request.get_json()
    
    if not data.get('resolution_notes'):
        return jsonify({'error': 'Resolution notes are required'}), 400
    
    try:
        complaint.status = 'resolved'
        complaint.assigned_staff = user.name
        complaint.resolution_notes = data['resolution_notes']
        complaint.resolved_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Complaint resolved successfully',
            'complaint': complaint.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"Error resolving complaint: {str(e)}")
        return jsonify({'error': f'Failed to resolve complaint: {str(e)}'}), 500

@app.route('/api/complaints/<int:complaint_id>/cancel', methods=['PUT'])
@jwt_required
def cancel_complaint(complaint_id):
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    
    complaint = Complaint.query.get_or_404(complaint_id)
    data = request.get_json()
    
    if not data.get('cancel_reason'):
        return jsonify({'error': 'Cancel reason is required'}), 400
    
    try:
        complaint.status = 'canceled'
        complaint.cancel_reason = data['cancel_reason']
        complaint.canceled_at = datetime.utcnow()
        complaint.canceled_by = user.name
        db.session.commit()
        
        return jsonify({
            'message': 'Complaint canceled successfully',
            'complaint': complaint.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"Error canceling complaint: {str(e)}")
        return jsonify({'error': f'Failed to cancel complaint: {str(e)}'}), 500

@app.route('/api/complaints/<int:complaint_id>/delete', methods=['DELETE'])
@jwt_required
def delete_complaint(complaint_id):
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    
    complaint = Complaint.query.get_or_404(complaint_id)
    
    try:
        # Delete associated photo if exists
        if complaint.photo_url:
            photo_path = os.path.join(app.config['UPLOAD_FOLDER'], complaint.photo_url.split('/')[-1])
            if os.path.exists(photo_path):
                os.remove(photo_path)
        
        db.session.delete(complaint)
        db.session.commit()
        
        return jsonify({'message': 'Complaint deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to delete complaint'}), 500

@app.route('/api/complaints/<int:complaint_id>/status', methods=['PUT'])
@jwt_required
def update_complaint_status(complaint_id):
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    
    complaint = Complaint.query.get_or_404(complaint_id)
    data = request.get_json()
    
    if not data.get('status') or data['status'] not in ['pending', 'resolved', 'canceled']:
        return jsonify({'error': 'Valid status is required (pending, resolved, canceled)'}), 400
    
    try:
        complaint.status = data['status']
        
        if data['status'] == 'resolved':
            complaint.resolved_at = datetime.utcnow()
            complaint.assigned_staff = user.name
        elif data['status'] == 'canceled':
            complaint.canceled_at = datetime.utcnow()
            complaint.canceled_by = user.name
        
        db.session.commit()
        
        return jsonify({
            'message': f'Complaint status updated to {data["status"]}',
            'complaint': complaint.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update complaint status'}), 500

# User management routes
@app.route('/api/users', methods=['GET'])
@jwt_required
def get_users():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403
    
    users = User.query.filter_by(role='refugee').all()
    return jsonify([user.to_dict() for user in users]), 200

@app.route('/api/users/profile', methods=['GET'])
@jwt_required
def get_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({'user': user.to_dict()}), 200

@app.route('/api/users/profile', methods=['PUT'])
@jwt_required
def update_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    try:
        if data.get('name'):
            user.name = data['name']
        if data.get('camp_block'):
            user.camp_block = data['camp_block']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update profile'}), 500

@app.route('/api/users/change-password', methods=['PUT'])
@jwt_required
def change_password():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    if not all(key in data for key in ['current_password', 'new_password']):
        return jsonify({'error': 'Current password and new password are required'}), 400
    
    if not user.check_password(data['current_password']):
        return jsonify({'error': 'Current password is incorrect'}), 400
    
    try:
        user.set_password(data['new_password'])
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to change password'}), 500

# Dashboard stats
@app.route('/api/dashboard/stats', methods=['GET'])
@jwt_required
def get_dashboard_stats():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if user.role == 'admin':
        # Admin stats
        total_complaints = Complaint.query.count()
        pending_complaints = Complaint.query.filter_by(status='pending').count()
        resolved_complaints = Complaint.query.filter_by(status='resolved').count()
        canceled_complaints = Complaint.query.filter_by(status='canceled').count()
        total_users = User.query.filter_by(role='refugee').count()
        
        stats = {
            'totalComplaints': total_complaints,
            'pendingComplaints': pending_complaints,
            'resolvedComplaints': resolved_complaints,
            'canceledComplaints': canceled_complaints,
            'totalUsers': total_users
        }
    else:
        # Refugee stats
        user_complaints = Complaint.query.filter_by(user_id=current_user_id)
        total_complaints = user_complaints.count()
        pending_complaints = user_complaints.filter_by(status='pending').count()
        resolved_complaints = user_complaints.filter_by(status='resolved').count()
        canceled_complaints = user_complaints.filter_by(status='canceled').count()
        
        stats = {
            'totalComplaints': total_complaints,
            'pendingComplaints': pending_complaints,
            'resolvedComplaints': resolved_complaints,
            'canceledComplaints': canceled_complaints
        }
    
    return jsonify(stats), 200

# File upload route
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# Database initialization
def init_db():
    with app.app_context():
        db.create_all()
        
        # Create admin user if not exists
        admin = User.query.filter_by(email='curiosityunlocked0@gmail.com').first()
        if not admin:
            admin = User(
                name='Admin User',
                email='curiosityunlocked0@gmail.com',
                camp_block='Admin Block',
                role='admin'
            )
            admin.set_password('zamzam123')
            db.session.add(admin)
            db.session.commit()
            print("Admin user created successfully")

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
