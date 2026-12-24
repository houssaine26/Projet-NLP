import pytest

pd = pytest.importorskip("pandas")  # dans requirements-ml.txt, absents de la CI
pytest.importorskip("rouge_score")

from core.domain import Language
from evaluation import evaluate as ev


def test_rouge_keeps_accents_and_arabic():
    assert ev.rouge("été à Rabat", "ete a Rabat")["ROUGE-1"] == pytest.approx(100 / 3)
    assert ev.rouge("سوق أسبوعي جديد", "سوق أسبوعي جديد")["ROUGE-L"] == pytest.approx(100)


def test_rouge_ignores_arabic_short_vowels():
    assert ev.rouge("انتُخب الرئيس", "انتخب الرئيس")["ROUGE-1"] == pytest.approx(100)


class FakeModel:
    def generate(self, texts):
        return [t.upper() for t in texts]


def test_batches_keep_article_order():
    texts = ["un texte long ici", "a", "moyen texte", "bb", "ccc"]
    assert ev.summarize_mt5(FakeModel(), texts, batch_size=2) == [t.upper() for t in texts]


def test_evaluate_compares_all_methods(monkeypatch, tmp_path):
    text = ("Le club a gagné le match samedi. Les supporters ont fêté la victoire. "
            "Le prochain match du club aura lieu dimanche.")
    monkeypatch.setattr(ev, "load_test", lambda language, n: pd.DataFrame(
        {"id": ["1"], "text": [text], "summary": ["Le club a gagné le match samedi."]}))
    details = ev.evaluate([Language.FR], 1, model=FakeModel())
    scores = details.set_index("méthode")["ROUGE-1"]
    assert set(scores.index) == {"Lead-1", "TextRank-1", "Lead-2", "TextRank-2", "mT5"}
    assert scores["Lead-1"] == pytest.approx(100)
    assert scores["Lead-2"] < 100
