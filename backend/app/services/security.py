from datetime import datetime, timedelta, timezone
from hashlib import sha256
from uuid import uuid4

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import get_settings

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


class SecurityService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def hash_password(self, password: str) -> str:
        return pwd_context.hash(password)

    def verify_password(self, plain_password: str, password_hash: str) -> bool:
        return pwd_context.verify(plain_password, password_hash)

    def hash_token(self, token: str) -> str:
        return sha256(token.encode("utf-8")).hexdigest()

    def _encode_token(
        self,
        subject: str,
        expires_delta: timedelta,
        secret: str,
        token_type: str,
    ) -> str:
        now = datetime.now(timezone.utc)
        payload = {
            "sub": subject,
            "type": token_type,
            "exp": now + expires_delta,
            "iat": now,
            "jti": str(uuid4()),
        }
        return jwt.encode(payload, secret, algorithm=self.settings.jwt_algorithm)

    def create_access_token(self, subject: str) -> str:
        return self._encode_token(
            subject=subject,
            expires_delta=timedelta(minutes=self.settings.access_token_expire_minutes),
            secret=self.settings.jwt_secret_key,
            token_type="access",
        )

    def create_refresh_token(self, subject: str) -> str:
        return self._encode_token(
            subject=subject,
            expires_delta=timedelta(days=self.settings.refresh_token_expire_days),
            secret=self.settings.jwt_refresh_secret_key,
            token_type="refresh",
        )

    def create_email_verification_token(self, subject: str) -> str:
        return self._encode_token(
            subject=subject,
            expires_delta=timedelta(hours=24),
            secret=self.settings.jwt_secret_key,
            token_type="email_verify",
        )

    def create_reset_token(self, subject: str) -> str:
        return self._encode_token(
            subject=subject,
            expires_delta=timedelta(minutes=self.settings.password_reset_token_expire_minutes),
            secret=self.settings.jwt_secret_key,
            token_type="password_reset",
        )

    def _decode(self, token: str, secret: str, expected_type: str) -> str:
        try:
            payload = jwt.decode(token, secret, algorithms=[self.settings.jwt_algorithm])
        except JWTError as exc:
            raise ValueError("Invalid token") from exc

        token_type = payload.get("type")
        subject = payload.get("sub")
        if token_type != expected_type or not subject:
            raise ValueError("Invalid token")
        return str(subject)

    def decode_access_token(self, token: str) -> str:
        return self._decode(token, self.settings.jwt_secret_key, "access")

    def decode_refresh_token(self, token: str) -> str:
        return self._decode(token, self.settings.jwt_refresh_secret_key, "refresh")

    def decode_email_verification_token(self, token: str) -> str:
        return self._decode(token, self.settings.jwt_secret_key, "email_verify")

    def decode_reset_token(self, token: str) -> str:
        return self._decode(token, self.settings.jwt_secret_key, "password_reset")


security_service = SecurityService()
