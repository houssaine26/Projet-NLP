import { LANGS } from "../i18n/strings";

export default function LanguageSwitch({ lang, onChange }) {
  return (
    <div className="pills">
      {Object.entries(LANGS).map(([code, label]) => (
        <button key={code} className={code === lang ? "active" : ""} onClick={() => onChange(code)}>
          {label}
        </button>
      ))}
    </div>
  );
}
