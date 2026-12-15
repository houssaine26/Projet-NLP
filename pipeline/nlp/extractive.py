"""👤 Responsable : Personne B (NLP)

Résumé extractif ("mode Fast") : TextRank sur les phrases de tous les articles
d'une story. Repris du notebook du projet.
Limite assumée : un résumé extractif reste dans la langue d'origine des phrases.
"""
from typing import Optional

import networkx as nx
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from core.domain import Language, Mode
from core.ports import Summarizer
from pipeline.nlp.preprocessing import content_words, split_sentences


class TextRankSummarizer(Summarizer):
    mode = Mode.FAST

    def __init__(self, n_sentences: int = 2):
        self.n_sentences = n_sentences

    def summarize(self, texts: list[str], source_language: Language,
                  target_language: Language) -> Optional[str]:
        if source_language != target_language:
            return None  # l'extractif ne traduit pas
        sentences = [s for t in texts for s in split_sentences(t)]
        if not sentences:
            return None
        if len(sentences) <= self.n_sentences:
            return " ".join(sentences)
        vec = TfidfVectorizer(tokenizer=lambda s: content_words(s, source_language),
                              lowercase=False, token_pattern=None)
        try:
            matrix = vec.fit_transform(sentences)
        except ValueError:  # aucun mot plein
            return " ".join(sentences[: self.n_sentences])
        sim = cosine_similarity(matrix)
        np.fill_diagonal(sim, 0)
        scores = nx.pagerank(nx.from_numpy_array(sim), weight="weight")
        best = sorted(sorted(scores, key=scores.get, reverse=True)[: self.n_sentences])
        return " ".join(sentences[i] for i in best)
