"""👤 Responsable : Personne C (backend)

Même interface que JsonRepository, mais avec PostgreSQL (SQLAlchemy 2).
Tables proposées :
  articles(id PK, source, url UNIQUE, title, text, language, category, published_at, story_id FK)
  stories(id PK, title, category, created_at, sources JSONB, languages JSONB, summaries JSONB)
Activer avec STORAGE=postgres et DATABASE_URL dans .env
"""
from core.ports import StoryRepository


class PostgresRepository(StoryRepository):
    def __init__(self, database_url: str):
        self.database_url = database_url
        # TODO(C) : create_engine, création des tables, puis implémenter les méthodes
        raise NotImplementedError("PostgresRepository — à faire par C")

    def save_articles(self, articles): ...
    def save_stories(self, stories): ...
    def list_stories(self, category=None, day=None, limit=50): ...
    def get_story(self, story_id): ...
    def get_articles(self, article_ids): ...
