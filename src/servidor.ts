// servidor.ts — HTTP local do ARA 161 (só 127.0.0.1, sem dependências).
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { avaliarPlanilha, demo } from "./planilha.ts";
import type { Celulas } from "./planilha.ts";
import { pagina } from "./pagina.ts";

export const PORTA = 1610;
export const VERSAO = "1.0.0";

function json(res: ServerResponse, status: number, valor: unknown): void {
  const corpo = JSON.stringify(valor);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(corpo);
}

export function criarServidor(): Server {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    const rota = (req.url ?? "/").split("?")[0];
    if (req.method === "GET" && rota === "/api/health") {
      json(res, 200, { ok: true, agente: "ara161", porta: PORTA });
    } else if (req.method === "GET" && rota === "/api/demo") {
      json(res, 200, demo());
    } else if (req.method === "POST" && rota === "/api/avaliar") {
      let corpo = "";
      req.on("data", (pedaco) => { corpo += pedaco; });
      req.on("end", () => {
        try {
          const dados = JSON.parse(corpo || "{}") as { celulas?: Celulas };
          json(res, 200, avaliarPlanilha(dados.celulas ?? {}));
        } catch {
          json(res, 400, { erro: "JSON inválido" });
        }
      });
    } else if (req.method === "GET" && (rota === "/" || rota === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(pagina());
    } else {
      json(res, 404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(porta: number = PORTA): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 161 · Planilhas Essenciais em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
