"""Le pipeline du matin : collecter → regrouper → résumer → enregistrer.

    python -m pipeline.run_daily            # avec les données d'exemple
    python -m pipeline.run_daily --real     # avec les vraies sources (quand elles seront prêtes)

C'est ici qu'on "branche" les adaptateurs sur les ports.
"""
import argparse
import logging
from collections import Counter

from core.domain import Article, Language, Mode, Story
from core.ports import ArticleSource, StoryClusterer, StoryRepository, Summarizer
from storage.factory import get_repository

log = logging.getLogger("pipeline")


def collect(sources: list[ArticleSource]) -> list[Article]:
    articles = []
    for source in sources:
        try:
            new = source.fetch()
            log.info("%s : %d articles", source.name, len(new))
            articles += new
        except Exception as e:  # une source en panne ne doit pas tout bloquer
            log.warning("Source %s ignorée : %s", source.name, e)
    return articles


def summarize_story(story: Story, articles: list[Article],
                    summarizers: list[Summarizer]) -> None:
    main_lang = Counter(a.language for a in articles).most_common(1)[0][0]
    texts = [a.text for a in articles if a.language == main_lang]
    for summarizer in summarizers:
        for target in Language:
            try:
                summary = summarizer.summarize(texts, main_lang, target)
            except Exception as e:
                log.warning("Résumé %s/%s échoué pour %s : %s",
                            summarizer.mode.value, target.value, story.id, e)
                continue
            if summary:
                story.set_summary(summarizer.mode, target, summary)


def run(sources: list[ArticleSource], clusterer: StoryClusterer,
        summarizers: list[Summarizer], repo: StoryRepository) -> list[Story]:
    articles = collect(sources)
    repo.save_articles(articles)
    stories = clusterer.group(articles)
    by_id = {a.id: a for a in articles}
    for story in stories:
        summarize_story(story, [by_id[i] for i in story.article_ids], summarizers)
    repo.save_articles(articles)  # avec les story_id
    repo.save_stories(stories)
    log.info("%d articles → %d stories", len(articles), len(stories))
    return stories


def build(real: bool, with_ai: bool):
    from pipeline.nlp.extractive import TextRankSummarizer
    summarizers: list[Summarizer] = [TextRankSummarizer()]
    if with_ai:
        from pipeline.nlp.abstractive import Mt5Summarizer
        summarizers.append(Mt5Summarizer())
    if real:
        import yaml
        from pathlib import Path
        from pipeline.collector.rss_source import RssSource
        from pipeline.clustering.embeddings import EmbeddingClusterer
        cfg = yaml.safe_load((Path(__file__).parent / "collector" / "sources.yaml").read_text())
        sources = [RssSource(s["name"], s["rss"], Language(s["language"]),
                             full_text_in_feed=s.get("full_text_in_feed", False))
                   for s in cfg["sources"]]
        clusterer: StoryClusterer = EmbeddingClusterer()
    else:
        from pipeline.collector.fake_source import FakeSource
        from pipeline.clustering.simple import OneArticlePerStory
        sources, clusterer = [FakeSource()], OneArticlePerStory()
    return sources, clusterer, summarizers


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    p = argparse.ArgumentParser()
    p.add_argument("--real", action="store_true", help="vraies sources RSS + vrai regroupement")
    p.add_argument("--ai", action="store_true", help="ajouter le résumé mT5 (requirements-ml.txt)")
    args = p.parse_args()
    run(*build(args.real, args.ai), repo=get_repository())
