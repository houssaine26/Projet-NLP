import { useEffect, useState } from "react";
import { fetchDigest } from "../api";
import StoryCard from "../components/StoryCard";

export default function Digest({ lang, mode, t }) {
  const [stories, setStories] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setStories(null);
    setError(false);
    fetchDigest({ lang, mode }).then(setStories).catch(() => setError(true));
  }, [lang, mode]);

  if (error) return <p className="muted">{t.error}</p>;
  if (!stories) return <p className="muted">{t.loading}</p>;
  return stories.map((s, i) => <StoryCard key={s.id} story={{ ...s, title: `${i + 1}. ${s.title}` }} t={t} />);
}
