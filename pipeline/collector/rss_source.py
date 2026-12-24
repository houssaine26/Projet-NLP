"""👤 Responsable : Personne A (collecte)

Adaptateur ArticleSource pour un flux RSS.
- full_text_in_feed=True  : le texte complet est dans <content:encoded> (ex. Hespress)
- full_text_in_feed=False : seulement un extrait → on télécharge la page de l'article
"""
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

import feedparser

from core.domain import Article, Category, Language
from core.ports import ArticleSource
from pipeline.collector import http
from pipeline.collector.categories import category_from_url, to_category
from pipeline.collector.extract_text import clean_html, extract_text

log = logging.getLogger(__name__)
MIN_WORDS = 60  # en dessous : pas un vrai article (dessin, vidéo, brève vide…)


def article_id(url: str) -> str:
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:16]


def _published(entry) -> datetime:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        return datetime(*parsed[:6], tzinfo=timezone.utc)
    return datetime.now(timezone.utc)


class RssSource(ArticleSource):
    def __init__(self, name: str, rss_url: str, language: Language,
                 full_text_in_feed: bool = False, max_items: Optional[int] = None,
                 known_ids: Optional[set[str]] = None):
        self.name = name
        self.rss_url = rss_url
        self.language = language
        self.full_text_in_feed = full_text_in_feed
        self.max_items = max_items
        self.known_ids = known_ids or set()  # articles déjà en base → ignorés

    def parse(self, feed_content: bytes | str) -> list[Article]:
        """Séparé de fetch() pour pouvoir tester sans réseau."""
        feed = feedparser.parse(feed_content)
        articles = []
        for entry in feed.entries[: self.max_items]:
            url = entry.get("link")
            if not url or article_id(url) in self.known_ids:
                continue
            text = self._text(entry, url)
            if len(text.split()) < MIN_WORDS:
                log.info("%s : ignoré (texte trop court) %s", self.name, url)
                continue
            tags = [t.get("term") or "" for t in entry.get("tags", [])]
            category = to_category(tags)
            if category == Category.OTHER:  # pas d'étiquette utile (ex. Le360) → rubrique de l'URL
                category = category_from_url(url)
            articles.append(Article(
                id=article_id(url), source=self.name, url=url,
                title=clean_html(entry.get("title", "")) or entry.get("title", ""),
                text=text, language=self.language, published_at=_published(entry),
                category=category,
            ))
        return articles

    def _text(self, entry, url: str) -> str:
        if self.full_text_in_feed and entry.get("content"):
            return clean_html(entry.content[0].value)
        try:
            return extract_text(url)
        except Exception as e:
            log.warning("%s : page illisible %s (%s)", self.name, url, e)
            return clean_html(entry.get("summary", ""))  # repli : l'extrait du flux

    def fetch(self) -> list[Article]:
        return self.parse(http.get(self.rss_url).content)
