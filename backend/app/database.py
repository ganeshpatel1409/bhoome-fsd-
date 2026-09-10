import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base

# Default to asyncpg with sqlite as fallback (for basic non-spatial testing if needed, though PostGIS is required)
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+asyncpg://bhoome:bhoome_secure_password@localhost:5432/bhoome_db")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(
    bind=engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
