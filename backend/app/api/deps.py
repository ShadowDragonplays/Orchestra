from uuid import UUID

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db import get_session
from app.models.auth import User, UserRole
from app.repositories.user_repository import user_repository
from app.services.security import security_service

settings = get_settings()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.api_prefix}/login", auto_error=False)


async def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    session: AsyncSession = Depends(get_session),
) -> User:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not token:
        raise unauthorized

    try:
        subject = security_service.decode_access_token(token)
        user_id = UUID(subject)
    except (ValueError, TypeError):
        raise unauthorized

    user = await user_repository.get_user_by_id(session, user_id)
    if not user or not user.is_active:
        raise unauthorized
    return user


async def get_optional_user(
    request: Request,
    session: AsyncSession = Depends(get_session),
) -> User | None:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None

    token = auth_header.split(" ", 1)[1]
    try:
        subject = security_service.decode_access_token(token)
        user_id = UUID(subject)
        user = await user_repository.get_user_by_id(session, user_id)
        if user and user.is_active:
            return user
    except Exception:
        pass
    return None


def require_roles(*roles: UserRole):
    async def _role_guard(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this resource",
            )
        return current_user

    return _role_guard
