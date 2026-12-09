import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/atuacao")({
  head: () =>
    siteHead({
      title: "Áreas de atuação | Dias Advocacia",
      description:
        "Conheça a atuação do escritório em Direito Empresarial, Trabalhista e Criminal.",
      path: "/atuacao",
    }),
  component: () => <SitePage page="atuacao" />,
});
