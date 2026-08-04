from datetime import datetime, timezone
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select, func

from app.models.auth import RefreshToken, User, UserRole


class UserRepository:
    async def get_user_by_email(self, session: AsyncSession, email: str) -> User | None:
        result = await session.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    async def get_user_by_id(self, session: AsyncSession, user_id: UUID) -> User | None:
        result = await session.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    async def create_user(self, session: AsyncSession, user: User) -> User:
        session.add(user)
        await session.flush()
        return user

    async def list_users(self, session: AsyncSession, skip: int = 0, limit: int = 50) -> list[User]:
        result = await session.execute(select(User).order_by(User.created_at.desc()).offset(skip).limit(limit))
        return list(result.scalars().all())

    async def count_users(self, session: AsyncSession) -> int:
        result = await session.execute(select(func.count(User.id)))
        return result.scalar() or 0

    async def update_user_role(self, session: AsyncSession, user: User, role: UserRole) -> User:
        user.role = role
        user.updated_at = datetime.now(timezone.utc).replace(tzinfo=None)
        await session.flush()
        return user

    async def create_refresh_token(
        self,
        session: AsyncSession,
        user_id: UUID,
        token_hash: str,
        expires_at: datetime,
    ) -> RefreshToken:
        refresh_token = RefreshToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        session.add(refresh_token)
        await session.flush()
        return refresh_token

    async def get_refresh_token_by_hash(
        self, session: AsyncSession, token_hash: str
    ) -> RefreshToken | None:
        result = await session.execute(
            select(RefreshToken).where(RefreshToken.token_hash == token_hash)
        )
        return result.scalar_one_or_none()

    async def revoke_refresh_token(self, session: AsyncSession, token: RefreshToken) -> None:
        token.revoked_at = datetime.now(timezone.utc).replace(tzinfo=None)
        await session.flush()

    async def revoke_all_user_refresh_tokens(
        self, session: AsyncSession, user_id: UUID
    ) -> None:
        result = await session.execute(
            select(RefreshToken).where(
                RefreshToken.user_id == user_id,
                RefreshToken.revoked_at.is_(None),
            )
        )
        active_tokens = result.scalars().all()
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        for token in active_tokens:
            token.revoked_at = now
        await session.flush()


user_repository = UserRepository()
