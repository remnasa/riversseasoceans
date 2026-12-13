from datetime import datetime

from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.main import app
from app.models.post import Post


async def _add_posts(db_session: AsyncSession) -> None:
    db_session.add_all(
        [
            Post(
                title="Older",
                slug="older",
                body="First post",
                published_at=datetime(2026, 1, 1),
                is_published=True,
            ),
            Post(
                title="Newer",
                slug="newer",
                body="Second post",
                published_at=datetime(2026, 6, 1),
                is_published=True,
            ),
            Post(title="Draft", slug="draft", body="Not ready", is_published=False),
        ]
    )
    await db_session.commit()


async def test_list_shows_only_published_posts_newest_first(db_session: AsyncSession):
    await _add_posts(db_session)
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        response = await client.get("/api/posts")
    assert response.status_code == 200
    assert [post["slug"] for post in response.json()] == ["newer", "older"]


async def test_draft_post_is_not_found_by_slug(db_session: AsyncSession):
    await _add_posts(db_session)
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        draft = await client.get("/api/posts/draft")
        published = await client.get("/api/posts/older")
    assert draft.status_code == 404
    assert published.status_code == 200
    assert published.json()["title"] == "Older"
