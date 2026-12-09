import { canTrack } from "@/lib/consent";
import { TRACKING_CONFIG } from "@/lib/tracking-config";
import { sanitizeEvent, validTagIds, type EventName } from "@/lib/tracking-events";

type Gtag = (...args: unknown[]) => void;
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

const ids = validTagIds(TRACKING_CONFIG);
const loaded = { gtm: false, gtagScript: false, ga4: false, ads: false };

export function trackingConfigured(): boolean {
  return Boolean(ids.gtmId ?? ids.ga4Id ?? ids.adsId);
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

/** Loads only the tags whose account ID is set and whose purpose the visitor accepted. */
async function ensureTags(): Promise<{ analytics: boolean; advertising: boolean }> {
  const [analytics, advertising] = await Promise.all([canTrack("analytics"), canTrack("advertising")]);
  const w = window as TagWindow;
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
  if (ids.gtmId) {
    if (loaded.gtm && analytics && advertising) (window as TagWindow).dataLayer?.push({ event: event.name, ...event.params });
    return;
  }
  if (loaded.ga4 && analytics) gtag("event", event.name, event.params);
  const labels: Partial<Record<EventName, string>> = TRACKING_CONFIG.adsConversionLabels;
  const label = labels[event.name];
  if (loaded.ads && advertising && ids.adsId && label) gtag("event", "conversion", { send_to: `${ids.adsId}/${label}` });
}
