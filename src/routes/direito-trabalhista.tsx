import { createFileRoute } from "@tanstack/react-router";

import { areaPageJsonLd, SitePage, siteHead } from "@/components/SitePage";

const DESCRIPTION =
  "Orientação trabalhista para empregadores e empregados: rescisão, verbas, jornada e reclamações trabalhistas. Atendimento presencial e on-line.";

const TRABALHISTA_FAQ = [
  {
    q: "O escritório atende empresas e trabalhadores?",
    a: "Sim. A atuação ocorre para o empregador ou para o empregado. Em cada caso, apenas um dos lados é representado.",
  },
  {
    q: "É preciso já existir uma ação para buscar orientação?",
    a: "Não. A orientação pode ser consultiva, antes de qualquer medida, tanto para a empresa quanto para o trabalhador.",
  },
  {
    q: "Quais documentos ajudam na análise de uma rescisão?",
    a: "O termo de rescisão, os contracheques e o extrato do FGTS permitem conferir as verbas pagas e os depósitos. Os prazos para eventual medida são tratados no art. 7º, XXIX, da Constituição e devem ser verificados em cada caso.",
  },
  {
    q: "A empresa recebeu uma reclamação trabalhista. Quais documentos reunir?",
    a: "A notificação, o contrato de trabalho e os registros do período, como controles de ponto e recibos. A análise desses documentos orienta a preparação da defesa.",
  },
  {
    q: "O atendimento pode ser on-line?",
    a: "Sim. O atendimento é presencial, com hora marcada, em Goiânia/GO e em Aracaju/SE, ou on-line. Os documentos podem ser enviados em formato digital.",
  },
];

export const Route = createFileRoute("/direito-trabalhista")({
  head: () =>
    siteHead({
      title: "Direito Trabalhista em Goiânia | Dias Advocacia",
      description: DESCRIPTION,
      path: "/direito-trabalhista",
      jsonLd: areaPageJsonLd({
        area: "Direito Trabalhista",
        path: "/direito-trabalhista",
        description: DESCRIPTION,
        faq: TRABALHISTA_FAQ,
      }),
    }),
  component: () => <SitePage page="trabalhista" />,
});
