// One HTML part per section of the preserved site; a page is an ordered list of parts.
import { ARTICLES } from "./articles";
import sprite from "./parts/sprite.html?raw";
import header from "./parts/header.html?raw";
import mmenu from "./parts/mmenu.html?raw";
import inicio from "./parts/inicio.html?raw";
import lpEmpresarial from "./parts/lp-empresarial.html?raw";
import lpTrabalhista from "./parts/lp-trabalhista.html?raw";
import lpCriminal from "./parts/lp-criminal.html?raw";
import barSobre from "./parts/bar-sobre.html?raw";
import barAtuacao from "./parts/bar-atuacao.html?raw";
import barCalendario from "./parts/bar-calendario.html?raw";
import barDocumentos from "./parts/bar-documentos.html?raw";
import barPrivacidade from "./parts/bar-privacidade.html?raw";
import areasHome from "./parts/areas-home.html?raw";
import advogadoHome from "./parts/advogado-home.html?raw";
import trajetoria from "./parts/trajetoria.html?raw";
import metodo from "./parts/metodo.html?raw";
import pratica from "./parts/pratica.html?raw";
import filme from "./parts/filme.html?raw";
import onde from "./parts/onde.html?raw";
import ctxEmpresarial from "./parts/ctx-empresarial.html?raw";
import ctxTrabalhista from "./parts/ctx-trabalhista.html?raw";
import ctxCriminal from "./parts/ctx-criminal.html?raw";
import infoEmpresarial from "./parts/info-empresarial.html?raw";
import infoTrabalhista from "./parts/info-trabalhista.html?raw";
import infoCriminal from "./parts/info-criminal.html?raw";
import situacoesEmpresarial from "./parts/situacoes-empresarial.html?raw";
import situacoesTrabalhista from "./parts/situacoes-trabalhista.html?raw";
import situacoesCriminal from "./parts/situacoes-criminal.html?raw";
import sobre from "./parts/sobre.html?raw";
import manifesto from "./parts/manifesto.html?raw";
import atuacao from "./parts/atuacao.html?raw";
import dias from "./parts/dias.html?raw";
import pasta from "./parts/pasta.html?raw";
import advogado from "./parts/advogado.html?raw";
import como from "./parts/como.html?raw";
import duvidas from "./parts/duvidas.html?raw";
import duvidasEmpresarial from "./parts/duvidas-empresarial.html?raw";
import duvidasTrabalhista from "./parts/duvidas-trabalhista.html?raw";
import duvidasCriminal from "./parts/duvidas-criminal.html?raw";
import privacidade from "./parts/privacidade.html?raw";
import contato from "./parts/contato.html?raw";
import footer from "./parts/footer.html?raw";
import waF from "./parts/waF.html?raw";
import mbar from "./parts/mbar.html?raw";

export type SitePageName =
  | "home"
  | "sobre"
  | "atuacao"
  | "empresarial"
  | "trabalhista"
  | "criminal"
  | "calendario"
  | "documentos"
  | "privacidade";

const MAIN: Record<SitePageName, string[]> = {
  // Ad visitors arrive with a problem: situations by area first, then how it works, who the lawyer is and contact.
  home: [inicio, areasHome, como, advogadoHome, pratica, filme, onde, duvidas, contato].map((part) => part.replace(/ nx" data-n="\d+"/g, '"')),
  // The full story (timeline, way of working, commitment) lives only on the lawyer's page.
  sobre: [barSobre, sobre, trajetoria, metodo, manifesto, contato],
  atuacao: [barAtuacao, atuacao, contato],
  empresarial: [lpEmpresarial, ctxEmpresarial, situacoesEmpresarial, infoEmpresarial, como, advogado, duvidasEmpresarial, contato],
  trabalhista: [lpTrabalhista, ctxTrabalhista, situacoesTrabalhista, infoTrabalhista, como, advogado, duvidasTrabalhista, contato],
  criminal: [lpCriminal, ctxCriminal, situacoesCriminal, infoCriminal, como, advogado, duvidasCriminal, contato],
  calendario: [barCalendario, dias, contato],
  documentos: [barDocumentos, pasta, contato],
  privacidade: [barPrivacidade, privacidade, contato],
};

const BEFORE = [sprite, header, mmenu].join("");
const AFTER = [footer, waF, mbar].join("");

/** The full markup of one page: shared header, the page's sections, shared footer. */
export function siteHtml(page: SitePageName): string {
  return siteShell(MAIN[page].join(""));
}

/** Any content inside the shared header and footer; the articles link shows only once an article exists. */
export function siteShell(inner: string): string {
  const after = AFTER.replace("<!--artigos-->", ARTICLES.length ? '<li><a href="/conhecimento-juridico">Conhecimento jurídico</a></li>' : "");
  return `${BEFORE}<main id="conteudo">${inner}${inner.includes('id="contato"') ? "" : contato}</main>${after}`;
}
