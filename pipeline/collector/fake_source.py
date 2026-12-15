"""Source factice : lit data/sample_articles.json.
Permet à toute l'équipe de travailler avant que la vraie collecte soit prête."""
import json
from pathlib import Path

from core.domain import Article
from core.ports import ArticleSource

SAMPLE = Path(__file__).resolve().parents[2] / "data" / "sample_articles.json"


class FakeSource(ArticleSource):
    name = "exemple"

    def __init__(self, path: Path = SAMPLE):
        self.path = path

    def fetch(self) -> list[Article]:
        data = json.loads(self.path.read_text(encoding="utf-8"))
        return [Article(**a) for a in data]
