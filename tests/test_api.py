from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from backend.app.dependencies import get_story_service
from backend.app.main import app
from backend.app.services.story_service import StoryService
from core.domain import Article, Category, Language, Mode, Story
from storage.json_repository import JsonRepository


@pytest.fixture
def client(tmp_path):
    """API branchée sur un stockage temporaire : deux stories le 15, une le 16, une complète le 14."""
    repo = JsonRepository(tmp_path)
    repo.save_stories([
        Story(id=id, title=id, category=category, article_ids=[],
              created_at=datetime(2026, 12, day, 10, tzinfo=timezone.utc))
        for id, category, day in [("sport-15", Category.SPORT, 15), ("tech-15", Category.TECH, 15),
                                  ("tech-16", Category.TECH, 16)]])
    now = datetime(2026, 12, 14, 10, tzinfo=timezone.utc)
    repo.save_articles([Article(id="a", source="lnt", url="https://example.com/a", title="Titre",
                                text="TEXTE COMPLET SECRET", language=Language.FR, published_at=now)])
    full = Story(id="full", title="Titre", category=Category.CULTURE, created_at=now,
                 article_ids=["a"], sources=["lnt"], languages=[Language.FR])
    full.set_summary(Mode.FAST, Language.FR, "rapide")
    full.set_summary(Mode.AI, Language.FR, "ia")
    repo.save_stories([full])
    app.dependency_overrides[get_story_service] = lambda: StoryService(repo)
    yield TestClient(app)
    app.dependency_overrides.clear()


def ids(response):
    assert response.status_code == 200
    return {s["id"] for s in response.json()}


def test_health():
    assert TestClient(app).get("/api/health").json() == {"status": "ok"}


def test_stories_without_day_returns_everything(client):
    assert ids(client.get("/api/stories")) == {"sport-15", "tech-15", "tech-16", "full"}


def test_stories_filtered_by_day(client):
    assert ids(client.get("/api/stories?day=2026-12-15")) == {"sport-15", "tech-15"}
    assert ids(client.get("/api/stories?day=2026-12-01")) == set()


def test_day_and_category_can_be_combined(client):
    assert ids(client.get("/api/stories?day=2026-12-15&category=tech")) == {"tech-15"}


def test_invalid_day_is_rejected(client):
    assert client.get("/api/stories?day=15-12-2026").status_code == 422


def test_limit_and_offset(client):
    first = client.get("/api/stories?limit=1").json()
    second = client.get("/api/stories?limit=1&offset=1").json()
    assert len(first) == len(second) == 1 and first != second


@pytest.mark.parametrize("query", ["limit=0", "limit=101", "offset=-1", "lang=de", "mode=x",
                                   "category=inconnue", "day=demain"])
def test_bad_parameters_are_rejected(client, query):
    assert client.get(f"/api/stories?{query}").status_code == 422


def test_story_detail_gives_both_summaries_and_links(client):
    story = client.get("/api/stories/full?lang=fr").json()
    assert (story["fast"]["text"], story["ai"]["text"]) == ("rapide", "ia")
    assert story["links"] == [{"source": "lnt", "title": "Titre", "language": "fr",
                               "url": "https://example.com/a"}]


def test_unknown_story_is_404(client):
    response = client.get("/api/stories/inconnue")
    assert response.status_code == 404 and response.json() == {"detail": "Story introuvable"}


def test_digest_and_stats(client):
    assert ids(client.get("/api/digest/today")) == {"tech-16"}  # dernier jour disponible
    stats = client.get("/api/stats").json()
    assert stats["stories"] == 4 and stats["by_source"] == {"lnt": 1}


@pytest.mark.parametrize("url", ["/api/stories", "/api/stories/full", "/api/digest/today", "/api/stats"])
def test_full_article_text_is_never_served(client, url):
    assert "SECRET" not in client.get(url).text


def test_cors_allows_the_dev_server(client):
    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_list_keeps_the_fields_used_by_the_frontend(client):
    story = client.get("/api/stories?lang=fr&mode=ai&day=2026-12-14").json()[0]
    assert story["summary"] == "ia"  # du texte, pas un objet
    assert {"id", "title", "category", "links"} <= story.keys()


def test_image_fields_are_optional(client):
    for story in (client.get("/api/stories?day=2026-12-14").json()[0], client.get("/api/stories/full").json()):
        assert (story["image_url"], story["image_source"]) == (None, None)
