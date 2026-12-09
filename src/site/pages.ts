// One HTML part per section of the preserved site; a page is an ordered list of parts.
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
import barFicha from "./parts/bar-ficha.html?raw";
import barPrivacidade from "./parts/bar-privacidade.html?raw";
import situacoes from "./parts/situacoes.html?raw";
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
import solicitar from "./parts/solicitar.html?raw";
import formulario from "./parts/formulario.html?raw";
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
  | "ficha"
  | "privacidade";

const MAIN: Record<SitePageName, string[]> = {
  home: [inicio, situacoes, advogado, como, duvidas, solicitar, contato],
  sobre: [barSobre, sobre, manifesto, contato],
  atuacao: [barAtuacao, atuacao, contato],
  empresarial: [lpEmpresarial, situacoesEmpresarial, advogado, como, duvidasEmpresarial, solicitar, contato],
  trabalhista: [lpTrabalhista, situacoesTrabalhista, advogado, como, duvidasTrabalhista, solicitar, contato],
  criminal: [lpCriminal, situacoesCriminal, advogado, como, duvidasCriminal, solicitar, contato],
  calendario: [barCalendario, dias, contato],
  documentos: [barDocumentos, pasta, contato],
  ficha: [barFicha, formulario, contato],
  privacidade: [barPrivacidade, privacidade, contato],
};

const BEFORE = [sprite, header, mmenu].join("");
const AFTER = [footer, waF, mbar].join("");

/** The full markup of one page: shared header, the page's sections, shared footer. */
export function siteHtml(page: SitePageName): string {
  return `${BEFORE}<main id="conteudo">${MAIN[page].join("")}</main>${AFTER}`;
}
