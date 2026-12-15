import { useEffect, useState } from "react";
import { fetchStories } from "../api";
import CategoryFilter from "../components/CategoryFilter";
import StoryCard from "../components/StoryCard";

export default function Feed({ lang, mode, t }) {
  const [category, setCategory] = useState(null);
  const [stories, setStories] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setStories(null);
    setError(false);
    fetchStories({ lang, mode, category }).then(setStories).catch(() => setError(true));
  }, [lang, mode, category]);

  return (
    <>
      <CategoryFilter category={category} onChange={setCategory} t={t} />
      {error && <p className="muted">{t.error}</p>}
      {!stories && !error && <p className="muted">{t.loading}</p>}
      {stories?.map((s) => <StoryCard key={s.id} story={s} t={t} />)}
    </>
  );
}
