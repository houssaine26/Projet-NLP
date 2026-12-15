from core.domain import Language
from pipeline.nlp.extractive import TextRankSummarizer
from pipeline.nlp.preprocessing import split_sentences

TEXT_FR = ("Le club a gagné le match samedi soir. Les supporters ont fêté la victoire "
           "dans les rues. L'entraîneur a salué le travail de ses joueurs. Le prochain "
           "match aura lieu la semaine prochaine.")


def test_split_sentences_fr():
    assert len(split_sentences(TEXT_FR)) == 4


def test_split_sentences_missing_space():
    assert split_sentences("Il est arrivé en France.Emmanuel Macron a parlé hier soir.") == [
        "Il est arrivé en France.", "Emmanuel Macron a parlé hier soir."]


def test_textrank_returns_sentences_from_text():
    summary = TextRankSummarizer(n_sentences=2).summarize([TEXT_FR], Language.FR, Language.FR)
    assert summary and all(s in TEXT_FR for s in split_sentences(summary))


def test_textrank_does_not_translate():
    assert TextRankSummarizer().summarize([TEXT_FR], Language.FR, Language.EN) is None
