// Legal articles written and approved by the lawyer. The list starts empty on purpose: nothing is published
// until he approves a text. While it is empty the section is not linked and search engines are told to skip it.
// Keep this to a handful of short texts; a growing collection belongs in the database, read one article at a time.
export type Article = {
  slug: string;
  title: string;
  summary: string;
  area: "Direito Empresarial" | "Direito Trabalhista" | "Direito Criminal" | "Geral";
  /** ISO date, e.g. 2027-01-15 */
  date: string;
  paragraphs: string[];
};

export const ARTICLES: Article[] = [];

const esc = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "15 de janeiro de 2027" from an ISO date, without time zones. */
export function articleDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const name = MONTHS[(month ?? 1) - 1] ?? "";
  return `${day ?? 1} de ${name} de ${year ?? ""}`;
}

export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

const NOTICE =
  "Conteúdo de caráter exclusivamente informativo. Não constitui orientação jurídica individualizada nem substitui a análise de cada caso.";

/** The articles index; with no approved article it says so instead of showing placeholders. */
export function articlesListHtml(): string {
  const items = ARTICLES.map(
    (article) =>
      `<li class="rv"><a href="/conhecimento-juridico/${esc(article.slug)}"><small>${esc(article.area)} · ${esc(articleDate(article.date))}</small><b>${esc(article.title)}</b><span>${esc(article.summary)}</span></a></li>`,
  ).join("");
  const body = items
    ? `<ol class="art-list">${items}</ol>`
    : `<p class="art-empty rv">Os textos produzidos pelo escritório serão publicados nesta página.</p>`;
  return `<div class="pg-bar dark" data-dark=""><div class="wrap"><p class="lp-crumb"><a href="/">Início</a><i>/</i><span>Conhecimento jurídico</span></p></div></div><section class="art"><div class="wrap art-grid"><div><p class="eyebrow rv">Conhecimento jurídico</p><h1 class="h2 rv">Artigos e <em>informações jurídicas.</em></h1><p class="lead rv">${NOTICE}</p><a class="lk rv" data-ig="">Instagram do escritório <span class="ar">→</span></a></div>${body}</div></section>`;
}

export function articleHtml(article: Article): string {
  const text = article.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("");
  return `<div class="pg-bar dark" data-dark=""><div class="wrap"><p class="lp-crumb"><a href="/">Início</a><i>/</i><a href="/conhecimento-juridico">Conhecimento jurídico</a></p></div></div><article class="art art-one"><div class="wrap"><p class="eyebrow">${esc(article.area)} · ${esc(articleDate(article.date))}</p><h1 class="h2">${esc(article.title)}</h1><p class="art-by">Vinícius dos Santos Dias · OAB/GO 39.873</p><div class="art-body">${text}</div><p class="art-note">${NOTICE}</p></div></article>`;
}
