import { createFileRoute, notFound } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";
import { articleHtml, findArticle } from "@/site/articles";

export const Route = createFileRoute("/conhecimento-juridico/$slug")({
  loader: ({ params }) => {
    const article = findArticle(params.slug);
    if (!article) throw notFound();
    return { title: article.title, summary: article.summary, html: articleHtml(article) };
  },
  head: ({ loaderData, params }) =>
    siteHead({
      title: loaderData ? `${loaderData.title} | Dias Advocacia` : "Conhecimento jurídico | Dias Advocacia",
      description: loaderData?.summary ?? "Artigos e informações jurídicas de caráter informativo.",
      path: `/conhecimento-juridico/${params.slug}`,
      noindex: !loaderData,
    }),
  component: ArticlePage,
  notFoundComponent: () => <SitePage page="artigos" html={ARTICLE_MISSING} />,
  errorComponent: () => <SitePage page="artigos" html={ARTICLE_MISSING} />,
});

const ARTICLE_MISSING =
  '<div class="pg-bar dark" data-dark=""><div class="wrap"><p class="lp-crumb"><a href="/">Início</a><i>/</i><a href="/conhecimento-juridico">Conhecimento jurídico</a></p></div></div><section class="art"><div class="wrap"><h1 class="h2">Artigo não <em>encontrado.</em></h1><p class="lead">O endereço acessado não corresponde a um artigo publicado.</p></div></section>';

function ArticlePage() {
  const { html } = Route.useLoaderData();
  return <SitePage page="artigos" html={html} />;
}
