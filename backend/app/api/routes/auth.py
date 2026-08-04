from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db import get_session
from app.models.auth import User
from app.repositories.user_repository import user_repository
from app.schemas.auth import (
    AuthResponse,
    AuthTokens,
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    UpdateProfileRequest,
    UserResponse,
    VerifyEmailRequest,
)
from app.services.security import security_service

router = APIRouter()


def to_user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        is_verified=user.is_verified,
        created_at=user.created_at,
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    request: RegisterRequest,
    session: AsyncSession = Depends(get_session),
):
    existing_user = await user_repository.get_user_by_email(session, request.email)
    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        email=request.email,
        full_name=request.full_name,
        password_hash=security_service.hash_password(request.password),
        role=request.role,
    )
    await user_repository.create_user(session, user)

    access_token = security_service.create_access_token(str(user.id))
    refresh_token = security_service.create_refresh_token(str(user.id))
    verification_token = security_service.create_email_verification_token(str(user.id))
    refresh_expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=7)

    await user_repository.create_refresh_token(
        session=session,
        user_id=user.id,
        token_hash=security_service.hash_token(refresh_token),
        expires_at=refresh_expiry,
    )
    await session.commit()

    return AuthResponse(
        user=to_user_response(user),
        tokens=AuthTokens(access_token=access_token, refresh_token=refresh_token),
        verification_token=verification_token,
    )


@router.post("/login", response_model=AuthResponse)
async def login(
    request: LoginRequest,
    session: AsyncSession = Depends(get_session),
):
    user = await user_repository.get_user_by_email(session, request.email)
    if not user or not security_service.verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is disabled")

    access_token = security_service.create_access_token(str(user.id))
    refresh_token = security_service.create_refresh_token(str(user.id))
    refresh_expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=7)

    await user_repository.create_refresh_token(
        session=session,
        user_id=user.id,
        token_hash=security_service.hash_token(refresh_token),
        expires_at=refresh_expiry,
    )
    await session.commit()

    return AuthResponse(
        user=to_user_response(user),
        tokens=AuthTokens(access_token=access_token, refresh_token=refresh_token),
    )


@router.post("/refresh", response_model=AuthTokens)
async def refresh_tokens(
    request: RefreshRequest,
    session: AsyncSession = Depends(get_session),
):
    try:
        subject = security_service.decode_refresh_token(request.refresh_token)
        user_id = UUID(subject)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    token_hash = security_service.hash_token(request.refresh_token)
    stored_token = await user_repository.get_refresh_token_by_hash(session, token_hash)
    if not stored_token:
        raise HTTPException(status_code=401, detail="Refresh token not found")
    if stored_token.revoked_at is not None:
        raise HTTPException(status_code=401, detail="Refresh token revoked")
    if stored_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Refresh token expired")

    user = await user_repository.get_user_by_id(session, user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found")

    await user_repository.revoke_refresh_token(session, stored_token)
    new_access_token = security_service.create_access_token(str(user.id))
    new_refresh_token = security_service.create_refresh_token(str(user.id))
    refresh_expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=7)

    await user_repository.create_refresh_token(
        session=session,
        user_id=user.id,
        token_hash=security_service.hash_token(new_refresh_token),
        expires_at=refresh_expiry,
    )
    await session.commit()

    return AuthTokens(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
    )


@router.post("/logout", response_model=MessageResponse)
async def logout(
    request: LogoutRequest,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    token_hash = security_service.hash_token(request.refresh_token)
    stored_token = await user_repository.get_refresh_token_by_hash(session, token_hash)
    if stored_token and stored_token.user_id == current_user.id and stored_token.revoked_at is None:
        await user_repository.revoke_refresh_token(session, stored_token)
        await session.commit()
    return MessageResponse(message="Logged out successfully")


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(
    request: ForgotPasswordRequest,
    session: AsyncSession = Depends(get_session),
):
    user = await user_repository.get_user_by_email(session, request.email)
    if user and user.is_active:
        reset_token = security_service.create_reset_token(str(user.id))
        return MessageResponse(message=f"Password reset token (mock): {reset_token}")
    return MessageResponse(message="If the account exists, a reset link has been sent")


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(
    request: ResetPasswordRequest,
    session: AsyncSession = Depends(get_session),
):
    try:
        subject = security_service.decode_reset_token(request.token)
        user_id = UUID(subject)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid reset token")

    user = await user_repository.get_user_by_id(session, user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=404, detail="User not found")

    user.password_hash = security_service.hash_password(request.new_password)
    user.updated_at = datetime.now(timezone.utc)
    await user_repository.revoke_all_user_refresh_tokens(session, user.id)
    await session.commit()
    return MessageResponse(message="Password reset successful")


@router.post("/verify-email", response_model=MessageResponse)
async def verify_email(
    request: VerifyEmailRequest,
    session: AsyncSession = Depends(get_session),
):
    try:
        subject = security_service.decode_email_verification_token(request.token)
        user_id = UUID(subject)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid verification token")

    user = await user_repository.get_user_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_verified = True
    user.updated_at = datetime.now(timezone.utc)
    await session.commit()
    return MessageResponse(message="Email verified successfully")


@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return to_user_response(current_user)


@router.put("/profile", response_model=UserResponse)
async def update_profile(
    request: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    current_user.full_name = request.full_name
    current_user.updated_at = datetime.now(timezone.utc)
    await session.commit()
    await session.refresh(current_user)
    return to_user_response(current_user)
