# ARA 161 · Planilhas Essenciais

![Demonstração do ARA 161 calculando =SOMA(B1:B4) ao vivo](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo do ARA 161 — grade de planilha verde">

**Fórmulas, tabelas e gráficos para iniciantes — planilha sem medo.**

Agente local e privado da família ARA (Fundamentos & Aprendizado), em
TypeScript no Node 22+ sem nenhuma dependência: mini-planilha editável com
`SOMA`, `MÉDIA`, `MAX`, `MIN` e `CONTAR` recalculando ao vivo, barra de
fórmulas, exemplos prontos (orçamento, notas, vendas) e gráfico de barras —
tudo na sua máquina.

## O que ele faz

- **Grade editável** — células A–C × 1–7 com número, texto ou fórmula;
  o resultado aparece embaixo de cada fórmula, na hora.
- **Funções essenciais** — `=SOMA(B1:B4)`, `=MÉDIA(B1:B4)`, `=MAX(B1:B4)`,
  `=MIN(B1:B4)`, `=CONTAR(B1:B4)`, intervalos retangulares e argumentos
  separados por `;`.
- **Aritmética completa** — `=B1+B2`, `=(A1+A2)/2`, decimal com vírgula
  (`8,5`) do jeito brasileiro.
- **Erros legíveis** — referência circular, divisão por zero e função
  desconhecida viram mensagem clara na célula, sem derrubar a planilha.
- **Exemplos em pílulas** — orçamento do mês, notas da turma e vendas da
  semana para fuçar sem medo de quebrar nada.

## Demonstração (saída real, determinística e offline)

```console
$ ./bin/ara161 demo
{
  "agente": "ara161",
  "data_referencia": "2026-12-16",
  "planilha": "Orçamento do mês (exemplo fictício)",
  "valores": {
    "A1": "Moradia", "B1": 1500,
    "A2": "Mercado", "B2": 820,
    "A3": "Transporte", "B3": 340,
    "A4": "Lazer", "B4": 260,
    "A5": "Total", "B5": 2920,
    "A6": "Média", "B6": 730,
    "A7": "Maior gasto", "B7": 1500
  },
  "erros": {},
  "total": 2920,
  "media": 730,
  "maior_gasto": 1500,
  "dica": "Comece com =SOMA(B1:B4); depois troque SOMA por MÉDIA, MAX ou MIN."
}
```

![Print da interface do ARA 161](assets/print.png)

![Gráfico do orçamento da demo, gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node 22.18+. Sem dependências (type stripping nativo).

```bash
./bin/ara161 demo                        # demonstração offline
./bin/ara161 avaliar exemplo/planilha.json
./bin/ara161 grafico assets/grafico.svg
./bin/ara161 serve                       # http://127.0.0.1:1610
make test                                # node --test
make check                               # testes + gráfico byte a byte + demo + exemplo
```

## API local (só 127.0.0.1:1610)

| Rota | Descrição |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara161","porta":1610}` |
| `GET /api/demo` | a mesma demo determinística da CLI |
| `POST /api/avaliar` | `{"celulas":{"B1":"10","B2":"=SOMA(B1:B1)"}}` → valores e erros por célula |

## Privacidade

Servidor só em `127.0.0.1`, sem rede externa, CDN ou telemetria. Seu
orçamento não sai da máquina.

## Testes

7 testes cobrindo as cinco funções, aritmética com referências e decimal com
vírgula, erros legíveis, expansão de intervalos, demo e gráfico
determinísticos e o servidor (health, demo, página e POST). Rode `make check`
numa cópia limpa para conferir.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
