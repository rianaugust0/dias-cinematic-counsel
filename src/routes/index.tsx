import { createFileRoute } from "@tanstack/react-router";

import { OFFICE_JSON_LD, SitePage, siteHead } from "@/components/SitePage";

export const Route = createFileRoute("/")({
  head: () =>
    siteHead({
      title: "Dias Advocacia e Consultoria Jurídica | Orientação jurídica em Goiânia",
      description:
        "Orientação jurídica para empresas e pessoas em Direito Empresarial, Trabalhista e Criminal. Atendimento presencial em Goiânia/GO e Aracaju/SE e on-line.",
      path: "/",
      scripts: ["/hero-video.js"],
      jsonLd: OFFICE_JSON_LD,
      preloadImages: [
        { href: "/__l5e/assets-v1/b94f3027-c04f-4169-9285-8061959742e1/cena-biblioteca-wide.webp", media: "(min-width:641px)" },
        { href: "/__l5e/assets-v1/49bc9ea2-8c8f-4581-a334-00952ad62540/biblioteca-bordo-tall.webp", media: "(max-width:640px)" },
      ],
    }),
  component: () => <SitePage page="home" />,
});
