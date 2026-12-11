/**
 * The only place the Google and Meta account IDs live. Leave a value empty until the real
 * account exists: an empty or malformed ID loads no tag and sends no event.
 *
 * - gtmId: Google Tag Manager container, "GTM-XXXXXXX". When set, the site loads
 *   only GTM and pushes the events to its dataLayer; GA4 and Google Ads tags are
 *   then configured inside GTM, and ga4Id / adsId below are ignored.
 * - ga4Id: Google Analytics 4 measurement ID, "G-XXXXXXXXXX".
 * - adsId: Google Ads tag ID, "AW-000000000".
 * - adsConversionLabels: the label of each Google Ads conversion action (the part
 *   after the slash in "AW-000000000/AbCdEfGh"). An event with no label is not
 *   reported to Google Ads.
 * - metaPixelId: Meta (Facebook / Instagram) Pixel ID, digits only. Before filling it,
 *   check the dataset's restrictions in Meta Events Manager: Meta does not accept
 *   pages or events that reveal sensitive circumstances of a visitor.
 * - metaExcludedPages: pages where the Meta Pixel never loads or reports, because the
 *   address alone could reveal such a circumstance.
 */
export const TRACKING_CONFIG = {
  gtmId: "",
  ga4Id: "G-RFBVKWHJW9",
  adsId: "AW-18629972310",
  metaPixelId: "",
  metaExcludedPages: ["criminal"],
  adsConversionLabels: {
    whatsapp_click: "wOciCL2tvsodENaiu7NF",
    phone_click: "pPxaCMCtvsodENaiu7NF",
    generate_lead: "",
    atendimento_click: "",
  },
} as const;
