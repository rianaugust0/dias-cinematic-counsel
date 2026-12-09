import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";

import { startTracking, trackEvent } from "@/lib/tracking";
import { onConsentChange } from "@/lib/consent";
import { OPEN_COOKIE_SETTINGS } from "@/components/CookieConsent";
import { siteHtml, type SitePageName } from "@/site/pages";
import { registrarSolicitacao } from "@/lib/solicitacoes.functions";
import { solicitacaoSchema } from "@/lib/solicitacoes";
import siteCss from "@/site/site.css?url";

export const SITE_URL = "https://dias-cinematic-counsel.lovable.app";
const FONT_SERIF = "/__l5e/assets-v1/aff62812-e825-4682-95b8-fafc61d73c62/original-fraunces-latin-300-normal.woff2";
const SHARE_IMAGE = "/__l5e/assets-v1/2ab35897-d966-401d-9fc0-1c073945b699/original-og.jpg";
const FONT_SANS = "/__l5e/assets-v1/96fd202e-950e-4a36-a422-ff2a0d8792d7/original-urbanist-latin-400-normal.woff2";

type SiteMessage = { type?: unknown; name?: unknown; params?: unknown };

/** Renders one page of the preserved site as real markup and relays its conversion events. */
export function SitePage({ page }: { page: SitePageName }) {
  const registrar = useServerFn(registrarSolicitacao);
  useEffect(() => {
    // The short form hands the request over; only "ok" or not goes back to it.
    const onLead = (event: Event) => {
      const parsed = solicitacaoSchema.safeParse((event as CustomEvent<unknown>).detail);
      const answer = (ok: boolean) => window.dispatchEvent(new CustomEvent("dias-lead-result", { detail: { ok } }));
      if (!parsed.success) {
        answer(false);
        return;
      }
      registrar({ data: parsed.data }).then(
        (result) => answer(result.ok),
        () => answer(false),
      );
    };
    window.addEventListener("dias-lead", onLead);
    return () => window.removeEventListener("dias-lead", onLead);
  }, [registrar]);
  useEffect(() => {
    startTracking();
    const stop = onConsentChange(startTracking);
    const onMessage = (event: Event) => {
      const data = (event as CustomEvent<SiteMessage>).detail;
      if (data?.type === "event") void trackEvent(data.name, data.params);
      if (data?.type === "cookie-settings") window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
    };
    window.addEventListener("dias-site", onMessage);
    return () => {
      stop();
      window.removeEventListener("dias-site", onMessage);
    };
  }, []);

  return (
    <div
      className="site is-loaded"
      data-page={page}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: siteHtml(page) }}
    />
  );
}

type HeadOptions = {
  title: string;
  description: string;
  path: string;
  scripts?: string[];
  preloadImages?: { href: string; media: string }[];
  jsonLd?: Record<string, unknown>;
};

/** Head of a site page: own title and description, canonical URL, site stylesheet and scripts. */
export function siteHead({ title, description, path, scripts = [], preloadImages = [], jsonLd }: HeadOptions) {
  const url = SITE_URL + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#1E0A12" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: SITE_URL + SHARE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SITE_URL + SHARE_IMAGE },
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "preload", as: "font", type: "font/woff2", href: FONT_SERIF, crossOrigin: "anonymous" as const },
      { rel: "preload", as: "font", type: "font/woff2", href: FONT_SANS, crossOrigin: "anonymous" as const },
      ...preloadImages.map((image) => ({ rel: "preload", as: "image", fetchPriority: "high" as const, ...image })),
      { rel: "stylesheet", href: siteCss },
    ],
    scripts: [
      // Scroll reveals hide content only once scripts run, so the page reads without them.
      { children: "document.documentElement.classList.add('js')" },
      ...(jsonLd ? [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }] : []),
      ...["/site.js", ...scripts, "/site-pages.js"].map((src) => ({ src, defer: true })),
    ],
  };
}

/** The office as search engines read it; every value also appears in the visible contact section. */
export const OFFICE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  name: "Dias Advocacia e Consultoria Jurídica",
  url: SITE_URL,
  image: SITE_URL + SHARE_IMAGE,
  telephone: "+55 62 99906-8812",
  areaServed: ["Goiânia", "Aracaju"],
  knowsAbout: ["Direito Empresarial", "Direito Trabalhista", "Direito Criminal"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rua C-124, Qd. 233, Lt. 16, Casa 02, Jardim América",
    addressLocality: "Goiânia",
    addressRegion: "GO",
    postalCode: "74255-320",
    addressCountry: "BR",
  },
  employee: { "@type": "Person", name: "Vinícius dos Santos Dias", jobTitle: "Advogado", identifier: "OAB/GO 39.873" },
};
