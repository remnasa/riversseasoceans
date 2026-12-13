from collections.abc import AsyncIterator

from sqlalchemy import URL
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.config import settings


def database_url(password: str) -> URL:
    """Build the Postgres URL for rso_user.

    URL.create escapes the password itself. Pasting it into an f-string breaks
    as soon as the password contains a character like @, / or #, because those
    characters have a meaning inside a URL.
    """
    return URL.create(
        drivername="postgresql+asyncpg",
        username="rso_user",
        password=password,
        host="localhost",
        port=5432,
        database="rso",
    )


DATABASE_URL = database_url(settings.db_password)

engine = create_async_engine(DATABASE_URL, echo=settings.debug)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncIterator[AsyncSession]:
    async with AsyncSessionLocal() as session:
        yield session
