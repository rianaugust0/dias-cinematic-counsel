import { describe, expect, it } from "vitest";

import { siteHtml, type SitePageName } from "@/site/pages";

const PAGES: SitePageName[] = ["home", "sobre", "atuacao", "empresarial", "trabalhista", "criminal", "calendario", "documentos", "privacidade"];

describe("Site structure", () => {
  it("opens with the visitor's situation: areas right after the first fold, biography only on the lawyer's page", () => {
    const home = siteHtml("home");
    const order = ["inicio", "areas", "como", "advogado", "contato"].map((id) => home.indexOf(`id="${id}"`));
    expect(order.every((at) => at > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(home.slice(order[0], order[1]).match(/<section/g)).toHaveLength(1);
    expect(home).not.toContain('id="trajetoria"');
    expect(home).not.toContain("infância");
    expect(siteHtml("sobre")).toContain('id="trajetoria"');
  });

  it("offers contact only by WhatsApp: no intake sheet, phone call button, or form on any page", () => {
    for (const page of PAGES) {
      const html = siteHtml(page);
      expect(html).not.toContain("ficha-de-atendimento");
      expect(html).not.toMatch(/<form\b/);
      expect(html).toContain("wa.me/5562999068812");
      expect(html).not.toContain("tel:+5562999068812");
    }
  });
});
