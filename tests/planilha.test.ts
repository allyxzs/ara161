import assert from "node:assert/strict";
import { test } from "node:test";
import {
  avaliarPlanilha, demo, expandirIntervalo, graficoSvg, PLANILHA_DEMO,
} from "../src/planilha.ts";

test("SOMA, MÉDIA, MAX, MIN e CONTAR sobre intervalo", () => {
  const { valores, erros } = avaliarPlanilha({
    B1: "10", B2: "20", B3: "30",
    B4: "=SOMA(B1:B3)", B5: "=MÉDIA(B1:B3)", B6: "=MAX(B1:B3)",
    B7: "=MIN(B1:B3)", B8: "=CONTAR(B1:B3)",
  });
  assert.deepEqual(erros, {});
  assert.equal(valores.B4, 60);
  assert.equal(valores.B5, 20);
  assert.equal(valores.B6, 30);
  assert.equal(valores.B7, 10);
  assert.equal(valores.B8, 3);
});

test("aritmética com referências, parênteses e decimal com vírgula", () => {
  const { valores } = avaliarPlanilha({
    A1: "8,5", A2: "7", A3: "=(A1+A2)/2", A4: "=A1*2+1", A5: "=-A2",
  });
  assert.equal(valores.A1, 8.5);
  assert.equal(valores.A3, 7.75);
  assert.equal(valores.A4, 18);
  assert.equal(valores.A5, -7);
});

test("texto fica texto e célula vazia conta como zero em fórmula", () => {
  const { valores, erros } = avaliarPlanilha({ A1: "Moradia", B1: "=C1+5" });
  assert.deepEqual(erros, {});
  assert.equal(valores.A1, "Moradia");
  assert.equal(valores.B1, 5);
});

test("erros legíveis: circular, divisão por zero, função desconhecida", () => {
  const { erros } = avaliarPlanilha({
    A1: "=A2", A2: "=A1", B1: "=1/0", C1: "=RAIZ(4)",
  });
  assert.match(erros.A1, /circular/);
  assert.match(erros.B1, /divisão por zero/);
  assert.match(erros.C1, /função desconhecida/);
});

test("expandirIntervalo cobre retângulo e ordem invertida", () => {
  assert.deepEqual(expandirIntervalo("B2", "B1"), ["B1", "B2"]);
  assert.deepEqual(expandirIntervalo("A1", "B2"), ["A1", "A2", "B1", "B2"]);
});

test("demo e gráfico determinísticos", () => {
  assert.deepEqual(demo(), demo());
  const d = demo();
  assert.equal(d.agente, "ara161");
  assert.equal(d.total, 2920);
  assert.equal(d.media, 730);
  assert.equal(d.maior_gasto, 1500);
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().startsWith("<svg"));
  assert.equal(avaliarPlanilha(PLANILHA_DEMO).valores.B5, 2920);
});
