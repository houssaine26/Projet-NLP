from fastapi import APIRouter, Depends, Query

from backend.app.api.schemas import StoryOut
from backend.app.dependencies import get_story_service
from backend.app.services.story_service import StoryService
from core.domain import Language, Mode

router = APIRouter(tags=["digest"])


@router.get("/digest/today", response_model=list[StoryOut])
def today(lang: Language = Language.FR, mode: Mode = Mode.AI, size: int = Query(10, ge=1, le=50),
          service: StoryService = Depends(get_story_service)):
    return service.digest(lang, mode, size)
