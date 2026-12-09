/**
 * The only place the Google account IDs live. Leave a value empty until the real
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
 */
export const TRACKING_CONFIG = {
  gtmId: "",
  ga4Id: "",
  adsId: "",
  adsConversionLabels: {
    whatsapp_click: "",
    generate_lead: "",
    atendimento_click: "",
  },
} as const;
