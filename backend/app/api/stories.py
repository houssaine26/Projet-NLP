"""Couche API : reçoit la requête HTTP, appelle le service, renvoie du JSON. Aucune logique ici."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from backend.app.api.schemas import StoryOut
from backend.app.dependencies import get_story_service
from backend.app.services.story_service import StoryService
from core.domain import Category, Language, Mode

router = APIRouter(tags=["stories"])


@router.get("/stories", response_model=list[StoryOut])
def list_stories(lang: Language = Language.FR, mode: Mode = Mode.AI,
                 category: Optional[Category] = None, limit: int = 50,
                 service: StoryService = Depends(get_story_service)):
    return service.list_stories(lang, mode, category, limit)


@router.get("/stories/{story_id}", response_model=StoryOut)
def get_story(story_id: str, lang: Language = Language.FR, mode: Mode = Mode.AI,
              service: StoryService = Depends(get_story_service)):
    story = service.get_story(story_id, lang, mode)
    if story is None:
        raise HTTPException(404, "Story introuvable")
    return story
