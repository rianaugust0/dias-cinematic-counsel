import { createFileRoute } from "@tanstack/react-router";

import { SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/direito-empresarial")({
  head: () =>
    siteHead(
      "Direito Empresarial em Goiânia | Dias Advocacia",
      "Assessoria jurídica para empresas: contratos, relações com colaboradores, prevenção e acompanhamento de ações. Atendimento presencial e on-line.",
    ),
  component: () => <SitePage page="empresarial" title="Direito Empresarial em Goiânia | Dias Advocacia" />,
});
