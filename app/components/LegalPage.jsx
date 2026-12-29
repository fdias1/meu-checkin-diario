import Link from "next/link";
import LEGAL from "@/lib/legal.json";

const NAMES = {
  pt: "Português",
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  zh: "简体中文",
  ja: "日本語",
};

// O português fica no endereço sem idioma, que já está nas lojas
const href = (path, lang) => (lang === "pt" ? path : `${path}/${lang}`);

export const legalParams = () =>
  Object.keys(LEGAL)
    .filter((lang) => lang !== "pt")
    .map((lang) => ({ lang }));

export const legalMetadata = (page, lang) => ({
  title: `${LEGAL[lang][page].title} | ${LEGAL[lang].appName}`,
});

// page: "privacy" ou "terms"; path: endereço da página em português
export default function LegalPage({ page, path, lang }) {
  const { locale, appName, updated } = LEGAL[lang];
  const { title, sections } = LEGAL[lang][page];
  return (
    <main className="page" lang={locale}>
      <header className="page-header">
        <p className="page-brand">{appName}</p>
        <h1>{title}</h1>
      </header>
      <nav className="legal-languages" aria-label="Idiomas / Languages">
        {Object.keys(LEGAL).map((code) => (
          <Link
            key={code}
            href={href(path, code)}
            lang={LEGAL[code].locale}
            hrefLang={LEGAL[code].locale}
            aria-current={code === lang ? "page" : undefined}
          >
            {NAMES[code]}
          </Link>
        ))}
      </nav>
      <article className="card legal">
        <p className="hint">{updated}</p>
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </article>
    </main>
  );
}
