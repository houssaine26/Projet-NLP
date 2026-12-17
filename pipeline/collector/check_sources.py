"""👤 Personne A : vérifier chaque source avant de l'utiliser.

    python -m pipeline.collector.check_sources            # toutes les sources
    python -m pipeline.collector.check_sources hespress   # une seule

Pour chaque source : robots.txt autorise-t-il le flux ? Le flux répond-il ?
Combien d'articles ? Texte complet ou extrait ? Quelles catégories ?
"""
import sys
from pathlib import Path

import feedparser
import yaml

from pipeline.collector import http
from pipeline.collector.extract_text import clean_html

CONFIG = Path(__file__).parent / "sources.yaml"


def check(src: dict) -> None:
    print(f"\n=== {src['name']} ({src['language']}) — {src['rss']}")
    if not http.allowed(src["rss"]):
        print("  ❌ robots.txt interdit ce flux → ne pas l'utiliser")
        return
    print("  ✅ robots.txt : autorisé")
    try:
        feed = feedparser.parse(http.get(src["rss"]).content)
    except Exception as e:
        print(f"  ❌ flux inaccessible : {e}")
        return
    entries = feed.entries
    print(f"  articles dans le flux : {len(entries)}")
    if not entries:
        return
    e = entries[0]
    full = len(clean_html(e.content[0].value).split()) if e.get("content") else 0
    summary = len(clean_html(e.get("summary", "")).split())
    print(f"  1er article : {e.get('title', '')[:80]}")
    print(f"  mots dans content:encoded : {full} | dans l'extrait : {summary}")
    print(f"  → full_text_in_feed: {'true' if full > 150 else 'false'}  (config actuelle : "
          f"{str(src.get('full_text_in_feed', False)).lower()})")
    tags = sorted({t.get('term', '') for x in entries for t in x.get('tags', [])})
    print(f"  catégories vues : {tags[:15]}")
    if not full:
        ok = http.allowed(e.link)
        print(f"  page de l'article autorisée par robots.txt : {'✅' if ok else '❌'}")


if __name__ == "__main__":
    sources = yaml.safe_load(CONFIG.read_text(encoding="utf-8"))["sources"]
    wanted = set(sys.argv[1:])
    for s in sources:
        if not wanted or s["name"] in wanted:
            check(s)
    print("\nN'oubliez pas : lire aussi les conditions d'utilisation de chaque site (voir README de la collecte).")
