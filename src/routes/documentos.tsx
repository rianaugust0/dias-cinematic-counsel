import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/documentos")({
  head: () =>
    siteHead({
      title: "Documentos para o primeiro atendimento | Dias Advocacia",
      description:
        "Checklist interativo dos documentos para levar à primeira conversa, conforme a sua situação.",
      path: "/documentos",
    }),
  component: () => <SitePage page="documentos" />,
});
