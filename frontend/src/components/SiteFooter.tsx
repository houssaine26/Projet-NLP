import { useLocale } from "../i18n/LocaleContext";

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <footer className="mt-20 border-t border-line-strong">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-x-10 gap-y-2 px-6 py-7 lg:px-10">
        <p className="meta">{t.footer}</p>
        <p className="meta">{t.licence}</p>
      </div>
    </footer>
  );
}
