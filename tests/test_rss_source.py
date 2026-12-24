from pathlib import Path

import pytest

from core.domain import Category, Language
from pipeline.collector.categories import category_from_url, to_category
from pipeline.collector.extract_text import clean_html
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


@pytest.mark.parametrize("tag", ["smart", "Conseil de partenariat", "pêche artisanale", "العالم القروي"])
def test_keyword_inside_another_word_is_ignored(tag):
    assert to_category([tag]) == Category.OTHER


@pytest.mark.parametrize("tag, expected", [
    ("Art & Culture", Category.CULTURE),
    ("Économie", Category.ECONOMY),
    ("إقتصاد", Category.ECONOMY),       # avec hamza (Kech24)
    ("الاقتصاد", Category.ECONOMY),     # avec l'article "ال"
    ("#AutomobileMaroc", Category.ECONOMY),
    ("الصحة", Category.SOCIETY),
    ("دولي", Category.WORLD),
    ("Technology", Category.TECH),
])
def test_tags_seen_in_real_feeds(tag, expected):
    assert to_category([tag]) == expected


def test_place_is_only_a_last_resort():
    assert to_category(["Africa", "Business"]) == Category.ECONOMY
    assert to_category(["Africa", "Headlines"]) == Category.WORLD


def test_category_from_url_uses_section_not_title():
    assert category_from_url("https://fr.le360.ma/sports/un-titre_ABC/") == Category.SPORT
    assert category_from_url("https://example.com/culture-et-sport.html") == Category.OTHER


def test_article_without_tags_gets_category_from_url():
    feed = FEED.replace("<category><![CDATA[Économie]]></category>".encode(), b"").replace(
        b"example.com/article-1", b"example.com/politique/article-1")
    assert source().parse(feed)[0].category == Category.POLITICS


def test_read_also_lines_are_removed():
    text = clean_html("<p>Le conseil adopte le plan de transport de la ville.</p>"
                      "<p>Lire aussi | Un tout autre article</p>"
                      "<p>Le public peut lire aussi : le rapport complet est en ligne.</p>")
    assert "Un tout autre article" not in text
    assert "Le conseil adopte" in text
    assert "Le public peut lire aussi : le rapport complet" in text
