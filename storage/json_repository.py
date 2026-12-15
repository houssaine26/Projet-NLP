"""Stockage simple dans des fichiers JSON (data/store/). Parfait pour démarrer et pour
les tests ; remplacé par PostgreSQL ensuite, sans changer le reste du code."""
import json
from datetime import date
from pathlib import Path
from typing import Optional

from core.domain import Article, Category, Story
from core.ports import StoryRepository

DEFAULT_DIR = Path(__file__).resolve().parents[1] / "data" / "store"


class JsonRepository(StoryRepository):
    def __init__(self, directory: Path = DEFAULT_DIR):
        self.dir = Path(directory)
        self.dir.mkdir(parents=True, exist_ok=True)
        self.articles_file = self.dir / "articles.json"
        self.stories_file = self.dir / "stories.json"

    def _load(self, path: Path, model):
        if not path.exists():
            return {}
        return {d["id"]: model(**d) for d in json.loads(path.read_text(encoding="utf-8"))}

    def _dump(self, path: Path, items: dict) -> None:
        data = [i.model_dump(mode="json") for i in items.values()]
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    def save_articles(self, articles: list[Article]) -> None:
        current = self._load(self.articles_file, Article)
        current.update({a.id: a for a in articles})
        self._dump(self.articles_file, current)

    def save_stories(self, stories: list[Story]) -> None:
        current = self._load(self.stories_file, Story)
        current.update({s.id: s for s in stories})
        self._dump(self.stories_file, current)

    def list_stories(self, category: Optional[Category] = None,
                     day: Optional[date] = None, limit: int = 50) -> list[Story]:
        stories = list(self._load(self.stories_file, Story).values())
        if category:
            stories = [s for s in stories if s.category == category]
        if day:
            stories = [s for s in stories if s.created_at.date() == day]
        stories.sort(key=lambda s: s.created_at, reverse=True)
        return stories[:limit]

    def get_story(self, story_id: str) -> Optional[Story]:
        return self._load(self.stories_file, Story).get(story_id)

    def get_articles(self, article_ids: list[str]) -> list[Article]:
        articles = self._load(self.articles_file, Article)
        return [articles[i] for i in article_ids if i in articles]
