"""👤 Responsable : Personne B (NLP)

Résumé abstractif ("mode AI") avec des modèles pré-entraînés du Hugging Face Hub :
- même langue    : csebuetnlp/mT5_multilingual_XLSum  (45 langues dont ar, fr, en)
- autre langue   : csebuetnlp/mT5_m2m_crossSum         (TODO(B), voir la fiche du modèle)
Licence des modèles XL-Sum : CC BY-NC-SA 4.0 (usage non commercial : OK pour l'école).

⚠️ transformers v5 ne supporte plus pipeline("summarization") :
on charge le tokenizer et le modèle directement.
Dépendances : pip install -r requirements-ml.txt
"""
import os
import re
from typing import Optional

from core.domain import Language, Mode
from core.ports import Summarizer

XLSUM = "csebuetnlp/mT5_multilingual_XLSum"


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip())


class Mt5Summarizer(Summarizer):
    mode = Mode.AI

    def __init__(self, model_name: str = XLSUM, device: Optional[str] = None):
        # Sinon transformers télécharge en arrière-plan une 2e copie du modèle (2,3 Go,
        # format safetensors) et le programme ne se termine pas avant la fin.
        os.environ.setdefault("DISABLE_SAFETENSORS_CONVERSION", "true")
        import torch
        from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
        self.torch = torch
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSeq2SeqLM.from_pretrained(model_name).to(self.device).eval()

    def summarize(self, texts: list[str], source_language: Language,
                  target_language: Language) -> Optional[str]:
        if source_language != target_language:
            return None  # TODO(B) : CrossSumSummarizer pour les autres langues
        # Plusieurs articles : on concatène (le modèle tronque à 512 tokens).
        # TODO(B) : meilleure stratégie ? (article le plus central, début de chaque article…)
        return self.generate([" ".join(texts)])[0]

    def generate(self, texts: list[str]) -> list[str]:
        """Un résumé par texte, en un seul lot (utilisé aussi par evaluation/evaluate.py)."""
        enc = self.tokenizer([_clean(t) for t in texts], return_tensors="pt", padding=True,
                             truncation=True, max_length=512).to(self.device)
        with self.torch.no_grad():
            ids = self.model.generate(**enc, max_length=84, num_beams=4,
                                      no_repeat_ngram_size=2)
        return self.tokenizer.batch_decode(ids, skip_special_tokens=True,
                                           clean_up_tokenization_spaces=False)


class CrossSumSummarizer(Summarizer):
    """TODO(B) : résumer dans une autre langue avec csebuetnlp/mT5_m2m_crossSum.
    Le code d'utilisation (choix de la langue cible) est sur la fiche du modèle :
    https://huggingface.co/csebuetnlp/mT5_m2m_crossSum"""
    mode = Mode.AI

    def summarize(self, texts, source_language, target_language):
        raise NotImplementedError
