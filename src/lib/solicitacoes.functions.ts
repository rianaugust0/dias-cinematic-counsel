import { createServerFn } from "@tanstack/react-start";

import { solicitacaoSchema } from "./solicitacoes";
import { storeSolicitacao } from "./solicitacoes.server";

export const registrarSolicitacao = createServerFn({ method: "POST" })
  .inputValidator((data) => solicitacaoSchema.parse(data))
  .handler(async ({ data }) => ({ ok: await storeSolicitacao(data) }));
