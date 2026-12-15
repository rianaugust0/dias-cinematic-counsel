import { useEffect, useRef } from "react";

import { startTracking, trackEvent } from "@/lib/tracking";
import { onConsentChange } from "@/lib/consent";
import { OPEN_COOKIE_SETTINGS } from "@/components/CookieConsent";
import { siteHtml, siteShell, type SitePageName } from "@/site/pages";
import siteCss from "@/site/site.css?url";

export const SITE_URL = "https://diasjuridico.com.br";
const FONT_SERIF = "/__l5e/assets-v1/aff62812-e825-4682-95b8-fafc61d73c62/original-fraunces-latin-300-normal.woff2";
const SHARE_IMAGE = "/__l5e/assets-v1/2ab35897-d966-401d-9fc0-1c073945b699/original-og.jpg";
const FONT_SANS = "/__l5e/assets-v1/96fd202e-950e-4a36-a422-ff2a0d8792d7/original-urbanist-latin-400-normal.woff2";

type SiteMessage = { type?: unknown; name?: unknown; params?: unknown };

/** Renders one page of the preserved site as real markup and relays its conversion events. */
export function SitePage({ page, html }: { page: SitePageName | "artigos"; html?: string }) {
  const renderedHtml = html !== undefined ? siteShell(html) : siteHtml(page as SitePageName);
  const rootRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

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

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll(".rv, .ph-rv, .cta, .mani").forEach((el) => el.classList.add("in"));
    root.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
      img.loading = "eager";
    });
    const video = root.querySelector<HTMLVideoElement>("#heroVideo");
    if (video && !video.getAttribute("src") && video.dataset["src"]) {
      video.muted = true;
      video.src = video.dataset["src"];
      video.classList.add("ready");
      void video.play().catch(() => {});
    }
  }, [renderedHtml]);

  return (
    <div
      ref={rootRef}
      className="site is-loaded"
      data-page={page}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}

type HeadOptions = {
  title: string;
  description: string;
  path: string;
  scripts?: string[];
  preloadImages?: { href: string; media: string }[];
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** Keeps a page out of search results, e.g. the articles index while it has no article. */
  noindex?: boolean;
};

/** Head of a site page: own title and description, canonical URL, site stylesheet and scripts. */
export function siteHead({ title, description, path, scripts = [], preloadImages = [], jsonLd, noindex = false }: HeadOptions) {
  const url = SITE_URL + path;
  const ldList = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#1E0A12" },
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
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
      ...ldList.map((item) => ({ type: "application/ld+json", children: JSON.stringify(item) })),
      ...["/site.js", ...scripts, "/site-pages.js"].map((src) => ({ src, defer: true })),
    ],
  };
}

/** Builds a Schema.org FAQPage block matching visible questions and answers. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Builds LegalService + FAQPage JSON-LD for a dedicated practice area landing page. */
export function areaPageJsonLd({
  area,
  path,
  description,
  faq,
}: {
  area: string;
  path: string;
  description: string;
  faq: { q: string; a: string }[];
}) {
  return [
    {
      ...OFFICE_JSON_LD,
      url: SITE_URL + path,
      description,
      serviceType: area,
    },
    faqJsonLd(faq),
  ];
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
  knowsAbout: ["Direito Criminal", "Direito Trabalhista", "Direito Empresarial"],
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
