"""👤 Responsable : Personne C (regroupement + backend)

Regroupe les articles qui parlent du même événement, même dans des langues différentes.

Idée, en trois étapes :
1. embedding : un modèle multilingue transforme chaque article en vecteur ; deux textes de
   même sens ont des vecteurs proches, quelle que soit leur langue ;
2. similarité cosinus : on mesure la proximité de chaque paire de vecteurs (1 = même sens),
   après avoir retiré ce que tous les articles ont en commun ("actualité marocaine") ;
3. seuil : on fusionne les groupes tant que leur similarité moyenne dépasse le seuil.
"""
import hashlib
import os
from collections import Counter
from datetime import timedelta
from functools import lru_cache
from typing import Callable, Optional, Sequence

import numpy as np
from sklearn.cluster import AgglomerativeClustering
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import normalize

from core.domain import Article, Category, Story
from core.ports import StoryClusterer

MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
DEFAULT_THRESHOLD = 0.55  # réglé sur 136 vrais articles (19/12/2026), 16 événements annotés
THRESHOLD_ENV = "CLUSTER_THRESHOLD"
WINDOW = timedelta(hours=48)
LEAD_WORDS = 60           # le premier paragraphe d'un article de presse dit l'essentiel
MIN_TO_CENTER = 30        # en dessous, la moyenne ne représente pas "l'actualité du jour"
FORBIDDEN_DISTANCE = 1e6  # distance "infinie" : interdit de réunir deux articles

# Un encodeur : une liste de textes → une matrice (un vecteur par texte)
Encoder = Callable[[list[str]], np.ndarray]


@lru_cache  # un seul exemplaire du modèle en mémoire, même si deux étapes l'utilisent
def load_encoder() -> Encoder:
    """Charge le vrai modèle. Import ici, et pas en haut du fichier : l'installation de
    base et la CI fonctionnent ainsi sans torch ni sentence-transformers."""
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer(MODEL_NAME)
    return lambda texts: model.encode(texts, normalize_embeddings=True, show_progress_bar=False)


def embed(articles: list[Article], encoder: Encoder) -> np.ndarray:
    """Un vecteur par article : la moyenne du vecteur du titre et de celui du premier
    paragraphe. Le titre compte ainsi pour moitié, au lieu d'être noyé dans le texte."""
    titles = [a.title for a in articles]
    leads = [" ".join(a.text.split()[:LEAD_WORDS]) for a in articles]
    vectors = normalize(encoder(titles + leads))
    return normalize(vectors[:len(articles)] + vectors[len(articles):])


def story_id(articles: Sequence[Article]) -> str:
    """Identifiant stable : les mêmes articles donnent le même id, quel que soit leur ordre."""
    key = "|".join(sorted(a.id for a in articles))
    return "s-" + hashlib.sha1(key.encode("utf-8")).hexdigest()[:16]


class EmbeddingClusterer(StoryClusterer):
    def __init__(self, threshold: Optional[float] = None, encoder: Optional[Encoder] = None):
        """threshold : similarité minimale ; sinon variable CLUSTER_THRESHOLD, sinon 0.55.
        encoder : injectable, pour que les tests n'aient jamais à télécharger le modèle."""
        if threshold is None:
            threshold = float(os.getenv(THRESHOLD_ENV, DEFAULT_THRESHOLD))
        self.threshold = threshold
        self._encoder = encoder

    def group(self, articles: list[Article]) -> list[Story]:
        if not articles:
            return []
        similarity = self.similarities(articles)
        labels = self._cluster(similarity, articles)
        stories = []
        for label in dict.fromkeys(labels):  # labels uniques, dans l'ordre d'apparition
            members = np.flatnonzero(labels == label)
            stories.append(self._to_story([articles[i] for i in members],
                                          similarity[np.ix_(members, members)]))
        return stories

    def similarities(self, articles: list[Article]) -> np.ndarray:
        """Matrice des similarités cosinus : la case [i, j] compare les articles i et j."""
        if self._encoder is None:
            self._encoder = load_encoder()  # chargement paresseux, une seule fois
        vectors = embed(articles, self._encoder)
        if len(articles) >= MIN_TO_CENTER:
            # Tous parlent du Maroc, donc tous se ressemblent un peu. Retirer le vecteur moyen
            # enlève cette part commune : il reste ce qui distingue les événements.
            vectors = vectors - vectors.mean(axis=0)
        return cosine_similarity(vectors)

    def _cluster(self, similarity: np.ndarray, articles: list[Article]) -> np.ndarray:
        """Retourne un numéro de groupe par article (regroupement hiérarchique)."""
        if len(articles) == 1:
            return np.array([0])  # sklearn exige au moins deux éléments
        distance = np.clip(1 - similarity, 0, None)
        # Plus de 48 h d'écart : distance énorme, donc la moyenne du groupe dépasse toujours
        # le seuil et deux articles trop éloignés ne finissent jamais dans la même story.
        times = np.array([a.published_at.timestamp() for a in articles])
        gaps = np.abs(times[:, None] - times[None, :])
        distance[gaps > WINDOW.total_seconds()] = FORBIDDEN_DISTANCE
        # "precomputed" : on fournit nos distances cosinus, déjà corrigées par la fenêtre de 48 h
        model = AgglomerativeClustering(n_clusters=None, metric="precomputed", linkage="average",
                                        distance_threshold=1 - self.threshold)
        return model.fit_predict(distance)

    def _to_story(self, articles: list[Article], similarity: np.ndarray) -> Story:
        """Construit la story d'un groupe et note son id sur chaque article."""
        # Article central = le plus similaire aux autres. On retire la diagonale (similarité
        # avec soi-même) ; la somme donne le même classement que la moyenne.
        centrality = similarity.sum(axis=1) - similarity.diagonal()
        central = int(np.argmax(centrality))
        # Photo : celle de l'article le plus central parmi ceux qui en ont une
        by_centrality = [articles[i] for i in np.argsort(-centrality, kind="stable")]
        image_url = next((a.image_url for a in by_centrality if a.image_url), None)
        categories = Counter(a.category for a in articles if a.category != Category.OTHER)
        story = Story(
            id=story_id(articles),
            title=articles[central].title,
            category=categories.most_common(1)[0][0] if categories else Category.OTHER,
            created_at=max(a.published_at for a in articles),
            article_ids=[a.id for a in articles],
            sources=list(dict.fromkeys(a.source for a in articles)),  # sans doublons, ordre gardé
            languages=list(dict.fromkeys(a.language for a in articles)),
            image_url=image_url,
        )
        for article in articles:
            article.story_id = story.id
        return story
