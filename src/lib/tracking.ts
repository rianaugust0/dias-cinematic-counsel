import { canTrack } from "@/lib/consent";
import { TRACKING_CONFIG } from "@/lib/tracking-config";
import { metaEventFor, sanitizeEvent, validTagIds, type EventName } from "@/lib/tracking-events";

type Gtag = (...args: unknown[]) => void;
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
};
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag; fbq?: Fbq; _fbq?: Fbq };

const ids = validTagIds(TRACKING_CONFIG);
const loaded = { gtm: false, gtagScript: false, ga4: false, ads: false, meta: false };

export function trackingConfigured(): boolean {
  return Boolean(ids.gtmId ?? ids.ga4Id ?? ids.adsId ?? ids.metaPixelId);
}

function inject(src: string) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
}

function gtag(...args: unknown[]) {
  (window as TagWindow).gtag?.(...args);
}

function currentPage(): string {
  return document.querySelector(".site")?.getAttribute("data-page") ?? "";
}

/** Meta Pixel: only with a real ID, the advertising permission and outside the excluded pages. */
function ensureMeta(advertising: boolean): boolean {
  if (!ids.metaPixelId || (TRACKING_CONFIG.metaExcludedPages as readonly string[]).includes(currentPage())) return false;
  const w = window as TagWindow;
  if (!advertising) {
    if (loaded.meta) w.fbq?.("consent", "revoke");
    return false;
  }
  if (loaded.meta) {
    w.fbq?.("consent", "grant");
    return true;
  }
  loaded.meta = true;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  w.fbq = fbq;
  w._fbq = fbq;
  inject("https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", ids.metaPixelId, {}, { agent: "lovable" });
  fbq("track", "PageView");
  return true;
}

/** Loads only the tags whose account ID is set and whose purpose the visitor accepted. */
async function ensureTags(): Promise<{ analytics: boolean; advertising: boolean }> {
  const [analytics, advertising] = await Promise.all([canTrack("analytics"), canTrack("advertising")]);
  const w = window as TagWindow;
  ensureMeta(advertising);
  w.dataLayer = w.dataLayer ?? [];
  if (ids.gtmId) {
    // The container can hold analytics and advertising tags, so it needs both answers.
    if (analytics && advertising && !loaded.gtm) {
      loaded.gtm = true;
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      inject("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(ids.gtmId));
    }
    return { analytics, advertising };
  }
  const wanted = [analytics && !loaded.ga4 ? ids.ga4Id : null, advertising && !loaded.ads ? ids.adsId : null];
  for (const id of wanted) {
    if (!id) continue;
    if (!loaded.gtagScript) {
      loaded.gtagScript = true;
      gtag("set", "developer_id.dZjgwMW", true);
      gtag("js", new Date());
      inject("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id));
    }
    gtag("config", id);
    if (id === ids.ga4Id) loaded.ga4 = true;
    else loaded.ads = true;
  }
  return { analytics, advertising };
}

/** Call once per page and again whenever the visitor changes their cookie choice. */
export function startTracking(): void {
  if (trackingConfigured()) void ensureTags();
}

/** The single entry point for every conversion event of the site. */
export async function trackEvent(name: unknown, raw: unknown): Promise<void> {
  const event = sanitizeEvent(name, raw);
  if (!event || !trackingConfigured()) return;
  const { analytics, advertising } = await ensureTags();
  const metaEvent = metaEventFor(event.name, currentPage(), TRACKING_CONFIG.metaExcludedPages);
  if (metaEvent && ensureMeta(advertising)) (window as TagWindow).fbq?.("track", metaEvent);
  if (ids.gtmId) {
    if (loaded.gtm && analytics && advertising) (window as TagWindow).dataLayer?.push({ event: event.name, ...event.params });
    return;
  }
  if (loaded.ga4 && analytics) gtag("event", event.name, event.params);
  const labels: Partial<Record<EventName, string>> = TRACKING_CONFIG.adsConversionLabels;
  const label = labels[event.name];
  if (loaded.ads && advertising && ids.adsId && label) gtag("event", "conversion", { send_to: `${ids.adsId}/${label}` });
}
