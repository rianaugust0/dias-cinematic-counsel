import { createFileRoute } from "@tanstack/react-router";

import { areaPageJsonLd, SitePage, siteHead } from "@/components/SitePage";

const DESCRIPTION =
  "Orientação e defesa na esfera criminal: flagrante, inquérito, ação penal e recursos. Atendimento sigiloso, presencial e on-line.";

const CRIMINAL_FAQ = [
  {
    q: "O que é a Audiência de Custódia?",
    a: "É a apresentação da pessoa presa ao juiz, prevista no art. 310 do Código de Processo Penal. Nela são examinadas a legalidade da prisão e a necessidade de sua manutenção. A pessoa presa tem direito à assistência de advogado.",
  },
  {
    q: "Fui intimado para depor. Posso ser acompanhado por advogado?",
    a: "Sim. Toda pessoa tem o direito de ser acompanhada por advogado ao prestar depoimento. A orientação prévia permite compreender o motivo da intimação.",
  },
  {
    q: "A orientação pode ocorrer antes de existir um processo?",
    a: "Sim. A orientação pode ocorrer ainda na fase de investigação, como no inquérito policial ou diante de uma intimação para depor.",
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

export const Route = createFileRoute("/direito-criminal")({
  head: () =>
    siteHead({
      title: "Direito Criminal em Goiânia | Dias Advocacia",
      description: DESCRIPTION,
      path: "/direito-criminal",
      jsonLd: areaPageJsonLd({
        area: "Direito Criminal",
        path: "/direito-criminal",
        description: DESCRIPTION,
        faq: CRIMINAL_FAQ,
      }),
    }),
  component: () => <SitePage page="criminal" />,
});
