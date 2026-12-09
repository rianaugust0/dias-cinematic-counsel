import { useEffect } from "react";

import { startTracking, trackEvent } from "@/lib/tracking";
import { onConsentChange } from "@/lib/consent";
import { OPEN_COOKIE_SETTINGS } from "@/components/CookieConsent";

type SiteMessage = { source?: unknown; type?: unknown; name?: unknown; params?: unknown };

/** Shows one page of the preserved site document and relays its conversion events. */
export function SitePage({ page, title }: { page: string; title: string }) {
  useEffect(() => {
    startTracking();
    const stop = onConsentChange(startTracking);
    const onMessage = (event: MessageEvent<SiteMessage>) => {
      if (event.origin !== window.location.origin || event.data?.source !== "dias-site") return;
      if (event.data.type === "event") void trackEvent(event.data.name, event.data.params);
      if (event.data.type === "cookie-settings") window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
    };
    window.addEventListener("message", onMessage);
    return () => {
      stop();
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return (
    <iframe
      src={page === "home" ? "/site.html" : `/site.html?p=${page}`}
      title={title}
      className="original-site"
      allow="autoplay; fullscreen"
    />
  );
}

export function siteHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
