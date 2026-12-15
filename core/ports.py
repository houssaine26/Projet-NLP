"""Les "ports" (architecture hexagonale) : ce que le domaine attend du monde extérieur.

Chaque partie du projet implémente un de ces ports dans un "adaptateur" :
- ArticleSource    → pipeline/collector/   (flux RSS des sites)
- StoryClusterer   → pipeline/clustering/  (regroupement en événements)
- Summarizer       → pipeline/nlp/         (TextRank, mT5…)
- StoryRepository  → storage/              (JSON pour démarrer, PostgreSQL ensuite)

On peut donc remplacer une implémentation par une autre sans toucher au reste :
c'est exactement le sujet du projet (extractif → modèle pré-entraîné).
"""
from abc import ABC, abstractmethod
from datetime import date
from typing import Optional

from core.domain import Article, Category, Language, Mode, Story


class ArticleSource(ABC):
    name: str

    @abstractmethod
    def fetch(self) -> list[Article]:
        """Retourne les nouveaux articles de cette source."""


class StoryClusterer(ABC):
    @abstractmethod
    def group(self, articles: list[Article]) -> list[Story]:
        """Regroupe les articles qui parlent du même événement.
        Doit aussi remplir article.story_id pour chaque article."""


class Summarizer(ABC):
    mode: Mode

    @abstractmethod
    def summarize(self, texts: list[str], source_language: Language,
                  target_language: Language) -> Optional[str]:
        """Résume un ou plusieurs textes (les articles d'une même story).
        Retourne None si la combinaison de langues n'est pas supportée."""


class StoryRepository(ABC):
    @abstractmethod
    def save_articles(self, articles: list[Article]) -> None: ...

    @abstractmethod
    def save_stories(self, stories: list[Story]) -> None: ...

    @abstractmethod
    def list_stories(self, category: Optional[Category] = None,
                     day: Optional[date] = None, limit: int = 50) -> list[Story]: ...

    @abstractmethod
    def get_story(self, story_id: str) -> Optional[Story]: ...

    @abstractmethod
    def get_articles(self, article_ids: list[str]) -> list[Article]: ...
