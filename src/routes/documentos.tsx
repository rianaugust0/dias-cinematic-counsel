import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/documentos")({
  head: () =>
    siteHead(
      "Documentos para o primeiro atendimento | Dias Advocacia",
      "Checklist interativo dos documentos para levar à primeira conversa, conforme a sua situação.",
    ),
  component: () => <SitePage page="documentos" title="Documentos para o primeiro atendimento | Dias Advocacia" />,
});
