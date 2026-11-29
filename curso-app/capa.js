/* Capas da Plataforma Curso: o mesmo desenho no site (SVG) e na fábrica (PNG).
   capaSVG(titulo, tipo, tema) -> texto SVG 900x1200. temaDe(texto) -> id do tema. */
(function(raiz){
  var TEMAS = {
    negocio:  { f1:'#0E1F3D', f2:'#1F3F73', ac:'#E2B04A', cl:'#F6E7C1', nome:'NEGÓCIO' },
    dinheiro: { f1:'#06372E', f2:'#0F6B57', ac:'#E8C15A', cl:'#EAF6EF', nome:'DINHEIRO' },
    emprego:  { f1:'#221A4D', f2:'#3E2F8C', ac:'#FF8A5B', cl:'#EEE9FF', nome:'CARREIRA' },
    estudo:   { f1:'#073B4C', f2:'#0F7C8C', ac:'#FFD166', cl:'#E6F7F9', nome:'ESTUDO' },
    familia:  { f1:'#5A1F16', f2:'#A2452F', ac:'#F7C873', cl:'#FCEDE3', nome:'FAMÍLIA' },
    producao: { f1:'#1E3A16', f2:'#3F7A2C', ac:'#F2C14E', cl:'#EEF6E6', nome:'OFÍCIOS' },
    fe:       { f1:'#3B0D19', f2:'#7A1E33', ac:'#E9C46A', cl:'#FBEFE4', nome:'FÉ' },
    geral:    { f1:'#14284B', f2:'#1B8A83', ac:'#F0B84D', cl:'#EAF2F8', nome:'PRÁTICO' }
  };
  var REGRAS = [
    ['fe', /b[íi]blia|f[ée]\b|crist|deus|ora[çc]|igreja|evangel/i],
    ['dinheiro', /dinheiro|financ|poupan|or[çc]amento|d[íi]vida|invest|sal[áa]rio|despesa|custo|pre[çc]o/i],
    ['emprego', /emprego|curr[íi]culo|\bcv\b|entrevista|carreira|linkedin|profiss|concurso|psicot/i],
    ['estudo', /estud|exame|escola|aprend|mem[óo]ria|leitura|resumo|matem|h[áa]bito|produtiv/i],
    ['familia', /fam[íi]lia|filhos|crian[çc]|casal|pais\b|educar|beb[ée]|casamento/i],
    ['producao', /costur|agricult|piscicult|peixe|cozinh|receita|horta|gado|galinha|aves|pesca|soldad|canaliza|eletric|mec[âa]nic|oficina|constru/i],
    ['negocio', /neg[óo]cio|empreend|vend[ae]|cliente|loja|lucro|caixa|stock|marketing|comerci|fornecedor|gest[ãa]o|empresa/i]
  ];
  function temaDe(t){ t = String(t || ''); for(var i = 0; i < REGRAS.length; i++) if(REGRAS[i][1].test(t)) return REGRAS[i][0]; return 'geral'; }
  function x(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function linhas(t, max, n){
    var p = String(t).replace(/\s+/g, ' ').trim().split(' '), out = [], at = '';
    p.forEach(function(w){ if((at + ' ' + w).trim().length > max && at){ out.push(at); at = w; } else at = (at + ' ' + w).trim(); });
    if(at) out.push(at);
    if(out.length > n){ out = out.slice(0, n); out[n - 1] = out[n - 1].replace(/[,.:;]?$/, '…'); }
    return out;
  }
  var ICONES = {
    negocio: '<path d="M0 60h28V28H0zM36 60h28V8H36zM72 60h28V40H72z" /><path d="M-4 66h108" stroke-width="6" fill="none"/>',
    dinheiro: '<circle cx="50" cy="36" r="34" fill="none" stroke-width="7"/><path d="M50 14v44M62 24c-4-5-20-6-22 3s22 8 22 18-18 10-24 3" fill="none" stroke-width="6" stroke-linecap="round"/>',
    emprego: '<rect x="4" y="18" width="92" height="56" rx="8" fill="none" stroke-width="7"/><path d="M34 18v-8h32v8M4 44h92" fill="none" stroke-width="6"/>',
    estudo: '<path d="M50 14 0 34l50 20 50-20zM18 42v18c18 12 46 12 64 0V42" fill="none" stroke-width="6" stroke-linejoin="round"/>',
    familia: '<circle cx="30" cy="18" r="12"/><circle cx="72" cy="22" r="9"/><path d="M8 72c0-22 44-22 44 0zM56 72c0-18 34-18 34 0z"/>',
    producao: '<path d="M50 74V28M50 44c-22 0-30-16-30-30 22 0 30 14 30 30zM50 36c18 0 28-12 28-26-18 0-28 10-28 26z" fill="none" stroke-width="6" stroke-linecap="round"/>',
    fe: '<path d="M42 0h16v24h22v16H58v40H42V40H20V24h22z"/>',
    geral: '<path d="M10 40l26 26 54-56" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function capaSVG(titulo, tipo, tema){
    var T = TEMAS[tema] || TEMAS[temaDe(titulo)] || TEMAS.geral, id = tema && TEMAS[tema] ? tema : temaDe(titulo);
    var ferr = /FERRAMENTA|KIT|CALCULADORA|PLANEADOR/i.test(tipo || '');
    var TT = String(titulo || 'Guia prático').toUpperCase(), tam = 76, ls;
    [76, 66, 58, 52].some(function(t){ tam = t; ls = linhas(TT, Math.floor(740 / (t * 0.72)), 6); return ls.length <= (t >= 66 ? 4 : 5); });
    ls = linhas(TT, Math.floor(740 / (tam * 0.72)), 5); var y0 = 360;
    var tit = ls.map(function(l, i){ return '<text x="80" y="' + (y0 + i * (tam + 14)) + '" font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="' + tam + '" fill="#FFFFFF">' + x(l) + '</text>'; }).join('');
    var fimTit = y0 + (ls.length - 1) * (tam + 14);
    var rotulo = x((tipo || (ferr ? 'FERRAMENTA' : 'GUIA PRÁTICO')).toUpperCase());
    var arte = ferr
      ? '<g transform="translate(560,760) rotate(-6)"><rect width="250" height="380" rx="34" fill="#0B1222" stroke="' + T.ac + '" stroke-width="6"/><rect x="18" y="40" width="214" height="300" rx="14" fill="' + T.cl + '"/>' +
        '<rect x="36" y="62" width="120" height="16" rx="8" fill="' + T.f2 + '"/><rect x="36" y="98" width="178" height="34" rx="9" fill="#FFFFFF" stroke="' + T.f2 + '" stroke-width="3"/><rect x="36" y="146" width="178" height="34" rx="9" fill="#FFFFFF" stroke="' + T.f2 + '" stroke-width="3"/>' +
        '<rect x="36" y="196" width="178" height="40" rx="10" fill="' + T.ac + '"/><rect x="36" y="252" width="80" height="12" rx="6" fill="' + T.f2 + '" opacity=".6"/><rect x="36" y="276" width="140" height="22" rx="6" fill="' + T.f1 + '"/></g>'
      : '<g transform="translate(600,800)"><rect x="-10" y="20" width="230" height="300" rx="10" fill="#000" opacity=".25"/><rect width="230" height="300" rx="10" fill="' + T.cl + '"/><rect width="24" height="300" fill="' + T.ac + '"/>' +
        '<rect x="50" y="48" width="140" height="12" rx="6" fill="' + T.f1 + '" opacity=".75"/><rect x="50" y="74" width="110" height="12" rx="6" fill="' + T.f1 + '" opacity=".45"/>' +
        '<g transform="translate(70,130)" fill="' + T.f2 + '" stroke="' + T.f2 + '">' + (ICONES[id] || ICONES.geral) + '</g></g>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200"><defs>' +
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + T.f1 + '"/><stop offset="1" stop-color="' + T.f2 + '"/></linearGradient>' +
      '<radialGradient id="l" cx=".85" cy=".15" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".18"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="900" height="1200" fill="url(#g)"/><rect width="900" height="1200" fill="url(#l)"/>' +
      '<circle cx="820" cy="120" r="210" fill="none" stroke="' + T.ac + '" stroke-opacity=".22" stroke-width="2"/><circle cx="820" cy="120" r="150" fill="none" stroke="' + T.ac + '" stroke-opacity=".16" stroke-width="2"/>' +
      '<g transform="translate(700,60) scale(1.3)" fill="' + T.ac + '" stroke="' + T.ac + '" opacity=".9">' + (ICONES[id] || ICONES.geral) + '</g>' +
      '<rect x="80" y="160" width="' + (rotulo.length * 19 + 44) + '" height="50" rx="25" fill="' + T.ac + '"/><text x="100" y="194" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="24" letter-spacing="3" fill="' + T.f1 + '">' + rotulo + '</text>' +
      '<text x="80" y="268" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="24" letter-spacing="6" fill="' + T.ac + '">' + T.nome + '</text>' + tit +
      '<rect x="80" y="' + (fimTit + 44) + '" width="120" height="8" rx="4" fill="' + T.ac + '"/>' +
      '<text x="80" y="' + (fimTit + 104) + '" font-family="Arial,Helvetica,sans-serif" font-size="30" fill="' + T.cl + '">' + (ferr ? 'Pronta a usar no telemóvel' : 'Passo a passo para aplicar hoje') + '</text>' +
      arte +
      '<text x="80" y="1130" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="26" letter-spacing="7" fill="#FFFFFF" opacity=".9">PLATAFORMA CURSO</text></svg>';
  }
  var api = { capaSVG: capaSVG, temaDe: temaDe, TEMAS: TEMAS };
  if(typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.PCCapa = api;
})(typeof window !== 'undefined' ? window : globalThis);
