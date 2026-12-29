import LEGAL from "@/lib/legal.json";

// "/privacy" e "/terms" levam ao idioma do navegador; sem nenhum em comum, ao inglês
export function legalRedirect(page) {
  return (request) => {
    const accepted = (request.headers.get("accept-language") ?? "")
      .split(",")
      .map((entry) => {
        const [tag, q] = entry.trim().split(";q=");
        return { lang: tag.split("-")[0].toLowerCase(), weight: q === undefined ? 1 : Number(q) };
      })
      .sort((a, b) => b.weight - a.weight);
    const lang = accepted.find(({ lang }) => Object.hasOwn(LEGAL, lang))?.lang ?? "en";
    return new Response(null, {
      status: 307,
      headers: { Location: `/${page}/${lang}`, Vary: "Accept-Language" },
    });
  };
}
