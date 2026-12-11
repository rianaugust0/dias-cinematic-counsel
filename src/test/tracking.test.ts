import { describe, expect, it } from "vitest";

import { TRACKING_CONFIG } from "@/lib/tracking-config";
import { metaEventFor, sanitizeEvent, validTagIds } from "@/lib/tracking-events";

describe("Conversion events", () => {
  it("never forwards personal data, the subject or the report of a form", () => {
    const event = sanitizeEvent("generate_lead", {
      page: "criminal",
      placement: "formulario",
      form: "ficha",
      nome: "Maria Souza",
      tel: "(62) 9 9999-0000",
      assunto: "Criminal",
      relato: "Meu irmão foi preso ontem",
    });
    expect(event).toEqual({ name: "generate_lead", params: { page: "criminal", placement: "formulario", form: "ficha" } });
  });
  it("drops free text placed in an allowed field", () => {
    expect(sanitizeEvent("whatsapp_click", { page: "home", placement: "Maria Souza 62 99999" })?.params).toEqual({ page: "home" });
  });
  it("ignores events the site does not define", () => {
    expect(sanitizeEvent("purchase", { page: "home" })).toBeNull();
  });
});

describe("Google account IDs", () => {
  it("loads no tag when account IDs are empty", () => {
    expect(validTagIds({ gtmId: "", ga4Id: "", adsId: "", metaPixelId: "" })).toEqual({ gtmId: null, ga4Id: null, adsId: null, metaPixelId: null });
  });
  it("recognizes the configured GA4 and Google Ads IDs", () => {
    expect(validTagIds(TRACKING_CONFIG)).toEqual({ gtmId: null, ga4Id: "G-RFBVKWHJW9", adsId: "AW-18629972310", metaPixelId: null });
  });
  it("treats placeholder codes as not configured", () => {
    expect(validTagIds({ gtmId: "GTM-XXXX", ga4Id: "G-", adsId: "AW-XXXXXXXXX", metaPixelId: "000" })).toEqual({ gtmId: null, ga4Id: null, adsId: null, metaPixelId: null });
  });
  it("reports direct contact clicks to Meta without any detail, and nothing from the criminal law page", () => {
    expect(metaEventFor("whatsapp_click", "home", TRACKING_CONFIG.metaExcludedPages)).toBe("Contact");
    expect(metaEventFor("phone_click", "empresarial", TRACKING_CONFIG.metaExcludedPages)).toBe("Contact");
    expect(metaEventFor("whatsapp_click", "criminal", TRACKING_CONFIG.metaExcludedPages)).toBeNull();
    expect(metaEventFor("generate_lead", "ficha", TRACKING_CONFIG.metaExcludedPages)).toBeNull();
  });
});
