"""👤 Responsable : Personne A (collecte)"""
import html
import re
from typing import Optional

import trafilatura

from pipeline.collector import http

_FOOTERS = [
    re.compile(r"The post .*? appeared first on .*?\.?\s*$", re.S),
    re.compile(r"L[’']article .*? est apparu en premier sur .*?\.?\s*$", re.S),
    re.compile(r"ظهرت المقالة .*? أولاً على .*?\.?\s*$", re.S),
]
# Ligne "Lire aussi | titre d'un autre article" (Challenge) : elle polluerait les résumés.
_READ_ALSO = re.compile(r"^[ \t]*Lire aussi[ \t\xa0]*[|:].*$", re.M | re.I)


def clean_html(raw: str) -> str:
    """HTML du flux → texte brut, sans le pied de page "The post … appeared first on …"
    ni les lignes "Lire aussi | …"."""
    text = trafilatura.extract(f"<html><body>{raw}</body></html>") or ""
    if not text:  # repli simple
        text = re.sub(r"<[^>]+>", " ", raw)
    text = html.unescape(text)
    for footer in _FOOTERS:
        text = footer.sub("", text)
    text = _READ_ALSO.sub("", text)
    text = re.sub(r"\n\s*\n+", "\n", text)  # lignes vides laissées par le nettoyage
    return re.sub(r"[ \t]+", " ", text).strip()


def extract_page(url: str) -> tuple[str, Optional[str]]:
    """Télécharge la page UNE fois : le texte de l'article (sans menus ni pubs), et le lien
    de la photo que la page annonce elle-même (og:image). La photo n'est pas téléchargée."""
    page = http.get(url).text
    text = trafilatura.extract(page, include_comments=False, include_tables=False) or ""
    metadata = trafilatura.extract_metadata(page)
    return text, metadata.image if metadata else None
