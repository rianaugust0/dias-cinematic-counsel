import { z } from "zod";

export const ASSUNTOS = ["Empresarial", "Trabalhista", "Criminal", "Outro assunto"] as const;

/** A contact request as the short form sends it; the same rules run in the browser and on the server. */
export const solicitacaoSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  telefone: z
    .string()
    .trim()
    .max(20)
    .refine((value) => value.replace(/\D/g, "").length >= 10),
  assunto: z.enum(ASSUNTOS),
  pagina: z.string().trim().max(40).default("home"),
  consentimento: z.literal(true),
  // Filled only by automated senders; real visitors never see the field.
  site: z.string().max(200).optional(),
});

export type Solicitacao = z.infer<typeof solicitacaoSchema>;
