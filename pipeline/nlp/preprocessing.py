"""👤 Responsable : Personne B (NLP)
Découpage en phrases et tokenisation pour le français, l'arabe et l'anglais."""
import re
import unicodedata

from core.domain import Language

# Listes courtes de départ. TODO(B) : les compléter (ou utiliser celles de NLTK/spaCy).
STOPWORDS = {
    Language.FR: set("""a à au aux avec ce ces cette d dans de des du elle elles en et il ils
        je l la le les leur lui ma mais me même mes mon ne nos notre nous on ou où par pas
        pour qu que qui sa se ses son sur un une vos votre vous y été être avoir est sont
        était fait plus très tout tous comme aussi bien entre après avant depuis sans
        selon contre déjà ainsi car""".split()),
    Language.EN: set("""a an the and or but of to in on at for with by from as is are was
        were be been has have had it its this that these those he she they we you i not
        no will would can could said also after before about into over than then""".split()),
    Language.AR: set("""في من على إلى عن مع هذا هذه ذلك التي الذي الذين ما لا لم لن أن إن
        كان كانت قد كما أو ثم بعد قبل حيث هو هي هم نحن كل بين عند خلال""".split()),
}

ABBREVIATIONS = ["M.", "Mme.", "Dr.", "Mr.", "Mrs.", "St.", "etc.", "cf."]
_SPLIT = re.compile(r'(?<=[.!?؟…])["»”]?\s+')


def split_sentences(text: str) -> list[str]:
    t = text
    for i, ab in enumerate(ABBREVIATIONS):
        t = t.replace(ab, ab.replace(".", f"<P{i}>"))
    # "France.Emmanuel" -> "France. Emmanuel"
    t = re.sub(r"(?<=[^\W\d_]{2})\.(?=[A-ZÀ-Ý])", ". ", t)
    sentences = []
    for part in _SPLIT.split(t):
        for i, ab in enumerate(ABBREVIATIONS):
            part = part.replace(f"<P{i}>", ".")
        part = part.strip()
        if len(part.split()) >= 3:
            sentences.append(part)
    return sentences


def tokenize(text: str) -> list[str]:
    text = unicodedata.normalize("NFC", text.lower())
    return re.findall(r"[^\W_]+", text)


def content_words(text: str, language: Language) -> list[str]:
    stop = STOPWORDS.get(language, set())
    return [w for w in tokenize(text) if w not in stop and len(w) > 1]
