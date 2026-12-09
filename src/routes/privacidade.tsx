import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/privacidade")({
  head: () =>
    siteHead({
      title: "Política de privacidade | Dias Advocacia",
      description:
        "Como o site da Dias Advocacia trata os dados informados e a medição de visitas e de publicidade.",
      path: "/privacidade",
    }),
  component: () => <SitePage page="privacidade" />,
});
