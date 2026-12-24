"""Tests du regroupement avec un faux encodeur : ni internet, ni modèle à télécharger."""
import subprocess
import sys
from datetime import datetime, timedelta, timezone

import numpy as np

from core.domain import Article, Category, Language
from pipeline.clustering import embeddings
from pipeline.clustering.embeddings import EmbeddingClusterer

NOW = datetime(2026, 12, 15, 12, tzinfo=timezone.utc)


def article(id, title, language=Language.FR, hours=0, **kw):
    return Article(id=id, source=kw.pop("source", f"src-{id}"), url=f"https://example.com/{id}",
                   title=title, text=title, language=language,
                   published_at=NOW + timedelta(hours=hours), **kw)


def fake_encoder(texts):
    """Le titre contient l'angle du vecteur en degrés : similarité = cos(écart des angles)."""
    angles = np.radians([float(t.split(".")[0]) for t in texts])
    return np.column_stack([np.cos(angles), np.sin(angles)])


def group(articles, threshold=0.6):
    return EmbeddingClusterer(threshold, encoder=fake_encoder).group(articles)


def test_similar_articles_are_grouped_across_languages():
    stories = group([article("fr", "0", Language.FR), article("ar", "10", Language.AR),
                     article("en", "20", Language.EN), article("other", "90")])
    assert [s.article_ids for s in stories] == [["fr", "ar", "en"], ["other"]]
    assert stories[0].languages == [Language.FR, Language.AR, Language.EN]


def test_threshold_decides_the_grouping():
    pair = [article("a", "0"), article("b", "40")]  # similarité : cos(40°) ≈ 0.77
    assert len(group(pair, threshold=0.7)) == 1
    assert len(group(pair, threshold=0.8)) == 2


def test_empty_list_and_single_article():
    assert group([]) == []
    assert [s.article_ids for s in group([article("a", "0")])] == [["a"]]


def test_story_id_is_set_on_articles_and_stable():
    articles = [article("a", "0"), article("b", "5"), article("c", "90")]
    stories = group(articles)
    assert articles[0].story_id == articles[1].story_id == stories[0].id
    assert articles[2].story_id == stories[1].id != stories[0].id
    assert {s.id for s in group(articles[::-1])} == {s.id for s in stories}


def test_story_fields():
    story, = group([
        article("a", "0", source="s1", category=Category.OTHER),
        article("b", "10", source="s1", category=Category.OTHER, hours=3),  # au centre
        article("c", "20", source="s2", category=Category.SPORT, language=Language.EN),
    ])
    assert story.title == "10"
    assert story.category == Category.SPORT  # OTHER est ignorée, même majoritaire
    assert story.sources == ["s1", "s2"]
    assert story.languages == [Language.FR, Language.EN]
    assert story.created_at == NOW + timedelta(hours=3)


def test_most_frequent_category_wins_and_other_is_the_fallback():
    cats = [Category.SPORT, Category.TECH, Category.TECH]
    assert group([article(str(i), "0", category=c) for i, c in enumerate(cats)])[0].category == Category.TECH
    assert group([article("a", "0"), article("b", "0")])[0].category == Category.OTHER


def test_48h_window():
    assert len(group([article("a", "0"), article("b", "0", hours=48)])) == 1
    assert len(group([article("a", "0"), article("b", "0", hours=49)])) == 2


def test_48h_window_is_not_bypassed_by_intermediate_articles():
    """Même avec beaucoup d'articles entre les deux, aucun groupe ne s'étale sur plus de 48 h."""
    articles = [article(str(h), "0", hours=h) for h in range(0, 97, 8)]
    dates = {a.id: a.published_at for a in articles}
    for story in group(articles):
        times = [dates[i] for i in story.article_ids]
        assert max(times) - min(times) <= timedelta(hours=48)


def test_threshold_from_environment(monkeypatch):
    monkeypatch.delenv("CLUSTER_THRESHOLD", raising=False)
    assert EmbeddingClusterer().threshold == 0.55
    monkeypatch.setenv("CLUSTER_THRESHOLD", "0.75")
    assert EmbeddingClusterer().threshold == 0.75
    assert EmbeddingClusterer(0.5).threshold == 0.5  # le constructeur est prioritaire


def test_title_and_lead_count_for_half_each():
    a = article("a", "0")
    a.text = "90"
    vector, = embeddings.embed([a], fake_encoder)
    assert np.allclose(vector, [np.cos(np.pi / 4), np.sin(np.pi / 4)])  # à mi-chemin : 45°


def test_lead_is_cut():
    received = []
    a = article("a", "Titre")
    a.text = " ".join(f"m{i}" for i in range(300))
    embeddings.embed([a], lambda texts: received.extend(texts) or np.ones((len(texts), 2)))
    assert received[0] == "Titre" and received[1].endswith(f"m{embeddings.LEAD_WORDS - 1}")


def test_common_part_is_removed_from_a_full_day_of_news():
    """30 articles presque identiques (0° ou 20°) : seuls, ils seraient tous réunis."""
    articles = [article(f"{angle}-{i}", str(angle)) for angle in (0, 20) for i in range(15)]
    assert len(group(articles[:5] + articles[-5:])) == 1
    assert len(group(articles)) == 2


def test_model_is_loaded_lazily_and_once(monkeypatch):
    loads = []
    monkeypatch.setattr(embeddings, "load_encoder", lambda: loads.append(1) or fake_encoder)
    clusterer = EmbeddingClusterer()
    assert loads == []
    clusterer.group([article("a", "0")])
    clusterer.group([article("b", "0")])
    assert loads == [1]


def test_import_does_not_need_ml_libraries():
    """La CI n'installe pas torch : importer le module ne doit pas le charger."""
    code = ("import sys, pipeline.clustering.embeddings; "
            "sys.exit(any(m in sys.modules for m in ('torch', 'sentence_transformers')))")
    assert subprocess.run([sys.executable, "-c", code]).returncode == 0


def test_story_image_is_the_most_central_one_available():
    def image(**urls):
        return group([article(i, angle, image_url=urls.get(i))
                      for i, angle in [("side", "0"), ("center", "12"), ("far", "30")]])[0].image_url
    assert image(side="side.jpg", center="center.jpg", far="far.jpg") == "center.jpg"
    assert image(side="side.jpg", far="far.jpg") == "side.jpg"  # l'article central n'a pas de photo
    assert image() is None
