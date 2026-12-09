import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/atuacao")({
  head: () =>
    siteHead(
      "Áreas de atuação | Dias Advocacia",
      "Conheça a atuação do escritório em Direito Empresarial, Trabalhista e Criminal.",
    ),
  component: () => <SitePage page="atuacao" title="Áreas de atuação | Dias Advocacia" />,
});
