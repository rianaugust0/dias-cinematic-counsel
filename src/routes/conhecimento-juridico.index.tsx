import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";
import { ARTICLES, articlesListHtml } from "@/site/articles";

export const Route = createFileRoute("/conhecimento-juridico/")({
  head: () =>
    siteHead({
      title: "Conhecimento jurídico | Dias Advocacia",
      description:
        "Artigos e informações jurídicas de caráter informativo em Direito Criminal, Trabalhista e Empresarial.",
      path: "/conhecimento-juridico",
      noindex: ARTICLES.length === 0,
    }),
  component: () => <SitePage page="artigos" html={articlesListHtml()} />,
});
