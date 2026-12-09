import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/")({
  head: () =>
    siteHead(
      "Dias Advocacia e Consultoria Jurídica | Orientação jurídica em Goiânia",
      "Orientação jurídica para empresas e pessoas em Direito Empresarial, Trabalhista e Criminal. Atendimento presencial em Goiânia/GO e Aracaju/SE e on-line.",
    ),
  component: () => <SitePage page="home" title="Dias Advocacia e Consultoria Jurídica | Orientação jurídica em Goiânia" />,
});
