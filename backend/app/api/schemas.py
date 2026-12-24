"""Ce que l'API renvoie au frontend (différent du domaine : un seul résumé,
déjà choisi selon la langue et le mode demandés). Le texte complet des articles
n'apparaît dans aucun schéma."""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from core.domain import Category, Language, Mode


class SourceLink(BaseModel):
    source: str
    title: str
    url: str
    language: Language


class StoryOut(BaseModel):
    id: str
    title: str
    title_language: Language    # le titre n'est pas toujours dans la langue demandée
    category: Category
    created_at: datetime
    sources: list[str]
    languages: list[Language]
    language: Language          # langue du résumé renvoyé
    mode: Mode                  # mode RÉEL du résumé renvoyé ("fast" si le résumé IA manque)
    summary: Optional[str]      # None si pas encore disponible dans cette langue
    links: list[SourceLink] = []
    image_url: Optional[str] = None     # photo hébergée par la source, None si aucune
    image_source: Optional[str] = None  # nom de la source à créditer


class SummaryOut(BaseModel):
    """Un résumé avec sa langue réelle, pour la comparaison Rapide / IA."""
    text: str
    mode: Mode
    language: Language
    is_fallback: bool           # vrai si ce n'est pas la langue demandée
    translated: bool            # vrai si aucun article de la story n'est dans cette langue


class StoryDetail(StoryOut):
    """Page d'une story : les deux résumés à comparer, puis tous ceux qui existent."""
    fast: Optional[SummaryOut]
    ai: Optional[SummaryOut]
    summaries: list[SummaryOut]


class Stats(BaseModel):
    articles: int
    stories: int
    multi_source_stories: int
    multi_language_stories: int
    by_source: dict[str, int]
    by_language: dict[str, int]
    by_category: dict[str, int]
    last_update: Optional[datetime]
