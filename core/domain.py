"""Le domaine : les objets que toute l'équipe partage.

⚠️ Ce fichier est le "contrat" de l'équipe. On ne le modifie qu'après accord
de tout le monde (Pull Request relue par au moins 2 personnes).
"""
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class Language(str, Enum):
    FR = "fr"
    AR = "ar"
    EN = "en"


class Category(str, Enum):
    POLITICS = "politique"
    ECONOMY = "economie"
    SOCIETY = "societe"
    SPORT = "sport"
    CULTURE = "culture"
    TECH = "tech"
    WORLD = "monde"
    OTHER = "autre"


class Mode(str, Enum):
    FAST = "fast"   # résumé extractif (TextRank)
    AI = "ai"       # résumé abstractif (modèle pré-entraîné)


class Article(BaseModel):
    """Un article collecté sur un site d'actualité."""
    id: str                         # ex. hash de l'URL
    source: str                     # "hespress", "le360", "medias24", "mwn"
    url: str
    title: str
    text: str
    language: Language
    published_at: datetime
    category: Category = Category.OTHER
    story_id: Optional[str] = None  # rempli par le regroupement
    image_url: Optional[str] = None  # photo hébergée par la source (jamais copiée chez nous)


class Story(BaseModel):
    """Un événement = un groupe d'articles (de sources et langues différentes)."""
    id: str
    title: str
    category: Category
    created_at: datetime
    article_ids: list[str]
    sources: list[str] = Field(default_factory=list)
    languages: list[Language] = Field(default_factory=list)
    # summaries[mode][langue] = texte du résumé
    summaries: dict[Mode, dict[Language, str]] = Field(default_factory=dict)
    image_url: Optional[str] = None  # photo d'un de ses articles

    def summary(self, mode: Mode, language: Language) -> Optional[str]:
        return self.summaries.get(mode, {}).get(language)

    def set_summary(self, mode: Mode, language: Language, text: str) -> None:
        self.summaries.setdefault(mode, {})[language] = text
