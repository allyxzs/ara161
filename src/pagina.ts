// pagina.ts — escuro verde, vidro, neon lima; grade de planilha como
// herói, com fórmulas SOMA/MÉDIA calculadas ao vivo via API local.

export function pagina(): string {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 161 · Planilhas Essenciais</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#f0fdf4;
background:radial-gradient(900px 500px at 85% -10%,#14532d 0,transparent 60%),
radial-gradient(700px 500px at -10% 40%,#052e16 0,transparent 55%),#04150a;min-height:100vh}
.wrap{max-width:1180px;margin:auto;padding:28px 22px 60px}
nav{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px}
nav span{padding:8px 16px;border-radius:999px;background:rgba(132,204,22,.12);
border:1px solid rgba(163,230,53,.4);font-size:14px}nav b{color:#a3e635}
.card{background:rgba(5,46,22,.5);border:1px solid rgba(163,230,53,.3);border-radius:28px;
padding:28px;backdrop-filter:blur(14px);box-shadow:0 24px 60px rgba(0,0,0,.5)}
h1{font-size:50px;margin:6px 0;line-height:1.03}h1 em{color:#84cc16;font-style:normal}
.sub{color:#bbf7d0;font-size:17px;line-height:1.55}
.hero{display:grid;grid-template-columns:.85fr 1.15fr;gap:22px}@media(max-width:960px){.hero{grid-template-columns:1fr}}
.total{text-align:center}.total .numero{font-size:96px;font-weight:800;color:#a3e635;line-height:1.05;
text-shadow:0 0 50px rgba(132,204,22,.45)}
.total .rotulo{color:#bef264;letter-spacing:2px;text-transform:uppercase;font-size:13px}
h2{font-size:28px;margin:38px 0 6px}.hint{color:#86efac;margin:0 0 16px}
.pilulas{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.pilulas button{font:inherit;padding:9px 18px;border-radius:999px;cursor:pointer;
background:rgba(132,204,22,.1);border:1px solid rgba(163,230,53,.45);color:#ecfccb}
.pilulas button:hover{background:#65a30d}
.barra-formula{display:flex;gap:12px;align-items:center;margin-bottom:14px}
.barra-formula b{background:#84cc16;color:#052e16;border-radius:10px;padding:8px 14px;min-width:56px;text-align:center}
.barra-formula span{color:#d9f99d;font-family:ui-monospace,monospace;font-size:17px}
table{border-collapse:separate;border-spacing:6px;width:100%}
th{color:#a3e635;font-size:14px;padding:4px}
td{background:rgba(4,21,10,.65);border:1px solid rgba(163,230,53,.3);border-radius:14px;padding:8px}
td.formula{border-color:#84cc16;background:rgba(132,204,22,.12)}
td input{width:100%;background:transparent;border:0;outline:0;color:#f0fdf4;
font:inherit;font-size:17px;font-family:ui-monospace,monospace}
td .resultado{display:block;color:#a3e635;font-size:14px;min-height:18px;font-weight:700}
td .resultado.erro{color:#f87171;font-weight:400}
code{background:rgba(132,204,22,.16);padding:2px 8px;border-radius:8px;color:#d9f99d}
</style></head><body><div class="wrap">
<nav><span><b>ARA 161</b> · Planilhas Essenciais</span><span>SOMA · MÉDIA · MAX · MIN</span>
<span>127.0.0.1:1610 · local e privado</span></nav>
<section class="hero">
<div class="card"><h1>Planilha sem medo,<br><em>fórmula por fórmula</em>.</h1>
<p class="sub">Edite qualquer célula da grade: números, textos e fórmulas como
<code>=SOMA(B1:B4)</code> recalculam na hora. É a mesma conta do Excel,
sem sair da sua máquina.</p>
<div class="total"><div class="rotulo">total do orçamento (B5)</div>
<div class="numero" id="total">—</div>
<p class="sub" id="resumo">média e maior gasto aparecem aqui</p></div></div>
<div class="card">
<div class="pilulas">
<button onclick="preset('orcamento')">Orçamento do mês</button>
<button onclick="preset('notas')">Notas da turma</button>
<button onclick="preset('vendas')">Vendas da semana</button>
</div>
<div class="barra-formula"><b id="ref-atual">B5</b><span id="formula-atual">=SOMA(B1:B4)</span></div>
<table id="grade"></table>
<p class="hint">Dica: clique numa célula para ver a fórmula dela na barra acima.
Experimente <code>=B1+B2</code>, <code>=MÉDIA(B1:B4)</code> ou <code>=MAX(B1:B4)</code>.</p>
</div></section>
</div><script>
const COLUNAS=['A','B','C'],LINHAS=7;
const presets={
 orcamento:{A1:'Moradia',B1:'1500',A2:'Mercado',B2:'820',A3:'Transporte',B3:'340',A4:'Lazer',B4:'260',A5:'Total',B5:'=SOMA(B1:B4)',A6:'Média',B6:'=MÉDIA(B1:B4)',A7:'Maior gasto',B7:'=MAX(B1:B4)'},
 notas:{A1:'Ana',B1:'8,5',A2:'Bruno',B2:'7',A3:'Carla',B3:'9,5',A4:'Diego',B4:'6',A5:'Média da turma',B5:'=MÉDIA(B1:B4)',A6:'Maior nota',B6:'=MAX(B1:B4)',A7:'Alunos',B7:'=CONTAR(B1:B4)'},
 vendas:{A1:'Seg',B1:'320',A2:'Ter',B2:'410',A3:'Qua',B3:'290',A4:'Qui',B4:'530',A5:'Total',B5:'=SOMA(B1:B4)',A6:'Média/dia',B6:'=MÉDIA(B1:B4)',A7:'Melhor dia',B7:'=MAX(B1:B4)'}
};
const grade=document.getElementById('grade');
let cabecalho='<tr><th></th>'+COLUNAS.map(c=>'<th>'+c+'</th>').join('')+'</tr>';
let corpo='';
for(let l=1;l<=LINHAS;l++){corpo+='<tr><th>'+l+'</th>'+COLUNAS.map(c=>{
 const ref=c+l;return '<td id="td-'+ref+'"><input data-ref="'+ref+'" autocomplete="off">'+
 '<span class="resultado" id="res-'+ref+'"></span></td>'}).join('')+'</tr>'}
grade.innerHTML=cabecalho+corpo;
const entradas=[...document.querySelectorAll('input[data-ref]')];
function celulas(){const obj={};entradas.forEach(e=>{if(e.value.trim())obj[e.dataset.ref]=e.value});return obj}
let temporizador=null;
async function recalcular(){
 const r=await fetch('/api/avaliar',{method:'POST',headers:{'Content-Type':'application/json'},
 body:JSON.stringify({celulas:celulas()})});
 const d=await r.json();
 entradas.forEach(e=>{const ref=e.dataset.ref,res=document.getElementById('res-'+ref);
  document.getElementById('td-'+ref).classList.toggle('formula',e.value.trim().startsWith('='));
  if(d.erros[ref]){res.textContent=d.erros[ref];res.className='resultado erro'}
  else if(e.value.trim().startsWith('=')&&d.valores[ref]!==undefined){
   res.textContent='= '+d.valores[ref];res.className='resultado'}
  else{res.textContent='';res.className='resultado'}});
 const fmt=v=>v===undefined?'—':Number(v).toLocaleString('pt-BR');
 document.getElementById('total').textContent=fmt(d.valores.B5);
 document.getElementById('resumo').textContent=
  'média '+fmt(d.valores.B6)+' · maior '+fmt(d.valores.B7);
}
entradas.forEach(e=>{
 e.addEventListener('input',()=>{clearTimeout(temporizador);
  temporizador=setTimeout(recalcular,180);
  document.getElementById('formula-atual').textContent=e.value||'(vazia)'});
 e.addEventListener('focus',()=>{document.getElementById('ref-atual').textContent=e.dataset.ref;
  document.getElementById('formula-atual').textContent=e.value||'(vazia)'});
});
function preset(nome){const dados=presets[nome];
 entradas.forEach(e=>{e.value=dados[e.dataset.ref]||''});recalcular()}
preset('orcamento');
</script></body></html>`;
}
