// planilha.ts — núcleo do ARA 161 · Planilhas Essenciais.
//
// Mini-planilha para iniciantes: células com número, texto ou fórmula
// (=SOMA(B1:B4), =MÉDIA(B1:B4), =MAX, =MIN, =CONTAR, aritmética com
// + - * / e parênteses, referências como B5). Referência circular e
// divisão por zero viram erro legível, não travamento.

export type Celulas = Record<string, string>;
export type Valor = number | string;

export interface ResultadoPlanilha {
  valores: Record<string, Valor>;
  erros: Record<string, string>;
}

const RE_REF = /^[A-Za-z]+[0-9]+$/;

export function normalizarRef(ref: string): string {
  return ref.trim().toUpperCase();
}

/** Expande um intervalo "B1:B4" (ou "A1:C2") em referências. */
export function expandirIntervalo(inicio: string, fim: string): string[] {
  const analisar = (ref: string): [number, number] => {
    const m = /^([A-Z]+)([0-9]+)$/.exec(normalizarRef(ref));
    if (!m) throw new Error(`referência inválida: ${ref}`);
    let coluna = 0;
    for (const ch of m[1]) coluna = coluna * 26 + (ch.charCodeAt(0) - 64);
    return [coluna, Number(m[2])];
  };
  const [c1, l1] = analisar(inicio);
  const [c2, l2] = analisar(fim);
  const refs: string[] = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
    let letras = "";
    let resto = c;
    while (resto > 0) {
      const mod = (resto - 1) % 26;
      letras = String.fromCharCode(65 + mod) + letras;
      resto = Math.floor((resto - 1) / 26);
    }
    for (let l = Math.min(l1, l2); l <= Math.max(l1, l2); l++) {
      refs.push(`${letras}${l}`);
    }
  }
  return refs;
}

type Token =
  | { tipo: "numero"; valor: number }
  | { tipo: "ref"; valor: string }
  | { tipo: "nome"; valor: string }
  | { tipo: "simbolo"; valor: string };

function tokenizar(formula: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < formula.length) {
    const ch = formula[i];
    if (ch === " " || ch === "\t") { i++; continue; }
    if ("+-*/():;".includes(ch)) { tokens.push({ tipo: "simbolo", valor: ch }); i++; continue; }
    if (/[0-9]/.test(ch)) {
      let texto = "";
      while (i < formula.length && /[0-9.,]/.test(formula[i])) texto += formula[i++];
      // "1.500,50" (pt-BR) e "1500.50" viram número.
      const normalizado = texto.includes(",")
        ? texto.replace(/\./g, "").replace(",", ".")
        : texto;
      tokens.push({ tipo: "numero", valor: Number(normalizado) });
      continue;
    }
    if (/[A-Za-zÀ-ÿ]/.test(ch)) {
      let texto = "";
      while (i < formula.length && /[A-Za-zÀ-ÿ0-9]/.test(formula[i])) texto += formula[i++];
      if (RE_REF.test(texto)) tokens.push({ tipo: "ref", valor: normalizarRef(texto) });
      else tokens.push({ tipo: "nome", valor: texto.toUpperCase() });
      continue;
    }
    throw new Error(`caractere inesperado na fórmula: ${ch}`);
  }
  return tokens;
}

class Avaliador {
  private celulas: Celulas;
  private cache = new Map<string, Valor>();
  private visitando = new Set<string>();

  constructor(celulas: Celulas) {
    this.celulas = {};
    for (const [ref, conteudo] of Object.entries(celulas)) {
      this.celulas[normalizarRef(ref)] = String(conteudo);
    }
  }

  valorCelula(ref: string): Valor {
    ref = normalizarRef(ref);
    if (this.cache.has(ref)) return this.cache.get(ref) as Valor;
    const bruto = this.celulas[ref];
    if (bruto === undefined || bruto.trim() === "") return 0;
    if (this.visitando.has(ref)) throw new Error(`referência circular em ${ref}`);
    this.visitando.add(ref);
    try {
      const texto = bruto.trim();
      let valor: Valor;
      if (texto.startsWith("=")) {
        valor = this.avaliarFormula(texto.slice(1));
      } else if (/^-?[0-9]+([.,][0-9]+)?$/.test(texto)) {
        valor = Number(texto.replace(",", "."));
      } else {
        valor = texto;
      }
      if (typeof valor === "number") valor = Math.round(valor * 1e10) / 1e10;
      this.cache.set(ref, valor);
      return valor;
    } finally {
      this.visitando.delete(ref);
    }
  }

  private numeroDe(ref: string): number {
    const valor = this.valorCelula(ref);
    if (typeof valor !== "number") throw new Error(`${ref} contém texto, não número`);
    return valor;
  }

  avaliarFormula(formula: string): number {
    const tokens = tokenizar(formula);
    let pos = 0;
    const olhar = (): Token | undefined => tokens[pos];
    const consumirSimbolo = (s: string): boolean => {
      const t = olhar();
      if (t && t.tipo === "simbolo" && t.valor === s) { pos++; return true; }
      return false;
    };
    const esperarSimbolo = (s: string): void => {
      if (!consumirSimbolo(s)) throw new Error(`esperado '${s}' na fórmula`);
    };

    const expressao = (): number => {
      let valor = termo();
      for (;;) {
        if (consumirSimbolo("+")) valor += termo();
        else if (consumirSimbolo("-")) valor -= termo();
        else return valor;
      }
    };
    const termo = (): number => {
      let valor = fator();
      for (;;) {
        if (consumirSimbolo("*")) valor *= fator();
        else if (consumirSimbolo("/")) {
          const divisor = fator();
          if (divisor === 0) throw new Error("divisão por zero");
          valor /= divisor;
        } else return valor;
      }
    };
    const fator = (): number => {
      if (consumirSimbolo("-")) return -fator();
      if (consumirSimbolo("+")) return fator();
      const t = olhar();
      if (!t) throw new Error("fórmula incompleta");
      if (t.tipo === "numero") { pos++; return t.valor; }
      if (t.tipo === "ref") { pos++; return this.numeroDe(t.valor); }
      if (t.tipo === "simbolo" && t.valor === "(") {
        pos++;
        const valor = expressao();
        esperarSimbolo(")");
        return valor;
      }
      if (t.tipo === "nome") {
        pos++;
        return funcao(t.valor);
      }
      throw new Error("fórmula inválida");
    };
    const funcao = (nome: string): number => {
      esperarSimbolo("(");
      const valores: number[] = [];
      for (;;) {
        const t = olhar();
        const proximo = tokens[pos + 1];
        if (t && t.tipo === "ref" && proximo && proximo.tipo === "simbolo" && proximo.valor === ":") {
          pos += 2;
          const fim = olhar();
          if (!fim || fim.tipo !== "ref") throw new Error("intervalo incompleto, ex.: B1:B4");
          pos++;
          for (const ref of expandirIntervalo(t.valor, fim.valor)) {
            const bruto = this.celulas[ref];
            if (bruto === undefined || bruto.trim() === "") continue;
            const valor = this.valorCelula(ref);
            if (typeof valor === "number") valores.push(valor);
          }
        } else {
          valores.push(expressao());
        }
        if (!consumirSimbolo(";")) break;
      }
      esperarSimbolo(")");
      switch (nome) {
        case "SOMA": return valores.reduce((a, b) => a + b, 0);
        case "MEDIA": case "MÉDIA":
          if (!valores.length) throw new Error("MÉDIA de intervalo vazio");
          return valores.reduce((a, b) => a + b, 0) / valores.length;
        case "MAX": case "MÁXIMO":
          if (!valores.length) throw new Error("MAX de intervalo vazio");
          return Math.max(...valores);
        case "MIN": case "MÍNIMO":
          if (!valores.length) throw new Error("MIN de intervalo vazio");
          return Math.min(...valores);
        case "CONTAR": return valores.length;
        default: throw new Error(`função desconhecida: ${nome} (use SOMA, MÉDIA, MAX, MIN ou CONTAR)`);
      }
    };

    const resultado = expressao();
    if (pos < tokens.length) throw new Error("fórmula com trecho não reconhecido no fim");
    return resultado;
  }
}

/** Avalia todas as células; erros ficam por célula, sem derrubar o resto. */
export function avaliarPlanilha(celulas: Celulas): ResultadoPlanilha {
  const avaliador = new Avaliador(celulas);
  const valores: Record<string, Valor> = {};
  const erros: Record<string, string> = {};
  for (const ref of Object.keys(celulas)) {
    const normalizada = normalizarRef(ref);
    try {
      valores[normalizada] = avaliador.valorCelula(normalizada);
    } catch (erro) {
      erros[normalizada] = erro instanceof Error ? erro.message : String(erro);
    }
  }
  return { valores, erros };
}

export const PLANILHA_DEMO: Celulas = {
  A1: "Moradia", B1: "1500",
  A2: "Mercado", B2: "820",
  A3: "Transporte", B3: "340",
  A4: "Lazer", B4: "260",
  A5: "Total", B5: "=SOMA(B1:B4)",
  A6: "Média", B6: "=MÉDIA(B1:B4)",
  A7: "Maior gasto", B7: "=MAX(B1:B4)",
};

export function demo(): Record<string, unknown> {
  const { valores, erros } = avaliarPlanilha(PLANILHA_DEMO);
  return {
    agente: "ara161",
    data_referencia: "2026-12-16",
    planilha: "Orçamento do mês (exemplo fictício)",
    valores,
    erros,
    total: valores.B5,
    media: valores.B6,
    maior_gasto: valores.B7,
    dica: "Comece com =SOMA(B1:B4); depois troque SOMA por MÉDIA, MAX ou MIN.",
  };
}

/** Gráfico de barras dos gastos da demo, gerado pelo próprio código. */
export function graficoSvg(): string {
  const { valores } = avaliarPlanilha(PLANILHA_DEMO);
  const itens: Array<[string, number]> = [
    ["Moradia", Number(valores.B1)], ["Mercado", Number(valores.B2)],
    ["Transporte", Number(valores.B3)], ["Lazer", Number(valores.B4)],
  ];
  const maximo = Math.max(...itens.map(([, v]) => v));
  let barras = "";
  itens.forEach(([nome, valor], i) => {
    const y = 72 + i * 52;
    const largura = Math.round((420 * valor) / maximo);
    barras += `<text x="30" y="${y + 18}" fill="#ecfccb" font-size="16" font-family="sans-serif">${nome}</text>` +
      `<rect x="170" y="${y}" width="${largura}" height="28" rx="14" fill="#84cc16"/>` +
      `<text x="${182 + largura}" y="${y + 20}" fill="#d9f99d" font-size="15" font-family="sans-serif">R$ ${valor}</text>`;
  });
  const altura = 100 + itens.length * 52;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${altura}" viewBox="0 0 720 ${altura}">` +
    `<rect width="720" height="${altura}" rx="24" fill="#04150a"/>` +
    `<text x="30" y="44" fill="#f7fee7" font-size="22" font-family="sans-serif" font-weight="bold">ARA 161 · Orçamento do mês (demo)</text>` +
    barras + "</svg>\n";
}
