import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [{ title: "Pedidos de atendimento | Dias Advocacia" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: PainelPage,
});

const GOOGLE_LOGO = (
  <svg aria-hidden="true" className="size-[18px]!" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

const providerButton = "h-11 w-full justify-center gap-2.5 rounded-none px-3 text-sm font-medium shadow-none";

function PainelPage() {
  // undefined while the saved session is being read.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    void supabase.auth.getSession().then(({ data: current }) => setSession(current.session));
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = async (provider: "google" | "lovable") => {
    setProblem("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/painel` });
    if (result.error) setProblem("Não foi possível entrar. Tente novamente.");
  };

  return (
    <div className="ui min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-8">
          <div className="min-w-0">
            <p className="truncate font-serif text-xl font-light">Pedidos de atendimento</p>
            <p className="truncate text-xs text-muted-foreground">Dias Advocacia · área restrita</p>
          </div>
          {session ? (
            <Button variant="outline" className="rounded-none shadow-none" onClick={() => void supabase.auth.signOut()}>
              Sair
            </Button>
          ) : (
            <Link to="/" className="text-sm underline underline-offset-4">
              Voltar ao site
            </Link>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        {session === undefined ? (
          <p className="text-sm text-muted-foreground">Carregando…</p>
        ) : session === null ? (
          <div className="mx-auto max-w-sm">
            <h1 className="font-serif text-3xl font-light">Entrar</h1>
            <p className="mt-2 text-sm text-muted-foreground">Acesso exclusivo do escritório.</p>
            <div className="mt-6 grid gap-3">
              <Button
                type="button"
                className={`${providerButton} border border-[#747775] bg-[#FFFFFF] text-[#1F1F1F] hover:bg-[#F2F2F2]`}
                onClick={() => void signIn("google")}
              >
                {GOOGLE_LOGO}
                Continuar com o Google
              </Button>
              <Button type="button" variant="outline" className={providerButton} onClick={() => void signIn("lovable")}>
                <LovableMark className="size-[18px]!" />
                Continuar com Lovable
              </Button>
            </div>
            {problem && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {problem}
              </p>
            )}
          </div>
        ) : (
          <Pedidos userId={session.user.id} email={session.user.email ?? ""} />
        )}
      </main>
    </div>
  );
}

function Pedidos({ userId, email }: { userId: string; email: string }) {
  const client = useQueryClient();
  // Row-level rules decide what comes back: without the admin role both reads are empty.
  const role = useQuery({
    queryKey: ["painel", "role", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin");
      if (error) throw error;
      return data.length > 0;
    },
  });
  const pedidos = useQuery({
    queryKey: ["painel", "pedidos", userId],
    enabled: role.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("solicitacoes_atendimento")
        .select("id, created_at, nome, telefone, assunto, pagina, status")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["painel", "pedidos"] });
  const setStatus = useMutation({
    mutationFn: async (input: { id: string; status: "novo" | "atendido" }) => {
      const { error } = await supabase.from("solicitacoes_atendimento").update({ status: input.status }).eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("solicitacoes_atendimento").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  if (role.isPending) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (role.isError || pedidos.isError)
    return <p className="text-sm text-destructive">Não foi possível carregar os pedidos. Recarregue a página.</p>;
  if (!role.data)
    return (
      <div className="max-w-md">
        <h1 className="font-serif text-3xl font-light">Sem acesso</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          A conta {email} não tem permissão para ver os pedidos. O acesso é liberado pelo responsável pelo site.
        </p>
      </div>
    );
  if (pedidos.isPending) return <p className="text-sm text-muted-foreground">Carregando…</p>;

  const when = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
  return (
    <>
      <h1 className="font-serif text-3xl font-light">
        {pedidos.data.length} {pedidos.data.length === 1 ? "pedido" : "pedidos"}
      </h1>
      {pedidos.data.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhum pedido registrado até agora.</p>
      ) : (
        <ul className="mt-6 border-t border-border">
          {pedidos.data.map((pedido) => (
            <li
              key={pedido.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-border py-4 sm:flex"
            >
              <div className="min-w-0 sm:flex-1">
                <p className="truncate font-medium">{pedido.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {pedido.assunto} · {when.format(new Date(pedido.created_at))} · página {pedido.pagina}
                </p>
              </div>
              <a className="shrink-0 text-sm underline underline-offset-4" href={`tel:${pedido.telefone.replace(/[^\d+]/g, "")}`}>
                {pedido.telefone}
              </a>
              <Button
                variant={pedido.status === "novo" ? "default" : "outline"}
                className="rounded-none shadow-none"
                disabled={setStatus.isPending}
                onClick={() => setStatus.mutate({ id: pedido.id, status: pedido.status === "novo" ? "atendido" : "novo" })}
              >
                {pedido.status === "novo" ? "Marcar como atendido" : "Atendido · reabrir"}
              </Button>
              <Button
                variant="ghost"
                className="shrink-0 rounded-none"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(`Excluir o pedido de ${pedido.nome}?`)) remove.mutate(pedido.id);
                }}
              >
                Excluir
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
