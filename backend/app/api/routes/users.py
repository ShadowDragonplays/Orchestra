from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_roles
from app.db import get_session
from app.models.auth import User, UserRole
from app.repositories.user_repository import user_repository
from app.schemas.auth import UserResponse

router = APIRouter()


class UpdateUserRoleRequest(BaseModel):
    role: UserRole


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


@router.get("", response_model=list[UserResponse])
@router.get("/", response_model=list[UserResponse])
async def list_users(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, le=100),
    _admin: User = Depends(require_roles(UserRole.ADMIN)),
    session: AsyncSession = Depends(get_session),
):
    users = await user_repository.list_users(session, skip=skip, limit=limit)
    return [to_user_response(u) for u in users]


@router.put("/{user_id}/role", response_model=UserResponse)
async def update_user_role(
    user_id: UUID,
    request: UpdateUserRoleRequest,
    _admin: User = Depends(require_roles(UserRole.ADMIN)),
    session: AsyncSession = Depends(get_session),
):
    user = await user_repository.get_user_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    updated = await user_repository.update_user_role(session, user, request.role)
    await session.commit()
    return to_user_response(updated)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: UUID,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    session: AsyncSession = Depends(get_session),
):
    if admin.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")

    user = await user_repository.get_user_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_active = False
    await session.commit()
    return None
