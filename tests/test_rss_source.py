from pathlib import Path
from types import SimpleNamespace

import feedparser
import pytest

from core.domain import Category, Language
from pipeline.collector import http
from pipeline.collector.categories import category_from_url, to_category
from pipeline.collector.extract_text import clean_html
from pipeline.collector.rss_source import RssSource, _image_url, article_id

FIXTURES = Path(__file__).parent / "fixtures"
FEED = (FIXTURES / "sample_feed.xml").read_bytes()
IMAGES_FEED = (FIXTURES / "images_feed.xml").read_bytes()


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


@pytest.mark.parametrize("title, expected", [
    ("media", "https://img.example.com/media.jpg"),          # avant tout le reste, vidéo ignorée
    ("thumbnail", "https://img.example.com/thumbnail.jpg"),  # avant enclosure
    ("enclosure", "https://img.example.com/photo.jpg"),      # avant le contenu, audio ignoré
    ("body", "https://img.example.com/first.jpg?w=1&h=2"),   # première <img> du contenu
    ("unsafe", None),                                        # seulement http(s)
    ("none", None),
])
def test_image_url_order(title, expected):
    entry, = [e for e in feedparser.parse(IMAGES_FEED).entries if e.title == title]
    assert _image_url(entry) == expected


def feed_with_same_image(count):
    """Un article complet dont la photo est répétée sur `count` éléments du flux."""
    image = b'<enclosure url="https://img.example.com/a.jpg" type="image/jpeg" length="1"/>'
    extra = b"<item><title>x</title>" + image + b"</item>"
    feed = FEED.replace(b"<link>https://example.com/article-1</link>",
                        b"<link>https://example.com/article-1</link>" + image)
    return feed.replace(b"</channel>", extra * (count - 1) + b"</channel>")


def test_parse_fills_image_url():
    assert source().parse(FEED)[0].image_url is None
    assert source().parse(feed_with_same_image(1))[0].image_url == "https://img.example.com/a.jpg"


def test_image_repeated_everywhere_is_ignored():
    assert source().parse(feed_with_same_image(2))[0].image_url is not None
    assert source().parse(feed_with_same_image(3))[0].image_url is None


def test_page_photo_replaces_a_missing_or_repeated_one(monkeypatch):
    calls = []

    def fake_get(url):
        calls.append(url)
        body = "Le conseil municipal fictif a adopté un nouveau plan de transport. " * 10
        return SimpleNamespace(text='<html><head><meta property="og:image" content="https://img.example.com/page.jpg"/>'
                                    f"</head><body><article><p>{body}</p></article></body></html>")
    monkeypatch.setattr(http, "get", fake_get)
    pages = RssSource("exemple", "https://example.com/feed", Language.FR)  # extrait seulement
    assert pages.parse(FEED)[0].image_url == "https://img.example.com/page.jpg"
    assert calls == ["https://example.com/article-1", "https://example.com/dessin"]  # une fois par article
    assert pages.parse(feed_with_same_image(1))[0].image_url == "https://img.example.com/a.jpg"
    assert pages.parse(feed_with_same_image(3))[0].image_url == "https://img.example.com/page.jpg"
