import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/ficha-de-atendimento")({
  head: () =>
    siteHead({
      title: "Ficha de atendimento | Dias Advocacia",
      description:
        "Preencha a ficha de atendimento em cinco passos e envie pelo WhatsApp do escritório.",
      path: "/ficha-de-atendimento",
    }),
  component: () => <SitePage page="ficha" />,
});
