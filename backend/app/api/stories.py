"""Couche API : reçoit la requête HTTP, appelle le service, renvoie du JSON. Aucune logique ici."""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from backend.app.api.schemas import Stats, StoryDetail, StoryOut
from backend.app.dependencies import get_story_service
from backend.app.services.story_service import StoryService
from core.domain import Category, Language, Mode

router = APIRouter(tags=["stories"])


@router.get("/stories", response_model=list[StoryOut])
def list_stories(lang: Language = Language.FR, mode: Mode = Mode.AI,
                 category: Optional[Category] = None, day: Optional[date] = None,
                 limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0),
                 service: StoryService = Depends(get_story_service)):
    return service.list_stories(lang, mode, category, limit, day, offset)


@router.get("/stories/{story_id}", response_model=StoryDetail)
def get_story(story_id: str, lang: Language = Language.FR, mode: Mode = Mode.AI,
              service: StoryService = Depends(get_story_service)):
    story = service.get_story(story_id, lang, mode)
    if story is None:
        raise HTTPException(404, "Story introuvable")
    return story


@router.get("/stats", response_model=Stats)
def stats(service: StoryService = Depends(get_story_service)):
    return service.stats()
