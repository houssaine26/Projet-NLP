"""👤 Responsable : Personne A (collecte)

Adaptateur ArticleSource pour un flux RSS.
"""
from core.domain import Article, Language
from core.ports import ArticleSource


class RssSource(ArticleSource):
    def __init__(self, name: str, rss_url: str, language: Language):
        self.name = name
        self.rss_url = rss_url
        self.language = language

    def fetch(self) -> list[Article]:
        # TODO(A) :
        # 1. lire le flux avec feedparser.parse(self.rss_url)
        # 2. pour chaque entrée : url, titre, date, catégorie (entry.tags si dispo)
        # 3. récupérer le texte complet avec pipeline/collector/extract_text.py
        # 4. id = hash de l'URL (hashlib.sha1(url.encode()).hexdigest()[:16])
        # 5. ignorer les articles déjà en base (dédoublonnage)
        raise NotImplementedError("RssSource.fetch — à faire par A")
