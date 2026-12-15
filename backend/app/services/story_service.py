"""Couche service : la logique métier. Ne connaît ni HTTP ni la base de données
(elle passe par le port StoryRepository) → testable facilement."""
from datetime import datetime, timezone
from typing import Optional

from backend.app.api.schemas import SourceLink, StoryOut
from core.domain import Category, Language, Mode, Story
from core.ports import StoryRepository


class StoryService:
    def __init__(self, repo: StoryRepository):
        self.repo = repo

    def _to_out(self, story: Story, lang: Language, mode: Mode, with_links: bool) -> StoryOut:
        summary = story.summary(mode, lang)
        if summary is None and mode == Mode.AI:
            summary = story.summary(Mode.FAST, lang)  # repli si le résumé IA manque
        links = []
        if with_links:
            links = [SourceLink(source=a.source, title=a.title, url=a.url, language=a.language)
                     for a in self.repo.get_articles(story.article_ids)]
        return StoryOut(id=story.id, title=story.title, category=story.category,
                        created_at=story.created_at, sources=story.sources,
                        languages=story.languages, language=lang, mode=mode,
                        summary=summary, links=links)

    def list_stories(self, lang: Language, mode: Mode,
                     category: Optional[Category] = None, limit: int = 50) -> list[StoryOut]:
        return [self._to_out(s, lang, mode, with_links=True)
                for s in self.repo.list_stories(category=category, limit=limit)]

    def get_story(self, story_id: str, lang: Language, mode: Mode) -> Optional[StoryOut]:
        story = self.repo.get_story(story_id)
        return self._to_out(story, lang, mode, with_links=True) if story else None

    def digest(self, lang: Language, mode: Mode, size: int = 10) -> list[StoryOut]:
        """Les événements du jour les plus couverts (le plus de sources différentes)."""
        today = datetime.now(timezone.utc).date()
        stories = self.repo.list_stories(day=today, limit=500) or self.repo.list_stories(limit=500)
        stories.sort(key=lambda s: (len(set(s.sources)), len(s.article_ids)), reverse=True)
        return [self._to_out(s, lang, mode, with_links=True) for s in stories[:size]]
