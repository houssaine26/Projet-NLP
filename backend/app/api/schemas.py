"""Ce que l'API renvoie au frontend (différent du domaine : un seul résumé,
déjà choisi selon la langue et le mode demandés)."""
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
    category: Category
    created_at: datetime
    sources: list[str]
    languages: list[Language]
    language: Language          # langue du résumé renvoyé
    mode: Mode
    summary: Optional[str]      # None si pas encore disponible dans cette langue/mode
    links: list[SourceLink] = []
