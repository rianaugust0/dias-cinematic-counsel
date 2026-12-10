/** Events the site may report, and the only fields each one may carry. */
export const EVENT_NAMES = ["whatsapp_click", "generate_lead", "atendimento_click", "area_click", "phone_click"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export const SITE_PAGES = [
  "home",
  "sobre",
  "atuacao",
  "empresarial",
  "trabalhista",
  "criminal",
  "calendario",
  "documentos",
  "ficha",
  "privacidade",
] as const;

const FORMS = ["ficha"];
const PLACEMENT = /^[a-z0-9_]{1,40}$/;

export type SiteEvent = { name: EventName; params: { page?: string; placement?: string; form?: string } };

/**
 * Keeps only the event name, the page, where the click happened and which form was
 * used. Names, phone numbers, the chosen subject, reports and any other form content
 * are never forwarded to analytics or advertising platforms.
 */
export function sanitizeEvent(name: unknown, raw: unknown): SiteEvent | null {
  if (typeof name !== "string" || !(EVENT_NAMES as readonly string[]).includes(name)) return null;
  const input = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const params: SiteEvent["params"] = {};
  const page = input["page"];
  if (typeof page === "string" && (SITE_PAGES as readonly string[]).includes(page)) params.page = page;
  const placement = input["placement"];
  if (typeof placement === "string" && PLACEMENT.test(placement)) params.placement = placement;
  const form = input["form"];
  if (typeof form === "string" && FORMS.includes(form)) params.form = form;
  return { name: name as EventName, params };
}

export type TagIds = { gtmId: string | null; ga4Id: string | null; adsId: string | null; metaPixelId: string | null };

/** Accepts only real-looking account IDs; anything else counts as not configured. */
export function validTagIds(config: { gtmId: string; ga4Id: string; adsId: string; metaPixelId: string }): TagIds {
  const real = (id: string, shape: RegExp) => (shape.test(id) && !/^[A-Z0-9]+-X+$/.test(id) ? id : null);
  return {
    gtmId: real(config.gtmId, /^GTM-[A-Z0-9]{4,}$/),
    ga4Id: real(config.ga4Id, /^G-[A-Z0-9]{6,}$/),
    adsId: real(config.adsId, /^AW-\d{6,}$/),
    metaPixelId: real(config.metaPixelId, /^\d{10,20}$/),
  };
}

/** Meta receives one parameter-free "Contact" for a direct contact click, and never from an excluded page. */
export function metaEventFor(name: EventName, page: string, excludedPages: readonly string[]): "Contact" | null {
  if (excludedPages.includes(page)) return null;
  return name === "whatsapp_click" || name === "phone_click" ? "Contact" : null;
}
