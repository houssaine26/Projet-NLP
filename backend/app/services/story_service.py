"""Couche service : la logique métier. Ne connaît ni HTTP ni la base de données
(elle passe par le port StoryRepository) → testable facilement."""
from collections import Counter
from datetime import date, datetime, timezone
from typing import Optional

from backend.app.api.schemas import SourceLink, Stats, StoryDetail, StoryOut, SummaryOut
from core.domain import Article, Category, Language, Mode, Story
from core.ports import StoryRepository

ALL = 10_000  # "toutes les stories" : le port demande toujours une limite


class StoryService:
    def __init__(self, repo: StoryRepository):
        self.repo = repo

    # --- Cas d'usage ---------------------------------------------------------------

    def list_stories(self, lang: Language, mode: Mode, category: Optional[Category] = None,
                     limit: int = 50, day: Optional[date] = None, offset: int = 0) -> list[StoryOut]:
        """Les stories les plus récentes, filtrées si besoin par catégorie et par jour (UTC)."""
        stories = self.repo.list_stories(category=category, day=day, limit=offset + limit)
        return self._to_list(stories[offset:], lang, mode)

    def get_story(self, story_id: str, lang: Language, mode: Mode) -> Optional[StoryDetail]:
        story = self.repo.get_story(story_id)
        if story is None:
            return None
        return StoryDetail(
            **self._to_list([story], lang, mode)[0].model_dump(),
            fast=self._best(story, Mode.FAST, lang),
            ai=self._best(story, Mode.AI, lang),
            summaries=[self._summary(story, m, language, language)
                       for m, by_language in story.summaries.items() for language in by_language])

    def digest(self, lang: Language, mode: Mode, size: int = 10) -> list[StoryOut]:
        """Les événements les plus couverts (le plus de sources différentes) d'aujourd'hui,
        ou à défaut du dernier jour disponible."""
        stories = self.repo.list_stories(day=datetime.now(timezone.utc).date(), limit=ALL)
        if not stories and (latest := self.repo.list_stories(limit=1)):
            stories = self.repo.list_stories(day=latest[0].created_at.date(), limit=ALL)
        stories.sort(key=lambda s: (len(set(s.sources)), len(s.article_ids)), reverse=True)
        return self._to_list(stories[:size], lang, mode)

    def stats(self) -> Stats:
        stories = self.repo.list_stories(limit=ALL)
        articles = self.repo.get_articles([i for s in stories for i in s.article_ids])
        return Stats(
            articles=len(articles), stories=len(stories),
            multi_source_stories=sum(len(set(s.sources)) > 1 for s in stories),
            multi_language_stories=sum(len(set(s.languages)) > 1 for s in stories),
            by_source=Counter(a.source for a in articles),
            by_language=Counter(a.language.value for a in articles),
            by_category=Counter(s.category.value for s in stories),
            last_update=max((s.created_at for s in stories), default=None))

    # --- Comparaison Rapide / IA ----------------------------------------------------

    def _best(self, story: Story, mode: Mode, lang: Language) -> Optional[SummaryOut]:
        """Le résumé de CE mode : dans la langue demandée, sinon dans une langue de la story."""
        for language in [lang, *story.languages, *Language]:
            if story.summary(mode, language):
                return self._summary(story, mode, language, lang)
        return None

    @staticmethod
    def _summary(story: Story, mode: Mode, language: Language, asked: Language) -> SummaryOut:
        return SummaryOut(text=story.summary(mode, language), mode=mode, language=language,
                          is_fallback=language != asked, translated=language not in story.languages)

    # --- Conversion pour l'API ------------------------------------------------------

    def _to_list(self, stories: list[Story], lang: Language, mode: Mode) -> list[StoryOut]:
        # Une seule lecture des articles pour toute la liste, au lieu d'une par story
        articles = self.repo.get_articles([i for s in stories for i in s.article_ids])
        by_id = {a.id: a for a in articles}
        return [self._to_out(s, [by_id[i] for i in s.article_ids if i in by_id], lang, mode)
                for s in stories]

    def _to_out(self, story: Story, articles: list[Article], lang: Language, mode: Mode) -> StoryOut:
        summary = story.summary(mode, lang)
        if summary is None and mode == Mode.AI:
            summary = story.summary(Mode.FAST, lang)  # repli si le résumé IA manque
            mode = Mode.FAST if summary else mode
        title, title_language = self._title(story, articles, lang)
        # Pas de photo sans crédit : on retrouve l'article (donc la source) dont elle vient
        photo = next((a for a in articles if a.image_url and a.image_url == story.image_url), None)
        return StoryOut(id=story.id, title=title, title_language=title_language,
                        category=story.category, created_at=story.created_at,
                        sources=story.sources, languages=story.languages,
                        language=lang, mode=mode, summary=summary,
                        links=[SourceLink(source=a.source, title=a.title, url=a.url,
                                          language=a.language) for a in articles],
                        image_url=photo.image_url if photo else None,
                        image_source=photo.source if photo else None)

    @staticmethod
    def _title(story: Story, articles: list[Article], lang: Language) -> tuple[str, Language]:
        """Le titre d'un article dans la langue demandée s'il y en a un, sinon celui de la story."""
        for a in articles:
            if a.language == lang:
                return a.title, lang
        for a in articles:
            if a.title == story.title:
                return story.title, a.language
        return story.title, story.languages[0] if story.languages else lang
