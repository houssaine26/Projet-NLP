from datetime import datetime, timezone

from backend.app.services.story_service import StoryService
from core.domain import Article, Category, Language, Mode, Story
from storage.json_repository import JsonRepository


def make_repo(tmp_path):
    repo = JsonRepository(tmp_path)
    now = datetime.now(timezone.utc)
    repo.save_articles([Article(id="a1", source="s1", url="u1", title="t", text="x",
                                language=Language.FR, published_at=now)])
    big = Story(id="big", title="Big", category=Category.SPORT, created_at=now,
                article_ids=["a1"], sources=["s1", "s2", "s3"])
    big.set_summary(Mode.FAST, Language.FR, "résumé rapide")
    small = Story(id="small", title="Small", category=Category.TECH, created_at=now,
                  article_ids=["a1"], sources=["s1"])
    repo.save_stories([small, big])
    return repo


def test_digest_ranks_by_number_of_sources(tmp_path):
    digest = StoryService(make_repo(tmp_path)).digest(Language.FR, Mode.AI)
    assert [s.id for s in digest] == ["big", "small"]


def test_ai_summary_falls_back_to_fast(tmp_path):
    story = StoryService(make_repo(tmp_path)).get_story("big", Language.FR, Mode.AI)
    assert story.summary == "résumé rapide"


def test_filter_by_category(tmp_path):
    out = StoryService(make_repo(tmp_path)).list_stories(Language.FR, Mode.AI, Category.TECH)
    assert [s.id for s in out] == ["small"]
