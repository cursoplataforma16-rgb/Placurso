// Motor de vídeos da Plataforma Curso.
// O ANNAN escreve o roteiro (gancho, história, copy, chamada para a ação) e a voz (Gemini TTS, grátis).
// O vídeo é desenhado no painel do CEO (navegador), sem custos de servidor.
// Ações: criar {n?, objetivo?} · voz {id} · listar · guardar_video {id, caminho} · estado {id, estado} · ciclo (agendador)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = createClient(URL_, SRK, { auth: { persistSession: false } });
const CEOS = ['johnjunior.tchek@gmail.com', 'belcianycosmedionisio@gmail.com'];
const SITE = 'https://placurso.netlify.app';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-cron', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
// deno-lint-ignore no-explicit-any
type A = any;

async function get(nome: string) { const { data } = await db.from('segredos').select('valor').eq('nome', nome).maybeSingle(); return String(data?.valor || '').trim(); }
// Máquina do GitHub (gravação automática): prova a identidade com o token OIDC, sem segredos guardados no repositório.
const JWKS = createRemoteJWKSet(new URL('https://token.actions.githubusercontent.com/.well-known/jwks'));
async function doGithub(req: Request) {
  const t = req.headers.get('x-github-oidc'); if (!t) return false;
  try {
    const { payload } = await jwtVerify(t, JWKS, { issuer: 'https://token.actions.githubusercontent.com', audience: 'placurso-video' });
    return payload.repository === 'cursoplataforma16-rgb/Placurso' && payload.ref === 'refs/heads/main' && String(payload.workflow_ref || '').includes('.github/workflows/videos.yml');
  } catch (_e) { return false; }
}
async function autorizado(req: Request) {
  const c = req.headers.get('x-cron'); if (c && c === await get('CRON_SEGREDO')) return true;
  const tk = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); if (!tk) return false;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${tk}` } });
  if (!r.ok) return false; const u = await r.json(); return CEOS.includes(String(u.email || '').toLowerCase());
}

const MODELOS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'];
async function ia(sistema: string, pedido: string, temp = 0.9, json = true): Promise<string> {
  const k = await get('GEMINI_KEY'); if (!k) throw new Error('sem_chave_gemini');
  let ult = '';
  for (const m of MODELOS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': k, 'Content-Type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sistema }] }, contents: [{ role: 'user', parts: [{ text: pedido }] }], generationConfig: { temperature: temp, maxOutputTokens: 4000, ...(json ? { responseMimeType: 'application/json' } : {}) } }), signal: AbortSignal.timeout(45000) });
      const j = await r.json().catch(() => ({})); if (!r.ok) { ult = j?.error?.message || String(r.status); continue; }
      const t = ((j.candidates?.[0]?.content?.parts || []) as A[]).filter(p => typeof p.text === 'string' && !p.thought).map(p => p.text).join('').trim();
      if (t) return t;
    } catch (e) { ult = String(e); }
  }
  throw new Error('ia_indisponivel: ' + ult.slice(0, 200));
}

// Regras de escrita (ensinadas também ao ANNAN, procedimento "Motor de vídeos da Plataforma Curso").
const SIS = `És o ANNAN, roteirista de vídeos curtos verticais (Reels, TikTok, Shorts) da Plataforma Curso, uma plataforma de aprendizagem com livros, resumos e ferramentas práticas.
OBJETIVO DE CADA VÍDEO: prender nos 2 primeiros segundos, ser visto até ao fim, ser guardado ou enviado a alguém, e levar a pessoa a UM passo fácil (abrir o link).
REGRAS DE ESCRITA:
- Português europeu simples, trata por "você", SEMPRE com todos os acentos e cedilhas corretos (é, ã, ç, ó...): texto sem acentos é recusado. Nada de brasileirismos (nada de "tela", "celular", "a gente", "legal", "né", gerúndio brasileiro).
- Sem emojis. Nunca escrevas "Dionuel", "Angola", "Luanda", "angolano".
- Nunca prometas lucro, rendimento, enriquecimento ou ganhos garantidos. Sem falsa urgência, sem números inventados, sem testemunhos inventados.
- 6 cenas. Cada "fala" tem 5 a 12 palavras e é dita em voz alta. Total do vídeo: 20 a 30 segundos.
- Cena 1 = GANCHO: até 8 palavras, pergunta ou afirmação que contradiz o que a pessoa pensa, ou uma dor concreta.
- Usa UMA destas estruturas de retenção e diz qual: "acreditam-contradição" (todos acreditam → contradição → porquê → o que fazer), "problema-solução" (problema → consequência → solução → como), "duas-opções" (duas opções → escolhe → explica → confirma), "passo-a-passo" (primeiro passo → evolução → resultado → depois), "objetivo-obstáculo" (objetivo → obstáculo → superação → desfecho).
- STORYTELLING OBRIGATÓRIO: as cenas 2 a 4 contam a história de UMA pessoa com nome próprio comum (ex.: Marta, Paulo, Neusa, Edson), numa situação concreta do dia a dia (hora, sítio, objeto), com um problema que dói e uma viragem. Nada de frases genéricas como "o resultado é mais foco": mostra o que mudou na vida dela.
- COPYWRITING: benefício concreto e visual, verbos de ação, frases curtas, uma ideia por cena. A cena 5 diz o que a pessoa que vê ganha se fizer o mesmo.
- Imperativos de Portugal: "aceda", "veja", "experimente", "toque" (nunca "acesse", "clique aqui", "baixe").
- Cena 6 = CHAMADA PARA A AÇÃO: uma só ação, dita de forma clara, com o endereço curto que te dou (dito como "placurso ponto netlify ponto app barra ...").
- "ecra" = texto grande no ecrã, até 6 palavras, que se percebe sem som (não repete a fala palavra a palavra).
- "destaque" = 1 palavra da fala que deve aparecer a cor.
- "visual" = um de: "pessoa" (situação do dia a dia), "capa" (mostrar o produto), "telemovel" (passos num telemóvel), "lista" (2 a 3 itens curtos em "itens"), "numero" (um número verdadeiro e simples em "itens"[0]), "jogo_memoria" (demonstração do jogo de memória em que o jogador erra no 4.º passo), "jogo_cor" (demonstração do Cor ou palavra em que o jogador toca na palavra em vez da cor e erra), "jogo_relogio" (demonstração do Desafio do relógio em que o jogador passa 0,37 s), "jogo_niveis" (os 5 níveis e o prémio), "instalar" (instalar a app grátis no telemóvel), "link" (só na cena 6).
- Ritmo: nada de apresentação, logótipo ou "olá" no início; a primeira palavra já é o gancho. Sem pausas mortas.
- Ciclo: a última frase deve ligar-se à primeira (quem vê até ao fim quer rever), sem deixar de dizer o link.
- "titulo_yt": título para o YouTube Shorts, até 55 caracteres, começa pela palavra que as pessoas procuram (ex.: "Concentração:", "Binance:", "Entrevista de emprego:"), promete um benefício concreto ou abre uma curiosidade; nunca o nome do produto sozinho; sem emojis.
- "legenda": 3 a 5 linhas curtas; 1.ª linha = gancho; inclui o endereço completo https; termina com uma pergunta que convida a comentar (sem pedir gostos nem partilhas).
- "comentario": o primeiro comentário da página, com o endereço completo e 1 frase de ajuda.
- "hashtags": 3 a 5 palavras reais e procuradas, em português, ligadas ao tema (ex.: #aprender #produtividade #estudar), nunca inventadas.
Respondes SÓ com JSON: {"titulo":"","titulo_yt":"","estrutura":"","gancho":"","cenas":[{"fala":"","ecra":"","destaque":"","visual":"","itens":[]}],"legenda":"","comentario":"","hashtags":""}`;

const ALVOS: Record<string, { link: string; dito: string; tema: string }> = {
  site: { link: SITE + '/links', dito: 'placurso ponto netlify ponto app barra links', tema: 'convidar a experimentar grátis os desafios de 60 segundos e as aulas da Plataforma Curso (treinar o raciocínio, aprender um passo por dia)' },
  loja: { link: SITE + '/cursos', dito: 'placurso ponto netlify ponto app barra cursos', tema: 'mostrar que a loja tem guias práticos e ferramentas prontas a usar hoje, com preço acessível' },
  produto: { link: SITE + '/cursos', dito: 'placurso ponto netlify ponto app barra cursos', tema: 'vender UM produto concreto pela dor que resolve' },
  binance: { link: SITE + '/binance', dito: 'placurso ponto netlify ponto app barra binance', tema: 'educar: o que é a Binance, para que serve uma conta (guardar e enviar dólares digitais, pagar e receber de outros países), como abrir conta grátis em poucos minutos e proteger com verificação em dois passos. Diz que tem risco e que não é promessa de ganhos' },
  jogos: { link: SITE + '/jogar', dito: 'placurso ponto netlify ponto app barra jogar', tema: 'fazer a pessoa QUERER JOGAR os jogos grátis da Plataforma Curso. Factos verdadeiros: 5 jogos curtos (Memória em sequência: repetir a sequência que acende, cada ronda tem mais um passo; Cor ou palavra: responder à cor da tinta e não à palavra, 30 segundos; Desafio do relógio: parar o tempo nos 10,00 s e os números somem aos 3 s; Atenção ao detalhe: encontrar o símbolo diferente em 40 s; Teste psicotécnico: 10 perguntas de séries, lógica e cálculo). 5 níveis: nível 2 dá +2 tentativas, nível 4 dá +3 tentativas, nível 5 dá um livro ou ferramenta grátis. Jogar é grátis e há tentativas por dia; a app instala-se grátis. Utilidade e vantagens: treinar memória, atenção, rapidez e raciocínio, preparar testes psicotécnicos de concursos e entrevistas de emprego, 1 minuto por dia. Mostra a pessoa a ERRAR com facilidade (parece fácil e não é) para criar o desafio "aposto que você consegue melhor". Usa nas cenas 2 a 5 os visuais jogo_memoria, jogo_cor, jogo_relogio e jogo_niveis ou instalar. Em CADA cena de jogo a fala diz o que acontece e PARA QUE SERVE na vida real (ex.: memória = decorar matéria e números; cor ou palavra = concentração e controlo dos impulsos; relógio = noção do tempo e calma; níveis = prémios). O que se vê: na memória o jogador erra no 4.º passo de 5; no cor ou palavra toca na palavra em vez da cor; no relógio passa 0,37 segundos. A cena 5 diz as vantagens: grátis, 1 minuto por dia, treina para testes psicotécnicos, concursos e entrevistas, e a app instala-se grátis' },
  bybit: { link: SITE + '/bybit', dito: 'placurso ponto netlify ponto app barra bybit', tema: 'educar: o que é a Bybit e o cartão Bybit (pagar compras online e assinaturas internacionais), como abrir conta grátis e proteger a conta. Diz que tem risco e que não é promessa de ganhos' },
};
const linkProduto = (id: string) => SITE + '/cursos?produto=' + id;
const ROTACAO = ['jogos', 'produto', 'binance', 'jogos', 'loja', 'bybit', 'produto', 'site'];
const PROIBIDO = /dionuel|alfaiat|luanda|angol/i;
const SENSIVEL = /vagin|p[eé]nis|sex|[ií]ntim|orgasm|ejacul|er[eé]ç|prazer|camisinha|preservativ|menstrua/i;
const limpa = (v: unknown) => String(v || '').replace(/\b(dionuel\w*|angol\w*|luand\w*)\b/gi, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
const BR: [RegExp, string][] = [[/\btela\b/gi, 'ecrã'], [/\bcelular\b/gi, 'telemóvel'], [/\ba gente\b/gi, 'nós'], [/\barquivo\b/gi, 'ficheiro'], [/\bacesse\b/gi, 'aceda'], [/\bAcesse\b/g, 'Aceda'], [/\bacessar\b/gi, 'aceder'], [/\bbaixe\b/gi, 'descarregue'], [/\bbaixar\b/gi, 'descarregar'], [/\bvocê está (\w+)ndo\b/gi, 'você está a $1r']];
const pt = (s: string) => BR.reduce((t, [a, b]) => t.replace(a, b), s);

async function produtoDaVez(): Promise<A | null> {
  const { data: ps } = await db.from('produtos').select('id,nome,descricao,tipo,preco,preco_promocional,utilidade,imagem_social,imagem_url,genero').eq('ativo', true).in('tipo', ['ebook', 'combo']).limit(200);
  const lista = (ps || []).filter((p: A) => !['plano_annan', 'mentoria', 'trabalho_pago'].includes(String(p.genero || '')) && !PROIBIDO.test(String(p.nome || '')) && (p.imagem_social || p.imagem_url));
  if (!lista.length) return null;
  const { data: us } = await db.from('video_roteiros').select('produto_id,criado_em').not('produto_id', 'is', null).order('criado_em', { ascending: false }).limit(60);
  const usados = new Map<string, number>(); (us || []).forEach((u: A, i: number) => { if (!usados.has(u.produto_id)) usados.set(u.produto_id, i); });
  lista.sort((a: A, b: A) => (usados.has(a.id) ? 1000 - usados.get(a.id)! : -1) - (usados.has(b.id) ? 1000 - usados.get(b.id)! : -1) || Math.random() - 0.5);
  return lista[0];
}

async function criarUm(objetivo?: string) {
  if (!objetivo || !ALVOS[objetivo]) {
    const { count } = await db.from('video_roteiros').select('id', { count: 'exact', head: true });
    objetivo = ROTACAO[(count || 0) % ROTACAO.length];
  }
  let alvo = ALVOS[objetivo];
  const p = objetivo === 'produto' ? await produtoDaVez() : null;
  if (objetivo === 'produto' && !p) { objetivo = 'loja'; alvo = ALVOS.loja; }
  // Vídeo de um produto leva direto à página desse produto (antes ia para a loja inteira e quem vinha das redes saía logo).
  if (p) alvo = { ...alvo, link: linkProduto(p.id) };
  const { data: rec } = await db.from('video_roteiros').select('gancho,estrutura').order('criado_em', { ascending: false }).limit(8);
  const pedido = `TEMA: ${alvo.tema}.
${p ? `PRODUTO: ${p.nome} (${p.tipo}). ${String(p.descricao || '').replace(/\s+/g, ' ').slice(0, 400)} Para que serve: ${String(p.utilidade || '').slice(0, 200)}. Usa "capa" em 1 ou 2 cenas. Não digas o preço.` : ''}
ENDEREÇO COMPLETO: ${alvo.link}
ENDEREÇO DITO EM VOZ: ${alvo.dito}
NÃO REPITAS estes ganchos nem esta estrutura seguida: ${(rec || []).map((r: A) => `"${r.gancho}" (${r.estrutura})`).join('; ') || '(nenhum)'}`;
  const t = await ia(SIS, pedido);
  const i = t.indexOf('{'), f = t.lastIndexOf('}');
  const r = JSON.parse(t.slice(i, f + 1));
  const VIS = ['pessoa', 'capa', 'telemovel', 'lista', 'numero', 'link', 'jogo_memoria', 'jogo_cor', 'jogo_relogio', 'jogo_niveis', 'instalar'];
  const cenas = (Array.isArray(r.cenas) ? r.cenas : []).slice(0, 7).map((c: A, k: number, arr: A[]) => ({
    fala: pt(limpa(c.fala)).slice(0, 160),
    ecra: pt(limpa(c.ecra)).slice(0, 60),
    destaque: limpa(c.destaque).slice(0, 30),
    visual: k === arr.length - 1 ? 'link' : (VIS.includes(c.visual) ? (c.visual === 'capa' && !p ? 'pessoa' : c.visual) : 'pessoa'),
    itens: (Array.isArray(c.itens) ? c.itens : []).slice(0, 3).map((x: A) => pt(limpa(x)).slice(0, 40)),
  })).filter((c: A) => c.fala);
  if (cenas.length < 4) throw new Error('roteiro_curto');
  // O endereço já aparece no cartão do fim: o texto grande da última cena é uma chamada curta.
  const ult = cenas[cenas.length - 1]; if (/netlify|\.app|https?:|\//i.test(ult.ecra || '')) ult.ecra = ({ jogos: 'Jogue grátis agora', binance: 'Abra a sua conta', bybit: 'Peça o seu cartão', produto: 'Veja o guia', loja: 'Veja a loja' } as Record<string, string>)[objetivo] || 'Experimente grátis';
  // Vídeo dos jogos: as cenas do meio mostram sempre o jogo a acontecer (a memória com o erro fácil é obrigatória).
  if (objetivo === 'jogos') {
    if (!cenas.some((c: A) => c.visual === 'jogo_memoria')) cenas[1].visual = 'jogo_memoria';
    const usar = ['jogo_cor', 'jogo_relogio', 'jogo_niveis'].filter(v => !cenas.some((c: A) => c.visual === v));
    for (let k = 2; k < cenas.length - 1 && usar.length; k++) if (!/^jogo_|^instalar$/.test(cenas[k].visual)) cenas[k].visual = usar.shift() as string;
  }
  const todo = cenas.map((c: A) => c.fala + ' ' + c.ecra).join(' ');
  if (todo.length > 120 && !/[áàâãéêíóôõúç]/i.test(todo)) throw new Error('roteiro_sem_acentos');
  let legenda = pt(limpa(r.legenda)); if (!legenda.includes(alvo.link)) legenda += '\n' + alvo.link;
  let comentario = pt(limpa(r.comentario)); if (!comentario.includes(alvo.link)) comentario = (comentario + ' ' + alvo.link).trim();
  const cripto = objetivo === 'binance' || objetivo === 'bybit';
  if (cripto) { legenda += '\nLink de parceria. Criptomoedas têm risco; não é promessa de ganhos.'; }
  const row = {
    objetivo, produto_id: p?.id || null,
    titulo: limpa(r.titulo).slice(0, 120), gancho: cenas[0].fala, estrutura: limpa(r.estrutura).slice(0, 40),
    cenas, legenda: legenda.slice(0, 2000), comentario: comentario.slice(0, 600),
    externo: { titulo_yt: pt(limpa(r.titulo_yt || r.titulo)).slice(0, 60) },
    hashtags: limpa(r.hashtags).split(/[\s,]+/).filter(Boolean).map(h => '#' + h.replace(/^#+/, '')).slice(0, 5).join(' '),
    // TikTok proíbe conteúdo de marca de cripto: estes vídeos ficam para Facebook, Instagram e YouTube.
    // Temas íntimos ou sexuais também ficam fora do TikTok (regras de conteúdo sexual e de menores).
    redes: (cripto || SENSIVEL.test(`${p?.nome || ''} ${p?.descricao || ''}`)) ? ['facebook', 'instagram', 'youtube'] : ['facebook', 'instagram', 'youtube', 'tiktok'],
  };
  const { data, error } = await db.from('video_roteiros').insert(row).select('id').single();
  if (error) throw new Error(error.message);
  return data.id as number;
}

// Voz grátis (Gemini TTS). Uma chamada por vídeo; a duração de cada cena é proporcional às palavras.
const MODELOS_VOZ = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-flash-tts', 'gemini-3.1-flash-tts', 'gemini-2.5-pro-preview-tts'];
function wav(pcm: Uint8Array, rate = 24000) {
  const h = new ArrayBuffer(44), v = new DataView(h);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(new Uint8Array(h), 0); o.set(pcm, 44); return o;
}
async function voz(id: number) {
  const { data: r } = await db.from('video_roteiros').select('id,cenas,audio_url').eq('id', id).single();
  if (!r) return { erro: 'nao_existe' };
  if (r.audio_url) return { ok: true, audio_url: r.audio_url, ja: true };
  const k = await get('GEMINI_KEY');
  const falas = (r.cenas as A[]).map(c => c.fala);
  const texto = falas.join(' ... ');
  let ult = '';
  for (const m of MODELOS_VOZ) {
    try {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': k, 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Leia em português europeu, com voz calma, confiante e próxima, ritmo de vídeo curto: ' + texto }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } } } }), signal: AbortSignal.timeout(90000) });
      const j = await resp.json().catch(() => ({}));
      if (!resp.ok) { ult = j?.error?.message || String(resp.status); continue; }
      const part = (j.candidates?.[0]?.content?.parts || []).find((p: A) => p.inlineData?.data);
      if (!part) { ult = 'sem_audio'; continue; }
      const pcm = Uint8Array.from(atob(part.inlineData.data), c => c.charCodeAt(0));
      const rate = Number(String(part.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1] || 24000);
      const dur = pcm.length / 2 / rate;
      const pal = falas.map(f => f.split(/\s+/).length + 1.2);
      const soma = pal.reduce((a, b) => a + b, 0);
      const durs = pal.map(p => Math.round(dur * p / soma * 100) / 100);
      const caminho = `videos/voz-${id}-${Date.now()}.wav`;
      const up = await db.storage.from('curso-vitrine').upload(caminho, wav(pcm, rate), { contentType: 'audio/wav', upsert: true });
      if (up.error) return { erro: up.error.message };
      const url = `${URL_}/storage/v1/object/public/curso-vitrine/${caminho}`;
      await db.from('video_roteiros').update({ audio_url: url, audio_durs: durs, estado: 'pronto' }).eq('id', id);
      return { ok: true, audio_url: url, durs, modelo: m };
    } catch (e) { ult = String(e); }
  }
  // Sem voz: o vídeo sai só com legendas (muitas pessoas veem sem som).
  await db.from('video_roteiros').update({ estado: 'pronto', erro: 'voz: ' + ult.slice(0, 200) }).eq('id', id);
  return { ok: false, erro: 'voz_indisponivel', detalhe: ult.slice(0, 200) };
}


// ---------------- Horários de pico e publicação ----------------
// Estudos 2026 (Buffer 52 M publicações, Metricool, Sprout Social; fontes em fontes_investigacao, tema "horarios redes 2026"):
// Facebook 8-12 h em dias úteis e tarde/noite; Instagram 9 h e 18-20 h; TikTok 18-23 h (domingo à noite forte);
// YouTube Shorts 16-19 h (sexta e sábado). Hora local do público (Luanda, UTC+1). Mínimo 4 h entre vídeos na mesma rede.
const PICOS: Record<string, number[]> = { facebook: [9, 13, 19], instagram: [12, 18, 20], tiktok: [19, 21], youtube: [17] };
// Facebook: os Reels são o que mais espalha, por isso recebe todos os vídeos do dia (até 3).
const MAX_DIA: Record<string, number> = { facebook: 3, instagram: 2, tiktok: 1, youtube: 1 };
const FUSO = 1; // Luanda
const ESPACO_MS = 4 * 3600e3;
async function agendar(redes: string[], proprio = 0) {
  const { data: ocup } = await db.from('video_roteiros').select('externo').neq('id', proprio).in('estado', ['gravado', 'publicado']).gte('criado_em', new Date(Date.now() - 10 * 864e5).toISOString());
  const usados: Record<string, number[]> = {};
  for (const r of ocup || []) for (const [rede, iso] of Object.entries((r.externo?.agenda || {}) as Record<string, string>)) (usados[rede] ||= []).push(new Date(iso).getTime());
  const agenda: Record<string, string> = {};
  for (const rede of redes) {
    const lista = usados[rede] || [];
    const agora = Date.now() + 10 * 60e3;
    procura: for (let d = 0; d < 14; d++) {
      for (const h of PICOS[rede] || [12]) {
        const dia = new Date(Date.now() + d * 864e5);
        const t = Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate(), h - FUSO, 0, 0);
        if (t < agora) continue;
        const mesmoDia = lista.filter(x => Math.abs(x - t) < 12 * 3600e3 && new Date(x + FUSO * 3600e3).getUTCDate() === new Date(t + FUSO * 3600e3).getUTCDate()).length;
        if (mesmoDia >= (MAX_DIA[rede] || 1)) continue;
        if (lista.some(x => Math.abs(x - t) < ESPACO_MS)) continue;
        agenda[rede] = new Date(t).toISOString(); lista.push(t); usados[rede] = lista; break procura;
      }
    }
  }
  return agenda;
}
async function fj(url: string, init?: RequestInit) { const r = await fetch(url, init); let j: A = {}; try { j = await r.json(); } catch (_e) { /* */ } return { ok: r.ok, status: r.status, j }; }
const espera = (ms: number) => new Promise(r => setTimeout(r, ms));
function textoPost(r: A) { return `${r.legenda || ''}\n\n${r.hashtags || ''}`.trim(); }
async function publicarFacebook(r: A) {
  const pid = await get('META_PAGE_ID'), tk = await get('META_PAGE_TOKEN'); if (!pid || !tk) return { erro: 'facebook não ligado' };
  const ini = await fj(`https://graph.facebook.com/v21.0/${pid}/video_reels`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ upload_phase: 'start', access_token: tk }) });
  const vid = ini.j.video_id, up = ini.j.upload_url; if (!vid || !up) return { erro: 'fb start: ' + (ini.j.error?.message || ini.status) };
  const u = await fj(up, { method: 'POST', headers: { Authorization: 'OAuth ' + tk, file_url: r.video_url } });
  if (!u.ok) return { erro: 'fb upload: ' + (u.j.error?.message || u.status) };
  const fim = await fj(`https://graph.facebook.com/v21.0/${pid}/video_reels`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ upload_phase: 'finish', video_id: vid, video_state: 'PUBLISHED', description: textoPost(r), access_token: tk }) });
  if (!fim.ok) return { erro: 'fb finish: ' + (fim.j.error?.message || fim.status) };
  if (r.comentario) await fj(`https://graph.facebook.com/v21.0/${vid}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: r.comentario, access_token: tk }) });
  return { ok: true, id: vid };
}
async function publicarInstagram(r: A) {
  const ig = await get('META_IG_ID'), tk = await get('META_PAGE_TOKEN'); if (!ig || !tk) return { erro: 'instagram não ligado' };
  // No Instagram os links da legenda não são clicáveis: o texto manda para o link da bio.
  const leg = textoPost(r).replace(/https?:\/\/\S+/g, '').replace(/\n{3,}/g, '\n\n') + '\nLink na bio: placurso.netlify.app/links';
  const c = await fj(`https://graph.facebook.com/v21.0/${ig}/media`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ media_type: 'REELS', video_url: r.video_url, caption: leg.slice(0, 2200), share_to_feed: true, access_token: tk }) });
  const cid = c.j.id; if (!cid) return { erro: 'ig: ' + (c.j.error?.message || c.status) };
  for (let i = 0; i < 18; i++) { await espera(5000); const st = await fj(`https://graph.facebook.com/v21.0/${cid}?fields=status_code&access_token=${tk}`); if (st.j.status_code === 'FINISHED') break; if (st.j.status_code === 'ERROR') return { erro: 'ig processamento' }; }
  const p = await fj(`https://graph.facebook.com/v21.0/${ig}/media_publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ creation_id: cid, access_token: tk }) });
  if (!p.j.id) return { erro: 'ig publish: ' + (p.j.error?.message || 'ainda a processar') };
  if (r.comentario) await fj(`https://graph.facebook.com/v21.0/${p.j.id}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: r.comentario.replace(/https?:\/\/\S+/g, '').trim() + ' Link na bio: placurso.netlify.app/links', access_token: tk }) });
  return { ok: true, id: p.j.id };
}
async function publicarYoutube(r: A) {
  const rt = await get('YT_REFRESH'); if (!rt) return { erro: 'youtube não ligado' };
  const t = await fj('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: await get('YOUTUBE_CLIENT_ID'), client_secret: await get('YOUTUBE_CLIENT_SECRET'), refresh_token: rt, grant_type: 'refresh_token' }) });
  const tk = t.j.access_token; if (!tk) return { erro: 'youtube token' };
  const v = await fetch(r.video_url); if (!v.ok) return { erro: 'video ' + v.status };
  const bytes = new Uint8Array(await v.arrayBuffer());
  const meta = { snippet: { title: (String(r.externo?.titulo_yt || r.titulo || r.gancho || 'Plataforma Curso').slice(0, 85) + ' #shorts'), tags: String(r.hashtags || '').replace(/#/g, '').split(/\s+/).filter(Boolean).slice(0, 8), defaultLanguage: 'pt', defaultAudioLanguage: 'pt', description: textoPost(r).slice(0, 4900), categoryId: '27' }, status: { privacyStatus: 'public', selfDeclaredMadeForKids: false } };
  const ini = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/*', 'X-Upload-Content-Length': String(bytes.length) }, body: JSON.stringify(meta) });
  const loc = ini.headers.get('location'); if (!loc) return { erro: 'youtube recusou ' + ini.status };
  const up = await fj(loc, { method: 'PUT', headers: { 'Content-Type': 'video/*', 'Content-Length': String(bytes.length) }, body: bytes });
  if (!up.j.id) return { erro: 'youtube envio ' + up.status };
  return { ok: true, id: up.j.id };
}
// TikTok: as regras pedem que o dono confirme cada publicação. O vídeo vai sozinho para a caixa de entrada
// da app TikTok (rascunho); o CEO só toca em Publicar na app.
async function tiktokToken(): Promise<string> {
  const { data: c } = await db.from('tiktok_conta').select('*').eq('id', 1).maybeSingle();
  if (!c?.access_token) return '';
  if (c.expira_em && new Date(c.expira_em).getTime() - Date.now() > 5 * 60 * 1000) return c.access_token;
  const t = await fj('https://open.tiktokapis.com/v2/oauth/token/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_key: await get('TIKTOK_CLIENT_KEY'), client_secret: await get('TIKTOK_CLIENT_SECRET'), grant_type: 'refresh_token', refresh_token: c.refresh_token || '' }) });
  if (!t.j.access_token) return '';
  await db.from('tiktok_conta').update({ access_token: t.j.access_token, refresh_token: t.j.refresh_token || c.refresh_token, expira_em: new Date(Date.now() + (t.j.expires_in || 86400) * 1000).toISOString(), atualizado_em: new Date().toISOString() }).eq('id', 1);
  return t.j.access_token;
}
async function publicarTiktok(r: A) {
  const tk = await tiktokToken(); if (!tk) return { erro: 'tiktok não ligado' };
  const v = await fetch(r.video_url); if (!v.ok) return { erro: 'video ' + v.status };
  const bytes = new Uint8Array(await v.arrayBuffer());
  const ini = await fj('https://open.tiktokapis.com/v2/post/publish/inbox/video/init/', { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ source_info: { source: 'FILE_UPLOAD', video_size: bytes.length, chunk_size: bytes.length, total_chunk_count: 1 } }) });
  const pid = ini.j?.data?.publish_id, up = ini.j?.data?.upload_url;
  if (!pid || !up) return { erro: 'tiktok: ' + (ini.j?.error?.message || ini.j?.error?.code || ini.status) };
  const put = await fetch(up, { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(bytes.length), 'Content-Range': `bytes 0-${bytes.length - 1}/${bytes.length}` }, body: bytes });
  if (!put.ok) return { erro: 'tiktok envio ' + put.status };
  await db.from('notificacoes_sistema').insert({ tipo: 'tiktok_rascunho', mensagem: 'Vídeo novo no TikTok. Abra a app do TikTok (caixa de entrada) e toque em Publicar. Legenda: ' + String(r.legenda || '').replace(/https?:\/\/\S+/g, '').slice(0, 300) + ' Link na bio.' }).then(() => {}, () => {});
  return { ok: true, id: pid, rascunho: true };
}
async function publicarDevidos() {
  const { data: rs } = await db.from('video_roteiros').select('*').eq('estado', 'gravado').not('video_url', 'is', null).limit(20);
  for (const r of rs || []) {
    const ag = (r.externo?.agenda || {}) as Record<string, string>; const feito = (r.externo?.feito || {}) as Record<string, A>;
    for (const rede of ['facebook', 'instagram', 'youtube', 'tiktok']) {
      if (!ag[rede] || feito[rede]?.ok || (feito[rede]?.tentativas || 0) >= 3 || new Date(ag[rede]).getTime() > Date.now()) continue;
      const res = rede === 'facebook' ? await publicarFacebook(r) : rede === 'instagram' ? await publicarInstagram(r) : rede === 'tiktok' ? await publicarTiktok(r) : await publicarYoutube(r);
      feito[rede] = { ...res, em: new Date().toISOString(), tentativas: (feito[rede]?.tentativas || 0) + 1 };
      if (!res.ok && feito[rede].tentativas < 3) delete feito[rede].ok;
      const ext = { ...(r.externo || {}), feito };
      const restantes = ['facebook', 'instagram', 'youtube', 'tiktok'].filter(x => ag[x] && !(feito[x]?.ok || feito[x]?.tentativas >= 3));
      await db.from('video_roteiros').update({ externo: ext, estado: restantes.length ? 'gravado' : 'publicado' }).eq('id', r.id);
      return { rede, id: r.id, ...res }; // uma publicação por chamada (tempo da função)
    }
  }
  return null;
}
// Respostas aos comentários (Facebook e Instagram): curtas, úteis, com o link só quando ajuda.
const SIS_RESP = `És o ANNAN, da Plataforma Curso. Responde a um comentário numa publicação. Português europeu, trata por "você", 1 a 2 frases, simpático e útil, sem emojis. Se a pessoa pergunta como, onde ou quanto, ou mostra interesse, termina com o link que te dou. Se é elogio, agradece e faz uma pergunta curta. Se é ofensa ou spam, responde só: IGNORAR. Nunca prometas ganhos. Responde só com o texto.`;
async function responderComentarios() {
  const tk = await get('META_PAGE_TOKEN'); if (!tk) return { nada: 'meta' };
  const { data: rs } = await db.from('video_roteiros').select('id,objetivo,produto_id,externo,titulo').in('estado', ['gravado', 'publicado']).gte('criado_em', new Date(Date.now() - 7 * 864e5).toISOString()).limit(20);
  const pid = await get('META_PAGE_ID'), ig = await get('META_IG_ID');
  let n = 0;
  for (const r of rs || []) {
    const feito = r.externo?.feito || {}; const resp: string[] = r.externo?.respondidos || [];
    const link = r.produto_id ? linkProduto(r.produto_id) : (ALVOS[r.objetivo] || ALVOS.site).link;
    const alvos: [string, string][] = [];
    if (feito.facebook?.id) alvos.push(['facebook', feito.facebook.id]);
    if (feito.instagram?.id) alvos.push(['instagram', feito.instagram.id]);
    for (const [rede, mid] of alvos) {
      const c = await fj(`https://graph.facebook.com/v21.0/${mid}/comments?fields=${rede === 'instagram' ? 'id,text,from,username' : 'id,message,from'}&limit=25&access_token=${tk}`);
      for (const cm of (c.j.data || []) as A[]) {
        if (resp.includes(cm.id) || n >= 5) continue;
        if ((cm.from?.id && (cm.from.id === pid || cm.from.id === ig))) { resp.push(cm.id); continue; }
        const txt = String(cm.message || cm.text || '').slice(0, 400); if (!txt) { resp.push(cm.id); continue; }
        let out = '';
        try { out = (await ia(SIS_RESP, `VÍDEO: ${r.titulo}\nLINK: ${rede === 'instagram' ? 'link na bio: placurso.netlify.app/links' : link}\nCOMENTÁRIO: ${txt}`, 0.6, false)).replace(/^["{]+|["}]+$/g, '').trim(); } catch (_e) { break; }
        resp.push(cm.id);
        if (!out || /IGNORAR/i.test(out)) continue;
        out = pt(limpa(out)).slice(0, 500);
        const url = rede === 'facebook' ? `https://graph.facebook.com/v21.0/${cm.id}/comments` : `https://graph.facebook.com/v21.0/${cm.id}/replies`;
        await fj(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: out, access_token: tk }) });
        n++;
      }
    }
    await db.from('video_roteiros').update({ externo: { ...(r.externo || {}), respondidos: resp.slice(-300) } }).eq('id', r.id);
  }
  return { respondidos: n };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const gh = await doGithub(req);
  if (!gh && !(await autorizado(req))) return J({ erro: 'sem_permissao' }, 401);
  const b: A = await req.json().catch(() => ({}));
  if (gh && !['render_fila', 'render_feito'].includes(b.acao)) return J({ erro: 'sem_permissao' }, 403);
  try {
    switch (b.acao) {
      case 'criar': {
        const n = Math.max(1, Math.min(3, Number(b.n) || 1)); const ids: number[] = []; const erros: string[] = [];
        for (let i = 0; i < n; i++) { try { ids.push(await criarUm(b.objetivo)); } catch (e) { erros.push(String((e as Error).message || e)); } }
        return J({ ok: ids.length > 0, ids, erros });
      }
      case 'voz': return J(await voz(Number(b.id)));
      case 'render_fila': {
        // Roteiros com voz e sem vídeo, com um endereço de envio assinado (só serve para esse ficheiro).
        const { data: rs } = await db.from('video_roteiros').select('*, produto:produtos(nome,imagem_social,imagem_url)').eq('estado', 'pronto').is('video_url', null).order('criado_em').limit(Math.min(3, Number(b.max) || 2));
        const fila: A[] = [];
        for (const r of rs || []) {
          const caminho = `videos/v-${r.id}-${Date.now()}.mp4`;
          const s2 = await db.storage.from('curso-vitrine').createSignedUploadUrl(caminho);
          if (s2.data?.signedUrl) fila.push({ roteiro: r, caminho, upload_url: s2.data.signedUrl });
        }
        return J({ ok: true, fila });
      }
      case 'tiktok_feito': { const { data: r1 } = await db.from('video_roteiros').select('externo,redes').eq('id', Number(b.id)).single(); const ext = { ...(r1?.externo || {}) }; ext.feito = { ...(ext.feito || {}), tiktok: { ok: true, id: String(b.publish_id || ''), em: new Date().toISOString() } }; await db.from('video_roteiros').update({ externo: ext }).eq('id', Number(b.id)); return J({ ok: true }); }
      case 'responder': return J(await responderComentarios());
      case 'publicar_devidos': return J((await publicarDevidos()) || { nada: true });
      case 'listar': { const { data } = await db.from('video_roteiros').select('*, produto:produtos(nome,imagem_social,imagem_url)').neq('estado', 'ignorado').order('criado_em', { ascending: false }).limit(30); return J({ ok: true, lista: data || [] }); }
      case 'render_feito':
      case 'guardar_video': {
        const caminho = String(b.caminho || ''); if (!/^videos\/[\w.-]+$/.test(caminho)) return J({ erro: 'caminho' }, 400);
        const url = `${URL_}/storage/v1/object/public/curso-vitrine/${caminho}`;
        const { data: r0 } = await db.from('video_roteiros').select('redes,externo').eq('id', Number(b.id)).single();
        const agenda = await agendar((r0?.redes || []) as string[], Number(b.id));
        await db.from('video_roteiros').update({ video_url: url, estado: 'gravado', externo: { ...(r0?.externo || {}), agenda } }).eq('id', Number(b.id));
        return J({ ok: true, video_url: url, agenda });
      }
      case 'estado': { if (!['ignorado', 'publicado', 'gravado', 'pronto'].includes(b.estado)) return J({ erro: 'estado' }, 400); await db.from('video_roteiros').update({ estado: b.estado }).eq('id', Number(b.id)); return J({ ok: true }); }
      case 'ciclo': {
        // Agendador (de 20 em 20 min): faz UMA coisa por chamada para caber no tempo da função.
        // 1) publica o que chegou à hora de pico; 2) responde a comentários; 3) dá voz a um roteiro; 4) garante 3 roteiros.
        const pub = await publicarDevidos(); if (pub) return J({ ok: true, publicado: pub });
        const rc = await responderComentarios(); if (rc.respondidos) return J({ ok: true, ...rc });
        const { data: semVoz } = await db.from('video_roteiros').select('id').eq('estado', 'roteiro').is('audio_url', null).order('criado_em').limit(1);
        if (semVoz?.length) return J({ ok: true, voz: await voz(semVoz[0].id) });
        const { count } = await db.from('video_roteiros').select('id', { count: 'exact', head: true }).in('estado', ['roteiro', 'pronto']);
        if ((count || 0) >= 3) return J({ ok: true, nada: true });
        // No máximo 3 vídeos novos por dia (chega para 2 no Facebook, 2 no Instagram, 1 no TikTok e 1 no YouTube).
        const { count: hoje } = await db.from('video_roteiros').select('id', { count: 'exact', head: true }).gte('criado_em', new Date(Date.now() - 864e5).toISOString()).neq('estado', 'ignorado');
        if ((hoje || 0) >= 3) return J({ ok: true, nada: 'limite_diario' });
        try { return J({ ok: true, criado: await criarUm() }); } catch (e) { return J({ ok: false, erro: String((e as Error).message || e) }); }
      }
      default: return J({ erro: 'acao' }, 400);
    }
  } catch (e) { return J({ erro: String((e as Error).message || e) }, 500); }
});
