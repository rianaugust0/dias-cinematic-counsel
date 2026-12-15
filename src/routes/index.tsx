import { createFileRoute } from "@tanstack/react-router";

import { faqJsonLd, OFFICE_JSON_LD, SitePage, siteHead } from "@/components/SitePage";

const HOME_FAQ = [
  {
    q: "O atendimento exige que já exista um processo?",
    a: "Não. A orientação jurídica pode ser consultiva, como na análise de contratos e rotinas de uma empresa, ou relacionada a um processo já existente.",
  },
  {
    q: "O escritório atende empresas e trabalhadores?",
    a: "Sim. Na área trabalhista, a atuação ocorre para o empregador ou para o empregado. Em cada caso, apenas um dos lados é representado.",
  },
  {
    q: "O atendimento é sigiloso?",
    a: "Sim. O sigilo profissional é dever do advogado e abrange as informações e os documentos apresentados.",
  },
  {
    q: "O atendimento pode ser on-line?",
    a: "Sim. O atendimento é presencial, com hora marcada, em Goiânia/GO e em Aracaju/SE, ou on-line. Os documentos podem ser enviados em formato digital.",
  },
];

export const Route = createFileRoute("/")({
  head: () =>
    siteHead({
      title: "Dias Advocacia | Vinícius dos Santos Dias, advogado em Goiânia",
      description:
        "Sua situação exige atenção. Suas decisões, orientação jurídica. Advocacia desde 2014 em Direito Criminal, Trabalhista e Empresarial. Atendimento presencial em Goiânia/GO e on-line.",
      path: "/",
      scripts: ["/hero-video.js"],
      jsonLd: [OFFICE_JSON_LD, faqJsonLd(HOME_FAQ)],
      preloadImages: [
        { href: "/__l5e/assets-v1/d130e61c-5954-46e7-a66f-e9a5d7aa4e2a/vinicius-capa-nitida.webp", media: "all" },
      ],
    }),
  component: () => <SitePage page="home" />,
});
