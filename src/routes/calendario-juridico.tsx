import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/calendario-juridico")({
  head: () =>
    siteHead(
      "Calendário jurídico: prazos por área | Dias Advocacia",
      "Calendário interativo com prazos gerais de cada área do Direito, calculados a partir de hoje.",
    ),
  component: () => <SitePage page="calendario" title="Calendário jurídico: prazos por área | Dias Advocacia" />,
});
