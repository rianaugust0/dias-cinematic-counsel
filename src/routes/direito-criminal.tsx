import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/direito-criminal")({
  head: () =>
    siteHead(
      "Direito Criminal em Goiânia | Dias Advocacia",
      "Orientação e defesa na esfera criminal: flagrante, inquérito, ação penal e recursos. Atendimento sigiloso, presencial e on-line.",
    ),
  component: () => <SitePage page="criminal" title="Direito Criminal em Goiânia | Dias Advocacia" />,
});
