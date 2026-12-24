"""👤 Responsable : Personne B (NLP)

Extractif (TextRank) contre modèle pré-entraîné (mT5), sur le jeu de test de XL-Sum :
de vrais articles de la BBC en fr, ar et en, avec un résumé écrit par un journaliste.
mT5 a été entraîné sur la partie "train" de XL-Sum, pas sur ces articles de test.

    python -m evaluation.evaluate             # 200 articles par langue (GPU conseillé)
    python -m evaluation.evaluate --n 20      # essai rapide
    python -m evaluation.evaluate --no-ai     # méthodes extractives seulement, sans GPU

Résultats dans docs/evaluation/ : tableau (rouge.md), graphique (rouge.png) et
scores de chaque article (rouge_details.csv).
Dépendances : pip install -r requirements-ml.txt
"""
import argparse
import re
import time
from pathlib import Path

import pandas as pd
from rouge_score import rouge_scorer

from core.domain import Language
from pipeline.nlp.extractive import TextRankSummarizer
from pipeline.nlp.preprocessing import split_sentences, tokenize

CONFIGS = {Language.FR: "french", Language.AR: "arabic", Language.EN: "english"}
METRICS = {"rouge1": "ROUGE-1", "rouge2": "ROUGE-2", "rougeL": "ROUGE-L"}
SEED = 42
OUT = Path(__file__).resolve().parents[1] / "docs" / "evaluation"
_DIACRITICS = re.compile(r"[\u064B-\u0652\u0670\u0640]")  # voyelles brèves et tatweel


class RougeTokenizer:
    """Le tokeniseur par défaut de rouge_score supprime tout ce qui n'est pas ASCII
    (accents, arabe). On garde celui du projet, sans les voyelles brèves de l'arabe :
    sinon « انتُخب » serait coupé en deux mots."""

    def tokenize(self, text: str) -> list[str]:
        return tokenize(_DIACRITICS.sub("", text))


SCORER = rouge_scorer.RougeScorer(list(METRICS), tokenizer=RougeTokenizer())


def rouge(reference: str, summary: str) -> dict[str, float]:
    """F1 en %."""
    scores = SCORER.score(reference, summary)
    return {name: 100 * scores[m].fmeasure for m, name in METRICS.items()}


def load_test(language: Language, n: int) -> pd.DataFrame:
    """Le dépôt d'origine utilise un script que `datasets` n'exécute plus :
    on lit la conversion Parquet faite par Hugging Face (mêmes articles)."""
    from huggingface_hub import hf_hub_download
    path = hf_hub_download("csebuetnlp/xlsum", f"{CONFIGS[language]}/test/0000.parquet",
                           repo_type="dataset", revision="refs/convert/parquet")
    test = pd.read_parquet(path)
    return test.sample(n=min(n, len(test)), random_state=SEED).reset_index(drop=True)


def summarize_mt5(model, texts: list[str], batch_size: int) -> list[str]:
    """Par lots de longueurs proches, pour perdre moins de temps en remplissage."""
    order = sorted(range(len(texts)), key=lambda i: len(texts[i]))
    out = [""] * len(texts)
    for start in range(0, len(order), batch_size):
        batch = order[start:start + batch_size]
        for i, summary in zip(batch, model.generate([texts[i] for i in batch])):
            out[i] = summary
        done = min(start + batch_size, len(order))
        if done % (5 * batch_size) == 0 or done == len(order):
            print(f"   mT5 {done}/{len(order)}", flush=True)
    return out


def evaluate(languages: list[Language], n: int, model=None, batch_size: int = 8) -> pd.DataFrame:
    """Une ligne par (langue, méthode, article)."""
    rows = []
    for language in languages:
        test = load_test(language, n)
        texts = test["text"].tolist()
        # 1 phrase = longueur des références XL-Sum ; 2 phrases = réglage du site
        methods = {}
        for k in (1, 2):
            textrank = TextRankSummarizer(n_sentences=k)
            methods[f"Lead-{k}"] = lambda k=k: [
                " ".join(split_sentences(t)[:k]) for t in texts]
            methods[f"TextRank-{k}"] = lambda tr=textrank: [
                tr.summarize([t], language, language) or "" for t in texts]
        if model:
            methods["mT5"] = lambda: summarize_mt5(model, texts, batch_size)
        for name, run in methods.items():
            t0 = time.time()
            summaries = run()
            ms = 1000 * (time.time() - t0) / len(texts)
            print(f"{language.value} {name:11s} {ms:7.1f} ms/article", flush=True)
            for i, summary in enumerate(summaries):
                rows.append({"langue": language.value, "méthode": name, "id": test["id"][i],
                             **rouge(test["summary"][i], summary),
                             "mots": len(summary.split()), "ms/article": ms})
    return pd.DataFrame(rows)


def table(details: pd.DataFrame) -> pd.DataFrame:
    return (details.groupby(["langue", "méthode"], sort=False)
            [[*METRICS.values(), "mots", "ms/article"]].mean())


def save(details: pd.DataFrame, device: str, out: Path = OUT) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out.mkdir(parents=True, exist_ok=True)
    details.drop(columns="ms/article").round(2).to_csv(out / "rouge_details.csv", index=False)
    means = table(details)
    n = details.groupby("langue")["id"].nunique()

    lines = ["# ROUGE : extractif contre modèle pré-entraîné", "",
             "Jeu de test XL-Sum, " + ", ".join(f"{v} articles {k}" for k, v in n.items())
             + f" (tirage fixe, seed {SEED}). F1 moyen en %, sans racinisation. "
             + f"Appareil : {device}.", "",
             "| Langue | Méthode | ROUGE-1 | ROUGE-2 | ROUGE-L | Mots | ms/article |",
             "|---|---|---|---|---|---|---|"]
    for (language, method), r in means.iterrows():
        lines.append(f"| {language} | {method} | {r['ROUGE-1']:.1f} | {r['ROUGE-2']:.1f} | "
                     f"{r['ROUGE-L']:.1f} | {r['mots']:.0f} | {r['ms/article']:.1f} |")
    (out / "rouge.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    fig, axes = plt.subplots(1, 3, figsize=(12, 4), sharey=True)
    for ax, metric in zip(axes, METRICS.values()):
        means[metric].unstack("méthode", sort=False).plot.bar(
            ax=ax, rot=0, legend=False, width=0.8,
            color=["#c9ced6", "#9db7d5", "#98a1ad", "#5b8cc0", "#d9622b"])
        ax.set(title=metric, xlabel="")
        ax.grid(axis="y", alpha=.3)
        ax.set_axisbelow(True)
        ax.spines[["top", "right"]].set_visible(False)
    axes[0].set_ylabel("F1 moyen (%)")
    fig.legend(*axes[0].get_legend_handles_labels(), loc="lower center", ncol=5, frameon=False)
    fig.tight_layout(rect=(0, 0.08, 1, 1))
    fig.savefig(out / "rouge.png", dpi=160)
    plt.close(fig)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[1])
    p.add_argument("--n", type=int, default=200, help="articles par langue")
    p.add_argument("--langs", nargs="+", type=Language, default=list(CONFIGS))
    p.add_argument("--batch-size", type=int, default=8)
    p.add_argument("--device", help="cuda, mps ou cpu (par défaut : cuda si disponible)")
    p.add_argument("--no-ai", action="store_true", help="sans mT5")
    p.add_argument("--out", type=Path, default=OUT)
    args = p.parse_args()

    model = None
    if not args.no_ai:
        from pipeline.nlp.abstractive import Mt5Summarizer
        model = Mt5Summarizer(device=args.device)
    details = evaluate(args.langs, args.n, model, args.batch_size)
    save(details, model.device if model else "cpu", args.out)
    print("\n" + table(details).round(2).to_string())
    print(f"\nÉcrit dans {args.out}")


if __name__ == "__main__":
    main()
