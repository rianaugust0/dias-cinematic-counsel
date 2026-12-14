import { createFileRoute } from "@tanstack/react-router";

import { areaPageJsonLd, SitePage, siteHead } from "@/components/SitePage";

const DESCRIPTION =
  "Assessoria jurídica para empresas: contratos, relações com colaboradores, prevenção e acompanhamento de ações. Atendimento presencial e on-line.";

const EMPRESARIAL_FAQ = [
  {
    q: "A assessoria jurídica depende de haver um processo?",
    a: "Não. A assessoria consultiva trata de contratos, rotinas e riscos jurídicos da empresa, exista ou não ação judicial. Pode ser contínua ou limitada a uma demanda específica.",
  },
  {
    q: "Qual a diferença entre assessoria mensal e isolada?",
    a: "Na assessoria mensal há acompanhamento contínuo das rotinas jurídicas da empresa. Na isolada, o trabalho se limita a uma demanda específica, como a revisão de um contrato ou a defesa em uma ação.",
  },
  {
    q: "A assessoria alcança as relações com colaboradores?",
    a: "Sim. A assessoria a empresas inclui contratos e documentos de colaboradores e a orientação sobre rotinas trabalhistas.",
  },
  {
    q: "Quais documentos costumam ser examinados no início?",
    a: "Depende da demanda. Em geral, os contratos relacionados à questão e as comunicações trocadas entre as partes.",
  },
  {
    q: "O escritório atende empresas de fora de Goiânia?",
    a: "Sim. O atendimento é presencial em Goiânia/GO e em Aracaju/SE, com hora marcada, e on-line para outras localidades.",
  },
];

export const Route = createFileRoute("/direito-empresarial")({
  head: () =>
    siteHead({
      title: "Direito Empresarial em Goiânia | Dias Advocacia",
      description: DESCRIPTION,
      path: "/direito-empresarial",
      jsonLd: areaPageJsonLd({
        area: "Direito Empresarial",
        path: "/direito-empresarial",
        description: DESCRIPTION,
        faq: EMPRESARIAL_FAQ,
      }),
    }),
  component: () => <SitePage page="empresarial" />,
});
