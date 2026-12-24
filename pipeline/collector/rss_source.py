"""👤 Responsable : Personne A (collecte)

Adaptateur ArticleSource pour un flux RSS.
- full_text_in_feed=True  : le texte complet est dans <content:encoded> (ex. Hespress)
- full_text_in_feed=False : seulement un extrait → on télécharge la page de l'article
"""
import hashlib
import html
import logging
import re
from collections import Counter
from datetime import datetime, timezone
from typing import Optional

import feedparser

from core.domain import Article, Category, Language
from core.ports import ArticleSource
from pipeline.collector import http
from pipeline.collector.categories import category_from_url, to_category
from pipeline.collector.extract_text import clean_html, extract_page

log = logging.getLogger(__name__)
_IMG_SRC = re.compile(r"""<img\b[^>]*?\ssrc=["']([^"']+)""", re.I)
MAX_SAME_IMAGE = 2  # au-delà : logo ou erreur du flux (Yabiladi répète une seule photo partout)
MIN_WORDS = 60  # en dessous : pas un vrai article (dessin, vidéo, brève vide…)


def article_id(url: str) -> str:
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:16]


def _published(entry) -> datetime:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        return datetime(*parsed[:6], tzinfo=timezone.utc)
    return datetime.now(timezone.utc)


def _image_url(entry) -> Optional[str]:
    """Adresse de la photo annoncée par le flux, de la plus fiable à la moins fiable.
    On garde seulement le lien : ni la photo ni la page ne sont téléchargées."""
    media = [m.get("url") for m in entry.get("media_content", [])
             if m.get("medium", "image") == "image" and m.get("type", "image/").startswith("image/")]
    thumbnails = [m.get("url") for m in entry.get("media_thumbnail", [])]
    enclosures = [e.get("href") for e in entry.get("enclosures", [])
                  if e.get("type", "").startswith("image/")]
    body = " ".join([c.get("value", "") for c in entry.get("content", [])] + [entry.get("summary", "")])
    in_body = [html.unescape(src) for src in _IMG_SRC.findall(body)]
    for url in media + thumbnails + enclosures + in_body:
        if url and url.startswith(("https://", "http://")):
            return url
    return None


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
        image_uses = Counter(_image_url(e) for e in feed.entries)
        articles = []
        for entry in feed.entries[: self.max_items]:
            url = entry.get("link")
            if not url or article_id(url) in self.known_ids:
                continue
            text, page_image = self._read(entry, url)
            if len(text.split()) < MIN_WORDS:
                log.info("%s : ignoré (texte trop court) %s", self.name, url)
                continue
            tags = [t.get("term") or "" for t in entry.get("tags", [])]
            category = to_category(tags)
            if category == Category.OTHER:  # pas d'étiquette utile (ex. Le360) → rubrique de l'URL
                category = category_from_url(url)
            image_url = _image_url(entry)
            if image_uses[image_url] > MAX_SAME_IMAGE:
                image_url = None
            if image_url is None and (page_image or "").startswith(("https://", "http://")):
                image_url = page_image  # repli : la photo de la page déjà lue pour le texte
            articles.append(Article(
                id=article_id(url), source=self.name, url=url,
                title=clean_html(entry.get("title", "")) or entry.get("title", ""),
                text=text, language=self.language, published_at=_published(entry),
                category=category, image_url=image_url,
            ))
        return articles

    def _read(self, entry, url: str) -> tuple[str, Optional[str]]:
        """Le texte de l'article, et la photo de sa page si on a dû la télécharger."""
        if self.full_text_in_feed and entry.get("content"):
            return clean_html(entry.content[0].value), None
        try:
            return extract_page(url)
        except Exception as e:
            log.warning("%s : page illisible %s (%s)", self.name, url, e)
            return clean_html(entry.get("summary", "")), None  # repli : l'extrait du flux

    def fetch(self) -> list[Article]:
        return self.parse(http.get(self.rss_url).content)
