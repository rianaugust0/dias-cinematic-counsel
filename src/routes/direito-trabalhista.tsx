import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/direito-trabalhista")({
  head: () =>
    siteHead({
      title: "Direito Trabalhista em Goiânia | Dias Advocacia",
      description:
        "Orientação trabalhista para empregadores e empregados: rescisão, verbas, jornada e reclamações trabalhistas. Atendimento presencial e on-line.",
      path: "/direito-trabalhista",
    }),
  component: () => <SitePage page="trabalhista" />,
});
