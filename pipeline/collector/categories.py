"""Transforme les catégories des flux RSS (texte libre, 3 langues) en catégories du projet.
TODO(A) : compléter avec les étiquettes réellement vues dans les flux (check_sources les affiche)."""
from core.domain import Category

KEYWORDS = {
    Category.POLITICS: ["polit", "سياسة", "parlement", "gouvernement", "diplomat"],
    Category.ECONOMY: ["econom", "écono", "اقتصاد", "finance", "business", "bourse", "entreprise"],
    Category.SOCIETY: ["société", "societe", "society", "مجتمع", "social", "santé", "health", "éducation"],
    Category.SPORT: ["sport", "رياضة", "football", "foot"],
    Category.CULTURE: ["culture", "ثقافة", "art", "music", "cinéma", "فن"],
    Category.TECH: ["tech", "numérique", "digital", "تكنولوجيا", "science"],
    Category.WORLD: ["monde", "world", "international", "دولي", "عالم", "afrique", "africa"],
}


def to_category(tags: list[str]) -> Category:
    for tag in tags:
        t = tag.lower()
        for category, words in KEYWORDS.items():
            if any(w in t for w in words):
                return category
    return Category.OTHER
