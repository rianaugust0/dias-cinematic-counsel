import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/ficha-de-atendimento")({
  head: () =>
    siteHead(
      "Ficha de atendimento | Dias Advocacia",
      "Preencha a ficha de atendimento em cinco passos e envie pelo WhatsApp do escritório.",
    ),
  component: () => <SitePage page="ficha" title="Ficha de atendimento | Dias Advocacia" />,
});
