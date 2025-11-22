"""
Authentication service
Handles user registration, login, token generation
"""

from datetime import datetime, timedelta
from typing import Optional, Tuple

from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate, UserLogin
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token,
    get_user_id_from_token,
)
from app.core.config import settings


def register_user(db: Session, user_data: UserCreate) -> User:
    """
    Register a new user.

    Args:
        db: Database session
        user_data: User registration data

    Returns:
        Created User object

    Raises:
        ValueError: If email or username already exists
    """
    # Check if user exists
    existing = (
        db.query(User)
        .filter((User.email == user_data.email) | (User.username == user_data.username))
        .first()
    )

    if existing:
        raise ValueError("Email or username already registered")

    # Create new user
    user = User(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=hash_password(user_data.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """
    Authenticate user by email and password.

    Args:
        db: Database session
        email: User email
        password: Plain password

    Returns:
        User object if credentials valid, None otherwise
    """
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user


def generate_tokens(user_id: int) -> Tuple[str, str]:
    """
    Generate access and refresh tokens for a user.

    Args:
        user_id: User ID

    Returns:
        Tuple of (access_token, refresh_token)
    """
    access_token = create_access_token(data={"sub": str(user_id)})
    refresh_token = create_refresh_token(data={"sub": str(user_id)})

    return access_token, refresh_token


def refresh_access_token(refresh_token: str) -> str:
    """
    Generate new access token from refresh token.

    Args:
        refresh_token: Valid refresh token

    Returns:
        New access token

    Raises:
        ValueError: If refresh token invalid or wrong type
    """
    payload = verify_token(refresh_token)

    if payload.get("type") != "refresh":
        raise ValueError("Invalid token type")

    user_id = payload.get("sub")
    return create_access_token(data={"sub": user_id})


def get_current_user(db: Session, user_id: int) -> Optional[User]:
    """
    Get current user from user ID.

    Args:
        db: Database session
        user_id: User ID

    Returns:
        User object or None if not found
    """
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        return None

    return user
