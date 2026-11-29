// Divulgação automática da Plataforma Curso: cria, desenha, agenda, publica (Facebook e Instagram) e mede.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { initWasm, Resvg } from 'npm:@resvg/resvg-wasm@2.6.2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = createClient(URL_, SRK, { auth: { persistSession: false } });
const SITE = 'https://placurso.netlify.app';
const CEOS = ['johnjunior.tchek@gmail.com', 'belcianycosmedionisio@gmail.com'];
const G = 'https://graph.facebook.com/v21.0';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-cron', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const PROIBIDO = /dionuel|luanda|angola|johnlandia|kunica/i;
const PARCEIROS = 'Crie a sua conta Visa em 7 minutos:\nBybit: https://www.bybit.com/cards/?ref=AGBWMZV&source=applet_invite\nBinance: https://www.binance.com/register?ref=758628538';

async function get(n: string) { const { data } = await db.from('segredos').select('valor').eq('nome', n).maybeSingle(); return data?.valor || ''; }
async function fj(url: string, init?: RequestInit) { const r = await fetch(url, init); let j: any = {}; try { j = await r.json(); } catch (_e) { /* */ } return { ok: r.ok, j }; }
async function autorizado(req: Request) {
  const c = req.headers.get('x-cron'); if (c && c === await get('CRON_SEGREDO')) return true;
  const tk = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); if (!tk) return false;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${tk}` } });
  if (!r.ok) return false; const u = await r.json(); return CEOS.includes(String(u.email || '').toLowerCase());
}

// ---------- IA (Gemini) ----------
async function ia(prompt: string): Promise<string> {
  const k = await get('GEMINI_KEY'); if (!k) throw new Error('sem chave da IA');
  let ult = '';
  const t0 = Date.now();
  for (const m of ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-3.8-flash']) {
    for (let t = 0; t < 2; t++) {
      if (Date.now() - t0 > 80000) throw new Error('IA demorou demasiado');
      const r = await fj(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.9, responseMimeType: 'application/json' } }), signal: AbortSignal.timeout(25000) }).catch(() => ({ ok: false, j: { error: { message: 'tempo esgotado (503)' } } }));
      const txt = r.j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
      if (r.ok && txt) return txt;
      ult = r.j?.error?.message || 'vazio';
      if (!/high demand|overloaded|503|unavailable/i.test(ult)) break;
      await new Promise(f => setTimeout(f, 1500));
    }
  }
  throw new Error('IA: ' + ult.slice(0, 120));
}

// ---------- Desenho (SVG -> PNG) ----------
let pronto: Promise<void> | null = null; let fontes: Uint8Array[] = [];
async function prepararDesenho() {
  if (!pronto) pronto = (async () => {
    await initWasm(fetch('https://unpkg.com/@resvg/resvg-wasm@2.6.2/index_bg.wasm'));
    fontes = await Promise.all(['inter@latest/latin-400-normal.ttf', 'inter@latest/latin-700-normal.ttf', 'merriweather@latest/latin-700-normal.ttf']
      .map(async f => new Uint8Array(await (await fetch('https://cdn.jsdelivr.net/fontsource/fonts/' + f)).arrayBuffer())));
  })();
  return pronto;
}
async function png(svg: string): Promise<Uint8Array> {
  await prepararDesenho();
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: 1080 }, font: { fontBuffers: fontes, loadSystemFonts: false, defaultFontFamily: 'Inter', sansSerifFamily: 'Inter', serifFamily: 'Merriweather' } });
  return r.render().asPng();
}
const x = (s: string) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
function partir(t: string, max: number, n: number) {
  const out: string[] = []; let at = '';
  for (const w of String(t).replace(/\s+/g, ' ').trim().split(' ')) { if ((at + ' ' + w).trim().length > max && at) { out.push(at); at = w; } else at = (at + ' ' + w).trim(); }
  if (at) out.push(at); if (out.length > n) { out.length = n; out[n - 1] += '…'; } return out;
}
const TEMAS: Record<string, string[]> = { negocio: ['#0E1F3D', '#1F3F73', '#E2B04A'], dinheiro: ['#06372E', '#0F6B57', '#E8C15A'], emprego: ['#221A4D', '#3E2F8C', '#FF8A5B'], estudo: ['#073B4C', '#0F7C8C', '#FFD166'], familia: ['#5A1F16', '#A2452F', '#F7C873'], producao: ['#1E3A16', '#3F7A2C', '#F2C14E'], fe: ['#3B0D19', '#7A1E33', '#E9C46A'], geral: ['#14284B', '#1B8A83', '#F0B84D'] };
function temaDe(t: string) {
  const R: [string, RegExp][] = [['fe', /b[íi]blia|f[ée]\b|crist|deus|ora[çc]|igreja/i], ['dinheiro', /dinheiro|financ|poupan|or[çc]amento|d[íi]vida|invest|sal[áa]rio|pre[çc]o|custo/i], ['emprego', /emprego|curr[íi]culo|entrevista|carreira|concurso|psicot/i], ['estudo', /estud|exame|escola|aprend|mem[óo]ria|leitura|resumo|h[áa]bito/i], ['familia', /fam[íi]lia|filhos|crian|casal|casamento/i], ['producao', /costur|agricult|peixe|cozinh|receita|horta|galinha|constru|mec[âa]nic/i], ['negocio', /neg[óo]cio|empreend|vend|cliente|loja|lucro|marketing|gest[ãa]o|empresa/i]];
  for (const [k, re] of R) if (re.test(t)) return k; return 'geral';
}
// Cartão 1080x1350: etiqueta, título grande, frase, preço e chamada.
function cartao(o: { etiqueta: string; titulo: string; frase: string; rodape: string; tema: string; ferramenta?: boolean }) {
  const [f1, f2, ac] = TEMAS[o.tema] || TEMAS.geral;
  const L = partir(o.titulo.toUpperCase(), 17, 5); const tam = L.length > 3 ? 74 : 86;
  const tit = L.map((l, i) => `<text x="90" y="${420 + i * (tam + 16)}" font-family="serif" font-weight="700" font-size="${tam}" fill="#FFFFFF">${x(l)}</text>`).join('');
  const fim = 420 + (L.length - 1) * (tam + 16);
  const F = partir(o.frase, 34, 3).map((l, i) => `<text x="90" y="${fim + 110 + i * 50}" font-family="sans-serif" font-size="38" fill="#FFFFFF" opacity=".92">${x(l)}</text>`).join('');
  const et = x(o.etiqueta.toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs>
<rect width="1080" height="1350" fill="url(#g)"/><circle cx="960" cy="150" r="260" fill="none" stroke="${ac}" stroke-opacity=".25" stroke-width="3"/><circle cx="960" cy="150" r="180" fill="none" stroke="${ac}" stroke-opacity=".18" stroke-width="3"/>
<rect x="90" y="190" width="${et.length * 21 + 60}" height="62" rx="31" fill="${ac}"/><text x="120" y="232" font-family="sans-serif" font-weight="700" font-size="28" letter-spacing="3" fill="${f1}">${et}</text>
${tit}<rect x="90" y="${fim + 50}" width="140" height="9" rx="4" fill="${ac}"/>${F}
<rect x="0" y="1150" width="1080" height="200" fill="#000" opacity=".28"/><text x="90" y="1232" font-family="sans-serif" font-weight="700" font-size="40" fill="${ac}">${x(o.rodape)}</text>
<text x="90" y="1292" font-family="sans-serif" font-size="30" fill="#FFFFFF" opacity=".85">placurso.netlify.app</text><text x="990" y="1292" text-anchor="end" font-family="sans-serif" font-weight="700" font-size="26" letter-spacing="5" fill="#FFFFFF" opacity=".9">PLATAFORMA CURSO</text></svg>`;
}

// ---------- Conteúdo ----------
const JOGOS = [['Desafio do relógio', 'Pare o cronómetro nos 10,00 segundos. Parece fácil.'], ['Teste psicotécnico', 'Séries, lógica e cálculo, como nos concursos e entrevistas.'], ['Memória em sequência', 'Repita a sequência. Cada nível junta mais um passo.'], ['Cor ou palavra', 'Responda à cor da tinta, não à palavra. 30 segundos.'], ['Atenção ao detalhe', 'Encontre o símbolo diferente antes que o tempo acabe.']];
const TIPOS = ['produto', 'jogo', 'visa', 'dica', 'produto', 'fe', 'visa'];
const nome = (p: any) => String(p.nome || '').replace(/\s*[—–-]\s*Plataforma Curso\s*$/i, '');
const ehFerr = (p: any) => /calculadora|planeador|planilha|ferramenta|gerador|simulador|controlo|\bkit\b|modelos?\b|pack/i.test(nome(p) + ' ' + (p.ficheiro_url || ''));

const REGRAS = `Escreva em português claro (de Portugal/Angola, sem brasileirismos: use "telemóvel", "ecrã", "você"). Marca: Plataforma Curso. Proibido escrever: Dionuel, Angola, Luanda. Proibido emojis (só é permitido o sinal ✔). Sem promessas falsas nem números inventados.
Modelo obrigatório do texto, blocos curtos separados por linha em branco: 1) gancho com no máximo 12 palavras; 2) história curta (2-3 frases) com um problema real do dia a dia; 3) três linhas começadas por ✔ com razões verdadeiras; 4) "Para quem é:" numa linha; 5) uma só chamada para ação; 6) convite a seguir a página.
Use técnicas honestas de psicologia comportamental: curiosidade, ganho imediato, passo pequeno, prova concreta. Responda só com JSON.`;

async function ideia(tipo: string, usados: Set<string>) {
  if (tipo === 'produto') {
    const { data } = await db.from('produtos').select('id,nome,descricao,preco,imagem_url,ficheiro_url,tipo').eq('ativo', true).in('tipo', ['ebook', 'combo']).limit(200);
    const lista = (data || []).filter((p: any) => !usados.has('produto:' + p.id) && !PROIBIDO.test(p.nome));
    if (!lista.length) return null;
    const p = lista[Math.floor(Math.random() * lista.length)];
    return { tipo, ref: 'produto:' + p.id, titulo: nome(p), etiqueta: ehFerr(p) ? 'Ferramenta' : 'Guia prático', rodape: `${Number(p.preco).toLocaleString('pt-PT')} Kz · compra em 1 minuto`, link: `${SITE}/cursos?produto=${p.id}`, contexto: `Produto: ${nome(p)}. Tipo: ${ehFerr(p) ? 'ferramenta digital pronta a usar' : 'guia prático digital'}. Preço: ${p.preco} Kz. Descrição: ${String(p.descricao || '').slice(0, 600)}` };
  }
  if (tipo === 'jogo') {
    const [n, d] = JOGOS[Math.floor(Math.random() * JOGOS.length)];
    return { tipo, ref: 'jogo:' + n, titulo: n, etiqueta: 'Jogo grátis', rodape: 'Jogue grátis agora', link: `${SITE}/`, contexto: `Convite para jogar grátis no site o jogo "${n}": ${d} Há níveis, recordes e, a quem passar, cursos e livros. Desafie a pessoa a ver até onde consegue chegar.` };
  }
  if (tipo === 'visa') return { tipo, ref: 'visa:' + Date.now(), titulo: '', etiqueta: 'Conta internacional', rodape: 'Links na descrição', link: `${SITE}/`, contexto: 'Uma história sobre a importância de ter uma conta e um meio de pagamento internacional: alguém que não conseguiu pagar um curso online, uma assinatura ou receber de um cliente estrangeiro porque o cartão local não é aceite fora do país. Factos que pode usar (só estes): as contas na Binance e na Bybit criam-se online com verificação de identidade; na Binance P2P compra-se USDT com moeda local por transferência, com o dinheiro guardado em garantia até o vendedor confirmar; os cartões cripto da Bybit funcionam nas redes Visa ou Mastercard conforme o país e pagam em lojas online que aceitem essas redes; a disponibilidade do cartão depende do país de residência. Não prometa lucros, rendimentos nem enriquecimento. Termine convidando a criar a conta pelos links da descrição e a aprender grátis na Plataforma Curso.' };
  if (tipo === 'fe') return { tipo, ref: 'fe:' + new Date().toISOString().slice(0, 10), titulo: '', etiqueta: 'Palavra do dia', rodape: 'Estudo bíblico grátis', link: `${SITE}/cursos?aprender=1`, contexto: 'Uma reflexão cristã curta baseada numa passagem bíblica real (indique livro, capítulo e versículo; não cite à letra mais de uma frase). Respeite todas as tradições cristãs. Termine convidando ao estudo bíblico e ao quiz bíblico grátis no site.' };
  return { tipo: 'dica', ref: 'dica:' + Date.now(), titulo: '', etiqueta: 'Dica prática', rodape: 'Aulas grátis para começar', link: `${SITE}/cursos?aprender=1`, contexto: 'Uma dica prática e útil hoje sobre um destes temas (escolha um): estudar melhor, conseguir emprego, poupar dinheiro, organizar um pequeno negócio, preparar testes psicotécnicos. Termine convidando às aulas grátis no site.' };
}

async function criarPost(tipo: string, quando: Date, usados: Set<string>) {
  const i = await ideia(tipo, usados); if (!i) return null;
  const pedido = `${REGRAS}\nContexto: ${i.contexto}\nLink a usar na chamada para ação: ${i.link}\nDevolva: {"titulo_imagem": "título curto para a imagem (máx. 7 palavras)", "frase_imagem": "promessa curta para a imagem (máx. 14 palavras)", "texto": "texto completo do post (Facebook)", "hashtags": "4 hashtags em português"}`;
  const r = JSON.parse(await ia(pedido));
  let texto = String(r.texto || '').trim(); if (!texto || PROIBIDO.test(texto + r.titulo_imagem + r.frase_imagem)) throw new Error('texto recusado pela verificação');
  texto = texto.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]/gu, '');
  if (!texto.includes(i.link)) texto += `\n\n${i.link}`;
  texto += `\n\n${PARCEIROS}`;
  const tit = String(r.titulo_imagem || i.titulo || '').trim() || i.titulo;
  const svg = cartao({ etiqueta: i.etiqueta, titulo: tit, frase: String(r.frase_imagem || ''), rodape: i.rodape, tema: temaDe(tit + ' ' + i.contexto) });
  const img = await png(svg);
  const caminho = `posts/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
  const up = await db.storage.from('curso-vitrine').upload(caminho, img, { contentType: 'image/png' });
  if (up.error) throw new Error('imagem: ' + up.error.message);
  const imagem_url = `${URL_}/storage/v1/object/public/curso-vitrine/${caminho}`;
  const { data, error } = await db.from('posts_social').insert({ origem: 'divulgar', tipo: i.tipo, ref: i.ref, titulo: tit, texto, hashtags: String(r.hashtags || ''), imagem_url, link: i.link, estado: 'pronto', agendado_para: quando.toISOString() }).select('id').single();
  if (error) throw new Error(error.message);
  usados.add(i.ref); return data.id;
}

async function gerar(dia?: string, max = 1) {
  const { data: cfg } = await db.from('divulgacao_config').select('*').eq('id', 1).single();
  const base = dia ? new Date(dia + 'T00:00:00Z') : new Date(); base.setUTCHours(0, 0, 0, 0);
  const horas: number[] = (cfg?.horas_utc || [11, 17, 20]).slice(0, cfg?.posts_dia || 3);
  const { data: ja } = await db.from('posts_social').select('agendado_para,ref').eq('origem', 'divulgar').gte('agendado_para', base.toISOString()).lt('agendado_para', new Date(base.getTime() + 864e5).toISOString());
  const { data: rec } = await db.from('posts_social').select('ref').eq('origem', 'divulgar').gte('criado_em', new Date(Date.now() - 20 * 864e5).toISOString());
  const usados = new Set<string>((rec || []).map((r: any) => r.ref).filter(Boolean));
  const ocup = new Set((ja || []).map((p: any) => new Date(p.agendado_para).getUTCHours()));
  const criados: string[] = [], erros: string[] = [];
  const k = Math.floor(base.getTime() / 864e5);
  for (const h of horas) {
    if (ocup.has(h)) continue;
    const quando = new Date(base); quando.setUTCHours(h, 0, 0, 0);
    if (quando.getTime() < Date.now() - 30 * 60 * 1000) continue;
    if (criados.length + erros.length >= max) break;
    try { const id = await criarPost(TIPOS[(k * horas.length + horas.indexOf(h)) % TIPOS.length], quando, usados); if (id) criados.push(id); } catch (e) { erros.push(String((e as Error).message)); }
  }
  const restam = horas.filter(h => !ocup.has(h) && new Date(base.getTime() + h * 3600e3).getTime() >= Date.now() - 30 * 60 * 1000).length - criados.length;
  return { criados: criados.length, erros, restam: Math.max(0, restam) };
}

async function publicarUm(p: any) {
  const pid = await get('META_PAGE_ID'), ptk = await get('META_PAGE_TOKEN'), ig = await get('META_IG_ID');
  const ext: any = { ...(p.externo || {}) }; const res: string[] = [];
  const cap = `${p.texto}\n\n${p.hashtags || ''}`.trim();
  if (pid && ptk && !ext.facebook_id) {
    const r = await fj(`${G}/${pid}/photos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: p.imagem_url, caption: cap, access_token: ptk }) });
    if (r.j.post_id || r.j.id) ext.facebook_id = r.j.post_id || r.j.id; else res.push('Facebook: ' + (r.j.error?.message || 'falhou'));
  }
  if (ext.facebook_id && !ext.fb_comentario) {
    const c = await fj(`${G}/${ext.facebook_id}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: comentario(p.link), access_token: ptk }) });
    if (c.j.id) ext.fb_comentario = c.j.id; else ext.fb_comentario_erro = c.j.error?.message || 'falhou';
  }
  if (ig && ptk && !ext.instagram_id) {
    const capIg = cap.split(p.link).join('link no perfil');
    const c = await fj(`${G}/${ig}/media`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image_url: p.imagem_url, caption: capIg.slice(0, 2150), access_token: ptk }) });
    if (c.j.id) {
      await new Promise(f => setTimeout(f, 4000));
      const pub = await fj(`${G}/${ig}/media_publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ creation_id: c.j.id, access_token: ptk }) });
      if (pub.j.id) ext.instagram_id = pub.j.id; else res.push('Instagram: ' + (pub.j.error?.message || 'falhou'));
      if (pub.j.id) { const cm = await fj(`${G}/${pub.j.id}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: comentario(p.link), access_token: ptk }) }); if (cm.j.id) ext.ig_comentario = cm.j.id; else ext.ig_comentario_erro = cm.j.error?.message || 'falhou'; }
    } else res.push('Instagram: ' + (c.j.error?.message || 'falhou'));
  }
  const algum = ext.facebook_id || ext.instagram_id;
  await db.from('posts_social').update({ externo: ext, estado: algum ? 'publicado' : 'erro', publicado_em: algum ? new Date().toISOString() : null, erro: res.join(' | ') || null }).eq('id', p.id);
  return { id: p.id, ok: !!algum, erros: res };
}

const comentario = (link: string) => `Comece aqui:\n${link}\n\n${PARCEIROS}`;

async function publicarPendentes() {
  const { data: cfg } = await db.from('divulgacao_config').select('ativo').eq('id', 1).single();
  if (!cfg?.ativo) return { pausado: true };
  const { data } = await db.from('posts_social').select('*').eq('origem', 'divulgar').eq('estado', 'pronto').lte('agendado_para', new Date().toISOString()).order('agendado_para').limit(2);
  const out = []; for (const p of data || []) out.push(await publicarUm(p)); return { publicados: out };
}

async function metricas() {
  const ptk = await get('META_PAGE_TOKEN'); if (!ptk) return { erro: 'Meta não ligado' };
  const { data } = await db.from('posts_social').select('id,externo').eq('estado', 'publicado').gte('publicado_em', new Date(Date.now() - 14 * 864e5).toISOString());
  let n = 0;
  for (const p of data || []) {
    const m: any = {}; const e = p.externo || {};
    if (e.facebook_id) { const r = await fj(`${G}/${e.facebook_id}?fields=likes.summary(true),comments.summary(true),shares&access_token=${ptk}`); m.fb_gostos = r.j.likes?.summary?.total_count ?? null; m.fb_comentarios = r.j.comments?.summary?.total_count ?? null; m.fb_partilhas = r.j.shares?.count ?? 0; }
    if (e.instagram_id) { const r = await fj(`${G}/${e.instagram_id}?fields=like_count,comments_count&access_token=${ptk}`); m.ig_gostos = r.j.like_count ?? null; m.ig_comentarios = r.j.comments_count ?? null; }
    m.medido_em = new Date().toISOString(); await db.from('posts_social').update({ metricas: m }).eq('id', p.id); n++;
  }
  return { medidos: n };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (!(await autorizado(req))) return J({ erro: 'Sem permissão.' }, 403);
  let b: any = {}; try { b = await req.json(); } catch (_e) { /* */ }
  try {
    switch (b.acao) {
      case 'gerar': return J(await gerar(b.dia, 1));
      case 'garantir': { const hoje = await gerar(undefined, 1); if (hoje.criados || hoje.erros.length) return J(hoje); const am = new Date(Date.now() + 864e5).toISOString().slice(0, 10); return J(await gerar(am, 1)); }
      case 'publicar_pendentes': return J(await publicarPendentes());
      case 'publicar_agora': { const { data: p } = await db.from('posts_social').select('*').eq('id', b.id).single(); return J(p ? await publicarUm(p) : { erro: 'não existe' }); }
      case 'cancelar': await db.from('posts_social').update({ estado: 'ignorado' }).eq('id', b.id).eq('estado', 'pronto'); return J({ ok: true });
      case 'editar': await db.from('posts_social').update({ texto: String(b.texto || '') }).eq('id', b.id).eq('estado', 'pronto'); return J({ ok: true });
      case 'metricas': return J(await metricas());
      case 'config': { const u: any = { atualizado_em: new Date().toISOString() }; if (typeof b.ativo === 'boolean') u.ativo = b.ativo; if (b.posts_dia) u.posts_dia = Math.max(1, Math.min(5, Number(b.posts_dia))); await db.from('divulgacao_config').update(u).eq('id', 1); return J({ ok: true }); }
      case 'estado': {
        const { data: cfg } = await db.from('divulgacao_config').select('*').eq('id', 1).single();
        const { data: posts } = await db.from('posts_social').select('id,tipo,titulo,texto,imagem_url,link,estado,agendado_para,publicado_em,externo,erro,metricas').eq('origem', 'divulgar').order('agendado_para', { ascending: false }).limit(40);
        return J({ config: cfg, posts, meta: { facebook: !!(await get('META_PAGE_TOKEN')), instagram: !!(await get('META_IG_ID')), pagina: await get('META_PAGE_NOME'), ig: await get('META_IG_NOME') } });
      }
    }
  } catch (e) { return J({ erro: String((e as Error).message || e) }, 500); }
  return J({ erro: 'ação desconhecida' }, 400);
});
