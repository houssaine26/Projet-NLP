// "Rapide" = résumé extractif (TextRank) ; "IA" = modèle pré-entraîné (mT5).
export default function ModeToggle({ mode, onChange, t }) {
  return (
    <div className="pills">
      {["fast", "ai"].map((m) => (
        <button key={m} className={m === mode ? "active" : ""} onClick={() => onChange(m)}>
          {t[m]}
        </button>
      ))}
    </div>
  );
}
