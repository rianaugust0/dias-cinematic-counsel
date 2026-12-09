import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/direito-trabalhista")({
  head: () =>
    siteHead(
      "Direito Trabalhista em Goiânia | Dias Advocacia",
      "Orientação trabalhista para empregadores e empregados: rescisão, verbas, jornada e reclamações trabalhistas. Atendimento presencial e on-line.",
    ),
  component: () => <SitePage page="trabalhista" title="Direito Trabalhista em Goiânia | Dias Advocacia" />,
});
