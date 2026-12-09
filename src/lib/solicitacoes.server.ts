import { supabaseAdmin } from "@/integrations/supabase/client.server";

import type { Solicitacao } from "./solicitacoes";

/** Stores a validated contact request; visitors have no direct access to the table. */
export async function storeSolicitacao(input: Solicitacao): Promise<boolean> {
  if (input.site) return true;
  const { error } = await supabaseAdmin.from("solicitacoes_atendimento").insert({
    nome: input.nome,
    telefone: input.telefone,
    assunto: input.assunto,
    pagina: input.pagina,
  });
  if (error) console.error("solicitacao insert failed", error.message);
  return !error;
}
