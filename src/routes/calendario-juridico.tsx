import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/calendario-juridico")({
  head: () =>
    siteHead({
      title: "Calendário jurídico: prazos por área | Dias Advocacia",
      description:
        "Calendário interativo com prazos gerais de cada área do Direito, calculados a partir de hoje.",
      path: "/calendario-juridico",
    }),
  component: () => <SitePage page="calendario" />,
});
