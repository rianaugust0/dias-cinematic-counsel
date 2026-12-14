import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";

import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";

export const OPEN_COOKIE_SETTINGS = "open-cookie-settings";
const PURPOSES: Purpose[] = ["analytics", "advertising"];
const POLICY_PATH = "/privacidade";

const button =
  "min-h-11 border border-foreground px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * Asks every visitor before any measurement tag runs, in a bar at the bottom that leaves
 * the page readable and usable; only the settings open as a dialog. `children` is the page.
 */
export function CookieConsent({ children }: { children: ReactNode }) {
  const onPolicy = useLocation({ select: (l) => l.pathname === POLICY_PATH });
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [gpc, setGpc] = useState(false);
  const [switches, setSwitches] = useState({ analytics: false, advertising: false });
  const panel = useRef<HTMLDivElement>(null);
  const modal = open && settings && !onPolicy;

  useEffect(() => {
    let live = true;
    setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
    const ask = () => void needsAnswer(PURPOSES).then((needed) => live && needed && setOpen(true));
    ask();
    const openSettings = () => {
      setSwitches({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" });
      setSettings(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, openSettings);
    const stop = onConsentChange(() => undefined);
    return () => {
      live = false;
      stop();
      window.removeEventListener(OPEN_COOKIE_SETTINGS, openSettings);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      root.classList.remove("consent-open");
      root.style.removeProperty("--consent-h");
      return;
    }
    if (modal) {
      root.classList.remove("consent-open");
      root.style.removeProperty("--consent-h");
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      panel.current?.focus();
      return () => {
        document.body.style.overflow = previous;
      };
    }
    // Hide the fixed mobile contact bar while the cookie bar is visible so bars never stack.
    root.classList.add("consent-open");
    const height = panel.current?.offsetHeight ?? 0;
    root.style.setProperty("--consent-h", `${height}px`);
    return () => {
      root.classList.remove("consent-open");
      root.style.removeProperty("--consent-h");
    };
  }, [open, modal, settings]);

  const finish = (analytics: boolean, advertising: boolean) => {
    saveChoices({ analytics: analytics ? "granted" : "denied", advertising: advertising ? "granted" : "denied" });
    setSettings(false);
    setOpen(false);
  };

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!modal || event.key !== "Tab") return;
    const items = panel.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])");
    const first = items?.[0];
    const last = items?.[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <div inert={modal}>{children}</div>
      {open && (
        <div
          className={
            modal
              ? "fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-scrim p-4"
              : "fixed inset-x-0 bottom-0 z-50"
          }
        >
          <div
            ref={panel}
            role="dialog"
            aria-modal={modal ? true : undefined}
            aria-labelledby="consent-title"
            tabIndex={-1}
            onKeyDown={trapFocus}
            className={
              "ui bg-card font-sans text-card-foreground outline-hidden " +
              (modal
                ? "w-full max-w-xl border border-border p-6 sm:p-8"
                : settings
                  ? "border-t border-border p-5 sm:px-8"
                  : "border-t border-border px-3.5 py-2.5 sm:px-8 sm:py-3 lg:flex lg:items-center lg:gap-8")
            }
          >
            <h2 id="consent-title" className={settings ? "font-serif text-2xl font-light" : "sr-only"}>
              {settings ? "Preferências de cookies" : "Sua privacidade"}
            </h2>
            {settings ? (
              <div className="mt-4 text-sm">
                {gpc && (
                  <p className="mb-3 text-muted-foreground">
                    O sinal de privacidade do seu navegador está ativo e é respeitado: a medição opcional fica desligada.
                  </p>
                )}
                <div className="border-t border-border py-3">
                  <p className="font-medium">Necessários</p>
                  <p className="text-muted-foreground">Sempre ativos. Contamos as visitas sem identificar você.</p>
                </div>
                {(
                  [
                    ["analytics", "Medição de visitas, fornecida por Lovable e Google", "Mede cliques e outras ações para melhorar o site."],
                    ["advertising", "Publicidade, fornecida por Google e Meta", "Mede o resultado dos anúncios do escritório."],
                  ] as const
                ).map(([key, label, text]) => (
                  <label key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border py-3">
                    <span className="min-w-0">
                      <span className="block font-medium">{label}</span>
                      <span className="block text-muted-foreground">{text}</span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="size-5 shrink-0 accent-primary"
                      disabled={gpc}
                      checked={!gpc && switches[key]}
                      onChange={(e) => setSwitches((s) => ({ ...s, [key]: e.target.checked }))}
                    />
                  </label>
                ))}
                <div className="mt-4 flex justify-end">
                  <button type="button" className={button} onClick={() => finish(switches.analytics, switches.advertising)}>
                    Salvar preferências
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="min-w-0 text-xs leading-snug text-muted-foreground sm:text-[13px] lg:flex-1">
                  Contamos as visitas sem identificar você. Se aceitar, também medimos cliques e usamos cookies para avaliar
                  nossos anúncios.{" "}
                  <a href={POLICY_PATH} className="text-primary underline underline-offset-4">
                    Política de privacidade
                  </a>
                  {" · "}
                  <button type="button" className="inline underline underline-offset-4" onClick={() => setSettings(true)}>
                    Preferências de cookies
                  </button>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 lg:mt-0 lg:flex lg:shrink-0">
                  <button type="button" className="min-h-10 border border-foreground px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm" onClick={() => finish(false, false)}>
                    Recusar tudo
                  </button>
                  <button type="button" className="min-h-10 border border-foreground bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm" onClick={() => finish(true, true)}>
                    Aceitar tudo
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
