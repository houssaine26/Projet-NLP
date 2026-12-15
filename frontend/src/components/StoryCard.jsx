export default function StoryCard({ story, t }) {
  return (
    <article className="card">
      <span className="tag">{t.cat[story.category] ?? story.category}</span>
      <h2>{story.title}</h2>
      <p className={story.summary ? "" : "muted"}>{story.summary ?? t.noSummary}</p>
      <footer>
        {t.sources} :{" "}
        {story.links.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.source}</a>
        ))}
      </footer>
    </article>
  );
}
