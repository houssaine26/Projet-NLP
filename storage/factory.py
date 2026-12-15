"""Choisit l'implémentation du stockage selon la variable d'environnement STORAGE."""
import os

from core.ports import StoryRepository


def get_repository() -> StoryRepository:
    kind = os.getenv("STORAGE", "json")
    if kind == "postgres":
        from storage.postgres_repository import PostgresRepository
        return PostgresRepository(os.environ["DATABASE_URL"])
    from storage.json_repository import JsonRepository
    return JsonRepository()
