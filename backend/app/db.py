from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlmodel import SQLModel, select
from loguru import logger

from app.config import get_settings
from app.models.auth import User
from app.models.document import Document, DocumentChunk
from app.services.security import security_service
from app.services.knowledge_service import knowledge_service

settings = get_settings()

engine = create_async_engine(
    settings.database_url,
    echo=settings.debug,
    connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {},
)

async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def init_db() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)

    async with async_session() as session:
        # Check if initial users exist
        result = await session.execute(select(User))
        existing_users = result.scalars().all()

        if not existing_users:
            logger.info("Seeding initial production users (Admin, Support Agent, Customer)...")
            
            admin_user = User(
                email="admin@orchestra.ai",
                full_name="Orchestra Admin",
                password_hash=security_service.hash_password("AdminPass123!"),
                role="admin",
                is_active=True,
                is_verified=True,
            )
            support_user = User(
                email="support@orchestra.ai",
                full_name="Orchestra Support Agent",
                password_hash=security_service.hash_password("SupportPass123!"),
                role="support",
                is_active=True,
                is_verified=True,
            )
            customer_user = User(
                email="demo@orchestra.ai",
                full_name="Demo Customer",
                password_hash=security_service.hash_password("CustomerPass123!"),
                role="customer",
                is_active=True,
                is_verified=True,
            )

            session.add(admin_user)
            session.add(support_user)
            session.add(customer_user)
            await session.commit()
            logger.info("Successfully seeded default users!")

        # Check if default knowledge document exists
        doc_result = await session.execute(select(Document))
        existing_docs = doc_result.scalars().all()

        if not existing_docs:
            logger.info("Seeding initial Enterprise Support Knowledge Base document...")
            policy_text = (
                "# Orchestra Enterprise Customer Support Policy\n\n"
                "## 1. Operating Hours & SLA\n"
                "Orchestra support operates 24/7/365 with automated AI RAG assistance. "
                "For escalated tickets to human agents, enterprise customers enjoy a 15-minute SLA response guarantee.\n\n"
                "## 2. Subscription & Billing Refund Policy\n"
                "Customers can cancel their subscriptions anytime from the Billing portal. "
                "Full refunds are guaranteed within the first 14 days of account registration.\n\n"
                "## 3. Data Privacy & Vector Security\n"
                "Uploaded documents are parsed, chunked, and stored in isolated Qdrant vector collections. "
                "Data is encrypted at rest using AES-256 and in transit via TLS 1.3.\n\n"
                "## 4. Single Sign-On (SSO) & MFA\n"
                "Enterprise tier accounts support SAML 2.0, OpenID Connect (OIDC), Google Workspace, and Azure AD SSO."
            )

            seed_doc = Document(
                file_name="Enterprise_Support_Policy.md",
                file_type="md",
                category="billing",
                content_type="text/markdown",
                byte_size=len(policy_text.encode("utf-8")),
                chunk_count=1,
                version=1,
            )
            session.add(seed_doc)
            await session.flush()

            chunk = DocumentChunk(
                document_id=seed_doc.id,
                chunk_index=0,
                content=policy_text,
                vector_id=str(seed_doc.id),
                token_count=len(policy_text.split()),
                category="billing",
            )
            session.add(chunk)
            await session.commit()

            # Index into Qdrant
            await knowledge_service.index_document_chunks(
                document_id=str(seed_doc.id),
                file_name=seed_doc.file_name,
                category=seed_doc.category,
                chunks=[(str(chunk.id), policy_text)],
            )
            logger.info("Successfully seeded initial RAG Knowledge Base document!")


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session() as session:
        yield session
