import assert from "node:assert/strict";
import { test } from "node:test";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

test("servidor: health, demo, página e POST /api/avaliar", async () => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${porta}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
    assert.deepEqual(health, { ok: true, agente: "ara161", porta: 1610 });

    const demo = await (await fetch(`${base}/api/demo`)).json() as Record<string, unknown>;
    assert.equal(demo.agente, "ara161");
    assert.equal(demo.total, 2920);

    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /Planilhas Essenciais/);
    assert.match(pagina, /SOMA\(B1:B4\)/);

    const resposta = await fetch(`${base}/api/avaliar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ celulas: { B1: "10", B2: "20", B3: "=SOMA(B1:B2)" } }),
    });
    const avaliacao = await resposta.json() as { valores: Record<string, unknown> };
    assert.equal(avaliacao.valores.B3, 30);
  } finally {
    servidor.close();
  }
});
