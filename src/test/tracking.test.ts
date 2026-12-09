import { describe, expect, it } from "vitest";

import { TRACKING_CONFIG } from "@/lib/tracking-config";
import { sanitizeEvent, validTagIds } from "@/lib/tracking-events";

describe("Conversion events", () => {
  it("never forwards personal data, the subject or the report of a form", () => {
    const event = sanitizeEvent("generate_lead", {
      page: "criminal",
      placement: "solicitar",
      form: "rapido",
      nome: "Maria Souza",
      tel: "(62) 9 9999-0000",
      assunto: "Criminal",
      relato: "Meu irmão foi preso ontem",
    });
    expect(event).toEqual({ name: "generate_lead", params: { page: "criminal", placement: "solicitar", form: "rapido" } });
  });
  it("drops free text placed in an allowed field", () => {
    expect(sanitizeEvent("whatsapp_click", { page: "home", placement: "Maria Souza 62 99999" })?.params).toEqual({ page: "home" });
  });
  it("ignores events the site does not define", () => {
    expect(sanitizeEvent("purchase", { page: "home" })).toBeNull();
  });
});

describe("Google account IDs", () => {
  it("ships with no account configured, so no tag loads", () => {
    expect(validTagIds(TRACKING_CONFIG)).toEqual({ gtmId: null, ga4Id: null, adsId: null });
  });
  it("treats placeholder codes as not configured", () => {
    expect(validTagIds({ gtmId: "GTM-XXXX", ga4Id: "G-", adsId: "AW-XXXXXXXXX" })).toEqual({ gtmId: null, ga4Id: null, adsId: null });
  });
});
