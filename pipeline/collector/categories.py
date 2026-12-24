"""Transforme les étiquettes des flux RSS (texte libre, 3 langues) en catégories du projet.

On compare mot par mot, jamais au milieu d'un mot : "art" ne doit pas être trouvé dans
"smart" ou "partenariat". Listes établies avec les étiquettes vues le 24/12/2026.
"""
import re
import unicodedata
from urllib.parse import urlparse

from core.domain import Category

# Le mot de l'étiquette COMMENCE par… ("econom" → économie, economy, economic)
PREFIXES = {
    Category.POLITICS: ["politi", "parlement", "gouvernement", "government", "diplomat", "ambassad",
                        "embassy", "election", "سياسة", "سياسي", "حكومة", "برلمان", "انتخاب", "دبلوماسي"],
    Category.ECONOMY: ["econom", "financ", "fintech", "business", "bours", "entreprise", "banque", "bank",
                       "invest", "industri", "automobile", "commerc", "agricult", "halieuti", "tourism",
                       "اقتصاد", "مقاول", "استثمار", "بورصة", "سياحة", "سياحي"],
    Category.SOCIETY: ["societe", "society", "social", "sante", "health", "education", "justice",
                       "مجتمع", "صحة", "صحي", "حوادث", "تعليم", "قضاء", "سجن", "مستشف"],
    Category.SPORT: ["sport", "foot", "رياضة", "رياضي", "كرة"],
    Category.CULTURE: ["cultur", "artist", "music", "musique", "cinema", "ثقاف", "فنون", "فنان", "سينما"],
    Category.TECH: ["tech", "numerique", "digital", "cyber", "scien", "تكنولوجي", "ذكاء", "رقمي", "رقمنة"],
    Category.WORLD: ["international", "دولي", "عالمي"],
}
# Le mot de l'étiquette est EXACTEMENT… (mots courts, présents au début de beaucoup d'autres)
EXACT = {
    Category.SOCIETY: ["medias", "امن"],
    Category.SPORT: ["cup"],
    Category.CULTURE: ["art", "arts", "people", "lifestyle", "فن"],
    Category.WORLD: ["monde", "world"],
}
# Simple indication de lieu : utilisée seulement si aucune étiquette n'est plus précise.
PLACES = {
    Category.WORLD: ["africa", "afrique", "europe", "asia", "asie", "americas", "algeria", "libya"],
    Category.SOCIETY: ["مراكش", "جهوي"],  # rubriques d'actualité locale de Kech24
}


def _normalize(text: str) -> str:
    """Minuscules, sans accents ni hamza : "Économie" → "economie", "إقتصاد" → "اقتصاد"."""
    decomposed = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def _words(tag: str) -> list[str]:
    """Les mots de l'étiquette, sans l'article arabe "ال" ("الصحة" → "صحة")."""
    words = re.findall(r"\w+", _normalize(tag))
    return [w[2:] if w.startswith("ال") and len(w) > 4 else w for w in words]


def _clean(table: dict[Category, list[str]]) -> dict[Category, tuple[str, ...]]:
    return {category: tuple(_normalize(w) for w in words) for category, words in table.items()}


_PREFIXES, _EXACT, _PLACES = _clean(PREFIXES), _clean(EXACT), _clean(PLACES)


def to_category(tags: list[str]) -> Category:
    """La première étiquette reconnue décide ; les lieux ne servent qu'en dernier recours."""
    all_words = [_words(tag) for tag in tags]
    for words in all_words:
        for category in Category:
            if any(w.startswith(_PREFIXES.get(category, ())) or w in _EXACT.get(category, ())
                   for w in words):
                return category
    for words in all_words:
        for category, places in _PLACES.items():
            if any(w in places for w in words):
                return category
    return Category.OTHER


def category_from_url(url: str) -> Category:
    """La rubrique dans l'adresse : https://fr.le360.ma/economie/titre… → économie.
    On ignore le dernier morceau : c'est le titre de l'article, pas une rubrique."""
    sections = [s for s in urlparse(url).path.split("/") if s][:-1]
    return to_category(sections)
