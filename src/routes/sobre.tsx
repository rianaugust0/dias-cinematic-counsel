import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/sobre")({
  head: () =>
    siteHead(
      "Vinícius dos Santos Dias, advogado | Dias Advocacia",
      "Biografia de Vinícius dos Santos Dias, OAB/GO 39.873: formação, trajetória na advocacia desde 2014 e forma de atendimento.",
    ),
  component: () => <SitePage page="sobre" title="Vinícius dos Santos Dias, advogado | Dias Advocacia" />,
});
