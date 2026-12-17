from pathlib import Path

from core.domain import Category, Language
from pipeline.collector.categories import to_category
from pipeline.collector.rss_source import RssSource, article_id

FEED = (Path(__file__).parent / "fixtures" / "sample_feed.xml").read_bytes()


def source(**kw):
    return RssSource("exemple", "https://example.com/feed", Language.FR,
                     full_text_in_feed=True, **kw)


def test_parse_keeps_full_articles_and_skips_short_ones():
    articles = source().parse(FEED)
    assert [a.url for a in articles] == ["https://example.com/article-1"]


def test_footer_removed_and_fields_filled():
    a = source().parse(FEED)[0]
    assert "appeared first on" not in a.text
    assert a.category == Category.ECONOMY
    assert a.published_at.year == 2026 and a.language == Language.FR


def test_known_articles_are_skipped():
    known = {article_id("https://example.com/article-1")}
    assert source(known_ids=known).parse(FEED) == []


def test_categories_in_three_languages():
    assert to_category(["سياسة"]) == Category.POLITICS
    assert to_category(["Sports"]) == Category.SPORT
    assert to_category(["Divers"]) == Category.OTHER
