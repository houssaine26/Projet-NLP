"""👤 Responsable : Personne B (NLP)"""
from core.domain import Language


def detect_language(text: str) -> Language:
    """Version simple : présence de caractères arabes, sinon fr/en par mots fréquents.
    TODO(B) : remplacer par langdetect ou fastText si besoin."""
    arabic = sum("؀" <= c <= "ۿ" for c in text)
    if arabic > 0.3 * max(1, sum(c.isalpha() for c in text)):
        return Language.AR
    words = text.lower().split()
    fr = sum(w in {"le", "la", "les", "des", "est", "une", "et", "du"} for w in words)
    en = sum(w in {"the", "and", "is", "of", "to", "in", "a"} for w in words)
    return Language.FR if fr >= en else Language.EN
