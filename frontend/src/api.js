// Tous les appels au backend passent par ici.
async function get(path, params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const res = await fetch(`/api${path}?${query}`);
  if (!res.ok) throw new Error(`Erreur API ${res.status}`);
  return res.json();
}

export const fetchStories = ({ lang, mode, category }) =>
  get("/stories", { lang, mode, category });

export const fetchDigest = ({ lang, mode }) => get("/digest/today", { lang, mode });
