"""Regroupement factice : 1 article = 1 story. Sert à faire tourner le pipeline
en attendant le vrai regroupement."""
from datetime import datetime, timezone

from core.domain import Article, Story
from core.ports import StoryClusterer


class OneArticlePerStory(StoryClusterer):
    def group(self, articles: list[Article]) -> list[Story]:
        stories = []
        for a in articles:
            a.story_id = f"s-{a.id}"
            stories.append(Story(id=a.story_id, title=a.title, category=a.category,
                                 created_at=datetime.now(timezone.utc),
                                 article_ids=[a.id], sources=[a.source],
                                 languages=[a.language]))
        return stories
