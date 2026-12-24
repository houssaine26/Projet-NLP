import json
from datetime import date, datetime, timezone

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
    assert story.mode == Mode.FAST


def test_filter_by_category(tmp_path):
    out = StoryService(make_repo(tmp_path)).list_stories(Language.FR, Mode.AI, Category.TECH)
    assert [s.id for s in out] == ["small"]


def test_filter_by_day(tmp_path):
    repo = make_repo(tmp_path)
    repo.save_stories([Story(id="old", title="Old", category=Category.TECH, article_ids=["a1"],
                             created_at=datetime(2026, 12, 15, 23, 59, tzinfo=timezone.utc))])
    out = StoryService(repo).list_stories(Language.FR, Mode.AI, day=date(2026, 12, 15))
    assert [s.id for s in out] == ["old"]


def multilingual(tmp_path):
    """Une story FR + AR avec un résumé rapide par langue et un résumé IA traduit en anglais."""
    repo = JsonRepository(tmp_path)
    now = datetime(2026, 12, 19, tzinfo=timezone.utc)
    repo.save_articles([
        Article(id=i, source=i, url=i, title=t, text="TEXTE COMPLET", language=l, published_at=now)
        for i, t, l in [("f", "Titre", Language.FR), ("a", "عنوان", Language.AR)]])
    story = Story(id="s", title="Titre", category=Category.TECH, created_at=now,
                  article_ids=["f", "a"], sources=["f", "a"], languages=[Language.FR, Language.AR])
    story.set_summary(Mode.FAST, Language.FR, "rapide fr")
    story.set_summary(Mode.FAST, Language.AR, "rapide ar")
    story.set_summary(Mode.AI, Language.FR, "ia fr")
    story.set_summary(Mode.AI, Language.EN, "ia en")
    repo.save_stories([story])
    return StoryService(repo)


def test_list_summary_is_plain_text_in_the_requested_language(tmp_path):
    service = multilingual(tmp_path)

    def summary(lang, mode):
        story = service.list_stories(lang, mode)[0]
        return story.summary, story.language, story.mode
    assert summary(Language.FR, Mode.AI) == ("ia fr", Language.FR, Mode.AI)
    assert summary(Language.AR, Mode.AI) == ("rapide ar", Language.AR, Mode.FAST)
    assert summary(Language.EN, Mode.FAST) == (None, Language.EN, Mode.FAST)  # jamais une autre langue


def test_detail_compares_both_modes_without_mixing_them(tmp_path):
    detail = multilingual(tmp_path).get_story("s", Language.AR, Mode.AI)
    assert (detail.fast.text, detail.fast.is_fallback) == ("rapide ar", False)
    assert (detail.ai.text, detail.ai.is_fallback) == ("ia fr", True)  # jamais un résumé rapide
    assert len(detail.summaries) == 4
    assert [x.language for x in detail.summaries if x.translated] == [Language.EN]


def test_title_follows_the_requested_language(tmp_path):
    service = multilingual(tmp_path)
    assert service.list_stories(Language.AR, Mode.AI)[0].title == "عنوان"
    english = service.list_stories(Language.EN, Mode.AI)[0]
    assert (english.title, english.title_language) == ("Titre", Language.FR)


def test_offset_skips_the_first_stories(tmp_path):
    service = StoryService(make_repo(tmp_path))
    everything = [s.id for s in service.list_stories(Language.FR, Mode.AI)]
    assert [s.id for s in service.list_stories(Language.FR, Mode.AI, limit=1, offset=1)] == everything[1:]


def test_digest_uses_the_latest_day_when_today_is_empty(tmp_path):
    repo = JsonRepository(tmp_path)
    repo.save_stories([Story(id=f"day-{d}", title="t", category=Category.TECH, article_ids=[],
                             created_at=datetime(2020, 1, d, tzinfo=timezone.utc)) for d in (1, 2)])
    assert [s.id for s in StoryService(repo).digest(Language.FR, Mode.AI)] == ["day-2"]


def test_stats(tmp_path):
    stats = multilingual(tmp_path).stats()
    assert (stats.articles, stats.stories) == (2, 1)
    assert (stats.multi_source_stories, stats.multi_language_stories) == (1, 1)
    assert stats.by_language == {"fr": 1, "ar": 1}
    assert stats.by_category == {"tech": 1}


def test_image_comes_with_its_source(tmp_path):
    repo = JsonRepository(tmp_path)
    now = datetime(2026, 12, 19, tzinfo=timezone.utc)
    repo.save_articles([
        Article(id=i, source=i, url=i, title=i, text="x", language=Language.FR, published_at=now,
                image_url=image) for i, image in [("s1", None), ("s2", "https://img.example.com/2.jpg")]])
    repo.save_stories([Story(id="s", title="s1", category=Category.TECH, created_at=now,
                             article_ids=["s1", "s2"], image_url="https://img.example.com/2.jpg")])
    service = StoryService(repo)
    for out in (service.list_stories(Language.FR, Mode.AI)[0], service.get_story("s", Language.FR, Mode.AI)):
        assert (out.image_url, out.image_source) == ("https://img.example.com/2.jpg", "s2")


def test_old_json_without_image_still_loads(tmp_path):
    repo = make_repo(tmp_path)
    for path in (repo.articles_file, repo.stories_file):  # fichiers écrits avant l'ajout du champ
        items = json.loads(path.read_text(encoding="utf-8"))
        for item in items:
            del item["image_url"]
        path.write_text(json.dumps(items), encoding="utf-8")
    out = StoryService(repo).get_story("big", Language.FR, Mode.AI)
    assert (out.title, out.image_url, out.image_source) == ("t", None, None)
