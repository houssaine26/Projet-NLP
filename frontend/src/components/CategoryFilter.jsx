import { CATEGORIES } from "../i18n/strings";

export default function CategoryFilter({ category, onChange, t }) {
  return (
    <div className="pills wrap">
      <button className={!category ? "active" : ""} onClick={() => onChange(null)}>{t.all}</button>
      {CATEGORIES.map((c) => (
        <button key={c} className={c === category ? "active" : ""} onClick={() => onChange(c)}>
          {t.cat[c]}
        </button>
      ))}
    </div>
  );
}
