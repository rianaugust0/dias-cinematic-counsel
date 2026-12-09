import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/privacidade")({
  head: () =>
    siteHead(
      "Política de privacidade | Dias Advocacia",
      "Como o site da Dias Advocacia trata os dados informados e a medição de visitas e de publicidade.",
    ),
  component: () => <SitePage page="privacidade" title="Política de privacidade | Dias Advocacia" />,
});
