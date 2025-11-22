"""
User model
"""

from sqlalchemy import Column, String, Boolean, DateTime, Text, Integer
from datetime import datetime

from app.db.base import Base


class User(Base):
    """User account model"""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    timezone = Column(String(50), default="UTC")
    profile_picture = Column(Text, nullable=True)  # URL to profile image
    bio = Column(Text, nullable=True)

    # Account status
    is_active = Column(Boolean, default=True, index=True)
    is_email_verified = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<User(id={self.id}, email={self.email}, username={self.username})>"
