import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dias Advocacia e Consultoria Jurídica" },
      { name: "description", content: "Assessoria jurídica para empresas, Direito do Trabalho e defesa criminal. Atendimento presencial e online." },
      { property: "og:title", content: "Dias Advocacia e Consultoria Jurídica" },
      { property: "og:description", content: "Empresarial · Trabalhista · Criminal. Atendimento presencial e online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/site.html"
      title="Dias Advocacia — site de Vinícius Dias"
      className="original-site"
      allow="autoplay; fullscreen"
    />
  );
}
