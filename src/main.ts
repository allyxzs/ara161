// main.ts — CLI do ARA 161 · Planilhas Essenciais.
import { readFileSync, writeFileSync } from "node:fs";
import { avaliarPlanilha, demo, graficoSvg } from "./planilha.ts";
import type { Celulas } from "./planilha.ts";
import { servir, VERSAO } from "./servidor.ts";

const USO = `ARA 161 · Planilhas Essenciais — fórmulas, tabelas e gráficos para iniciantes

Uso:
  ara161 demo                      demonstração determinística offline
  ara161 avaliar <planilha.json>   avalia {"celulas": {"B1": "10", "B2": "=SOMA(B1:B1)"}}
  ara161 grafico [arquivo]         gera o grafico.svg (padrão: assets/grafico.svg)
  ara161 serve                     sobe a página em http://127.0.0.1:1610
  ara161 --version
`;

function main(): number {
  const [cmd, ...resto] = process.argv.slice(2);
  switch (cmd) {
    case "--version":
      console.log(`ara161 ${VERSAO}`);
      return 0;
    case "demo":
      console.log(JSON.stringify(demo(), null, 2));
      return 0;
    case "avaliar": {
      if (!resto[0]) { console.error(USO); return 2; }
      const dados = JSON.parse(readFileSync(resto[0], "utf-8")) as { celulas?: Celulas };
      console.log(JSON.stringify(avaliarPlanilha(dados.celulas ?? {}), null, 2));
      return 0;
    }
    case "grafico": {
      const destino = resto[0] ?? "assets/grafico.svg";
      writeFileSync(destino, graficoSvg());
      console.log(`gráfico gerado em ${destino}`);
      return 0;
    }
    case "serve":
      servir();
      return 0;
    case undefined:
    case "ajuda":
    case "-h":
    case "--help":
      console.log(USO);
      return 0;
    default:
      console.error(USO);
      return 2;
  }
}

process.exitCode = main();
