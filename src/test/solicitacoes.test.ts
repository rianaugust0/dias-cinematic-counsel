import { describe, expect, it } from "vitest";

import { solicitacaoSchema } from "@/lib/solicitacoes";

const valid = { nome: "Maria Souza", telefone: "(62) 99999-0000", assunto: "Trabalhista", pagina: "home", consentimento: true };

describe("Contact request rules", () => {
  it("accepts name, phone with area code, subject and authorization", () => {
    expect(solicitacaoSchema.safeParse(valid).success).toBe(true);
  });
  it("refuses a request without the data-use authorization", () => {
    expect(solicitacaoSchema.safeParse({ ...valid, consentimento: false }).success).toBe(false);
  });
  it("refuses a phone without area code", () => {
    expect(solicitacaoSchema.safeParse({ ...valid, telefone: "99999-0000" }).success).toBe(false);
  });
  it("refuses a subject outside the listed areas", () => {
    expect(solicitacaoSchema.safeParse({ ...valid, assunto: "Tributário" }).success).toBe(false);
  });
});
