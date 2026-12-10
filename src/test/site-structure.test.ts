import { describe, expect, it } from "vitest";

import { siteHtml, type SitePageName } from "@/site/pages";

const PAGES: SitePageName[] = ["home", "sobre", "atuacao", "empresarial", "trabalhista", "criminal", "calendario", "documentos", "privacidade"];

describe("Site structure", () => {
  it("shows the areas of practice right after the first fold, before the lawyer's story", () => {
    const home = siteHtml("home");
    const order = ["inicio", "areas", "escolha", "trajetoria"].map((id) => home.indexOf(`id="${id}"`));
    expect(order.every((at) => at > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(home.slice(order[0], order[1]).match(/<section/g)).toHaveLength(1);
  });

  it("offers contact only by WhatsApp or phone: no intake sheet and no form on any page", () => {
    for (const page of PAGES) {
      const html = siteHtml(page);
      expect(html).not.toContain("ficha-de-atendimento");
      expect(html).not.toMatch(/<form\b/);
      expect(html).toContain("wa.me/5562999068812");
      expect(html).toContain("tel:+5562999068812");
    }
  });
});
