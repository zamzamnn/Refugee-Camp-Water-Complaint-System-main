from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import bcrypt

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    camp_block = db.Column(db.String(50), nullable=False)
    role = db.Column(db.String(20), default='refugee')  # refugee or admin
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship
    complaints = db.relationship('Complaint', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'camp_block': self.camp_block,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Complaint(db.Model):
    __tablename__ = 'complaints'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    water_issue_type = db.Column(db.String(100), nullable=False)
    camp_block = db.Column(db.String(50), nullable=False)
    photo_url = db.Column(db.String(255))
    status = db.Column(db.String(20), default='pending')  # pending, resolved, canceled
    assigned_staff = db.Column(db.String(100))
    resolution_notes = db.Column(db.Text)
    cancel_reason = db.Column(db.Text)
    canceled_at = db.Column(db.DateTime)
    canceled_by = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'description': self.description,
            'water_issue_type': self.water_issue_type,
            'camp_block': self.camp_block,
            'photo_url': self.photo_url,
            'status': self.status,
            'assigned_staff': self.assigned_staff,
            'resolution_notes': self.resolution_notes,
            'cancel_reason': self.cancel_reason,
            'canceled_at': self.canceled_at.isoformat() if self.canceled_at else None,
            'canceled_by': self.canceled_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None,
            'user_name': self.user.name if self.user else None,
            'user_email': self.user.email if self.user else None
        }

class PasswordReset(db.Model):
    __tablename__ = 'password_resets'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False)
    reset_code = db.Column(db.String(7), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    used = db.Column(db.Boolean, default=False)
    
    def is_expired(self):
        # Reset codes expire after 10 minutes
        return (datetime.utcnow() - self.created_at).total_seconds() > 600
