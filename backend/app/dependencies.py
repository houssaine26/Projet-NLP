from functools import lru_cache

from backend.app.services.story_service import StoryService
from storage.factory import get_repository


@lru_cache
def get_story_service() -> StoryService:
    return StoryService(get_repository())
