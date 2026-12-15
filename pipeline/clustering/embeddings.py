"""👤 Responsable : Personne C (regroupement + backend)

Regroupe les articles qui parlent du même événement, même dans des langues différentes.
Idée :
1. encoder titre + début de l'article avec un modèle multilingue
   (ex. sentence-transformers "paraphrase-multilingual-MiniLM-L12-v2")
2. similarité cosinus entre articles des dernières 48 h
3. regroupement (ex. AgglomerativeClustering avec distance_threshold, ou seuil + composantes connexes)
4. titre de la story = titre de l'article le plus central ; catégorie = la plus fréquente
"""
from core.domain import Article, Story
from core.ports import StoryClusterer


class EmbeddingClusterer(StoryClusterer):
    def __init__(self, threshold: float = 0.6):
        self.threshold = threshold  # TODO(C) : régler sur des exemples réels

    def group(self, articles: list[Article]) -> list[Story]:
        raise NotImplementedError("EmbeddingClusterer.group — à faire par C")
