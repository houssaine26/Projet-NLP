import { useEffect, useState } from "react";
import LanguageSwitch from "./components/LanguageSwitch";
import ModeToggle from "./components/ModeToggle";
import Digest from "./pages/Digest";
import Feed from "./pages/Feed";
import { STRINGS } from "./i18n/strings";

export default function App() {
  const [lang, setLang] = useState("fr");
  const [mode, setMode] = useState("ai");
  const [page, setPage] = useState("feed");
  const t = STRINGS[lang];

  // L'arabe se lit de droite à gauche.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  return (
    <main>
      <header>
        <h1>{t.title}</h1>
        <div className="controls">
          <LanguageSwitch lang={lang} onChange={setLang} />
          <ModeToggle mode={mode} onChange={setMode} t={t} />
        </div>
        <nav className="pills">
          <button className={page === "feed" ? "active" : ""} onClick={() => setPage("feed")}>{t.feed}</button>
          <button className={page === "digest" ? "active" : ""} onClick={() => setPage("digest")}>{t.digest}</button>
        </nav>
      </header>
      {page === "feed" ? <Feed lang={lang} mode={mode} t={t} /> : <Digest lang={lang} mode={mode} t={t} />}
    </main>
  );
}
