import { createClient } from 'jsr:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = createClient(URL_, SRK, { auth: { persistSession: false } });
const CALLBACK = `${URL_}/functions/v1/redes`; // Meta (já registado)
const CALLBACK_SITE = 'https://placurso.netlify.app/api/redes'; // TikTok e Google: domínio do site
const SITE = 'https://placurso.netlify.app';
const CEOS = ['johnjunior.tchek@gmail.com', 'belcianycosmedionisio@gmail.com'];
const PERMITIDOS = ['META_APP_ID', 'META_APP_SECRET', 'TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET', 'YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'GEMINI_KEY', 'VIDEO_PROVEDOR', 'VIDEO_API_KEY'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function get(nome: string): Promise<string> { const { data } = await db.from('segredos').select('valor').eq('nome', nome).maybeSingle(); return data?.valor || ''; }
async function set(nome: string, valor: string) { await db.from('segredos').upsert({ nome, valor, atualizado_em: new Date().toISOString() }, { onConflict: 'nome' }); }
async function del(nome: string) { await db.from('segredos').delete().eq('nome', nome); }
async function ceo(req: Request): Promise<boolean> {
  const tk = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tk) return false;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${tk}` } });
  if (!r.ok) return false;
  const u = await r.json();
  return CEOS.includes(String(u.email || '').toLowerCase());
}
const rnd = () => crypto.randomUUID().replace(/-/g, '');
async function fj(url: string, init?: RequestInit) { const r = await fetch(url, init); let j: any = {}; try { j = await r.json(); } catch (_e) { /* */ } return { ok: r.ok, j }; }

// Testa a chave Gemini com um pedido real e curto.
async function testarGemini(chave?: string) {
  const k = chave || await get('GEMINI_KEY');
  if (!k) return { ok: false, erro: 'Ainda não há chave guardada.' };
  let ultimo = '';
  for (const m of ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest']) {
    const r = await fj(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Responda só: OK' }] }] }) });
    if (r.ok) return { ok: true, modelo: m };
    const msg = r.j?.error?.message || '';
    if (/API key not valid|API_KEY_INVALID|permission/i.test(msg)) return { ok: false, erro: 'A chave não é válida. Copie-a de novo.' };
    ultimo = msg;
  }
  return { ok: false, erro: 'A Google não respondeu: ' + (ultimo || 'sem resposta').slice(0, 160) };
}

const VIDEO_SERVICOS: Record<string, { nome: string; teste: (k: string) => Promise<Response> }> = {
  shotstack: { nome: 'Shotstack', teste: (k) => fetch('https://api.shotstack.io/edit/stage/templates', { headers: { 'x-api-key': k }, signal: AbortSignal.timeout(15000) }) },
  creatomate: { nome: 'Creatomate', teste: (k) => fetch('https://api.creatomate.com/v1/templates', { headers: { Authorization: 'Bearer ' + k }, signal: AbortSignal.timeout(15000) }) },
  json2video: { nome: 'JSON2Video', teste: (k) => fetch('https://api.json2video.com/v2/movies', { headers: { 'x-api-key': k }, signal: AbortSignal.timeout(15000) }) },
};
async function testarVideo(prov?: string, chave?: string) {
  const p = prov || await get('VIDEO_PROVEDOR'); const k = chave || await get('VIDEO_API_KEY');
  const s = VIDEO_SERVICOS[String(p || '')]; if (!s) return { ok: false, erro: 'Escolha o serviço de vídeo.' };
  if (!k) return { ok: false, erro: 'Falta a chave.' };
  try { const r = await s.teste(k); if (r.status === 401 || r.status === 403) return { ok: false, erro: s.nome + ' recusou a chave.' }; return { ok: r.status < 500, servico: s.nome }; }
  catch (e) { return { ok: false, erro: s.nome + ' não respondeu: ' + String((e as Error).message).slice(0, 80) }; }
}

async function estado() {
  const tem = async (n: string) => !!(await get(n));
  const { data: tk } = await db.from('tiktok_conta').select('nome,expira_em,ultimo_resultado').eq('id', 1).maybeSingle();
  return {
    redirect_uri: CALLBACK, redirect_uri_site: CALLBACK_SITE,
    verificacoes: ((await db.from('segredos').select('nome').like('nome', 'VERIF:%')).data || []).map((x: any) => x.nome.slice(6)),
    chaves: { meta: (await tem('META_APP_ID')) && (await tem('META_APP_SECRET')), tiktok: (await tem('TIKTOK_CLIENT_KEY')) && (await tem('TIKTOK_CLIENT_SECRET')), youtube: (await tem('YOUTUBE_CLIENT_ID')) && (await tem('YOUTUBE_CLIENT_SECRET')) },
    ia: { gemini: await tem('GEMINI_KEY') },
    video: { ligado: await tem('VIDEO_API_KEY'), servico: await get('VIDEO_PROVEDOR') },
    facebook: { ligado: await tem('META_PAGE_TOKEN'), nome: await get('META_PAGE_NOME') },
    instagram: { ligado: !!(await get('META_IG_ID')), nome: await get('META_IG_NOME') },
    tiktok: { ligado: !!tk?.nome, nome: tk?.nome || '', aviso: tk?.ultimo_resultado || '' },
    youtube: { ligado: await tem('YT_REFRESH'), nome: await get('YT_CANAL') },
  };
}

async function login(rede: string) {
  const st = `${rede}.${rnd()}`;
  await set('STATE_' + rede.toUpperCase(), st + '|' + Date.now());
  if (rede === 'meta') {
    const id = await get('META_APP_ID'); if (!id) return { erro: 'Falta o ID da app Meta.' };
    const sc = 'pages_show_list,pages_read_engagement,pages_manage_posts,pages_manage_engagement,instagram_basic,instagram_content_publish,instagram_manage_comments,business_management';
    return { url: `https://www.facebook.com/v21.0/dialog/oauth?client_id=${id}&redirect_uri=${encodeURIComponent(CALLBACK)}&state=${st}&scope=${sc}&response_type=code` };
  }
  if (rede === 'tiktok') {
    const k = await get('TIKTOK_CLIENT_KEY'); if (!k) return { erro: 'Falta a Client key do TikTok.' };
    return { url: `https://www.tiktok.com/v2/auth/authorize/?client_key=${k}&scope=user.info.basic,video.publish,video.upload&response_type=code&redirect_uri=${encodeURIComponent(CALLBACK_SITE)}&state=${st}` };
  }
  if (rede === 'youtube') {
    const id = await get('YOUTUBE_CLIENT_ID'); if (!id) return { erro: 'Falta o ID de cliente do Google.' };
    // Google volta direto à função (o reencaminhamento /api/redes do site não está publicado: Netlify sem créditos, 01/12/2026)
    return { url: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${id}&redirect_uri=${encodeURIComponent(CALLBACK)}&response_type=code&access_type=offline&prompt=consent&state=${st}&scope=${encodeURIComponent('https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly')}` };
  }
  return { erro: 'Rede desconhecida.' };
}

async function callback(url: URL) {
  const code = url.searchParams.get('code'); const st = url.searchParams.get('state') || '';
  const rede = st.split('.')[0]; const cru = await get('STATE_' + rede.toUpperCase());
  const fim = (m: string) => Response.redirect(`${SITE}/cursos?redes=${encodeURIComponent(m)}`, 302);
  if (url.searchParams.get('error')) return fim('recusado: ' + (url.searchParams.get('error_description') || url.searchParams.get('error')));
  const [sv, ts] = cru.split('|');
  if (!code || !sv || sv !== st || Date.now() - Number(ts) > 15 * 60 * 1000) return fim('link expirado, tente de novo');
  await del('STATE_' + rede.toUpperCase());
  try {
    if (rede === 'meta') {
      const id = await get('META_APP_ID'), sec = await get('META_APP_SECRET');
      const a = await fj(`https://graph.facebook.com/v21.0/oauth/access_token?client_id=${id}&client_secret=${sec}&redirect_uri=${encodeURIComponent(CALLBACK)}&code=${code}`);
      if (!a.j.access_token) return fim('Meta: ' + (a.j.error?.message || 'sem token'));
      const l = await fj(`https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${id}&client_secret=${sec}&fb_exchange_token=${a.j.access_token}`);
      const ut = l.j.access_token || a.j.access_token;
      const p = await fj(`https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${ut}`);
      const pg = p.j.data?.[0]; if (!pg) return fim('Meta: nenhuma página encontrada nesta conta');
      await set('META_PAGE_ID', pg.id); await set('META_PAGE_TOKEN', pg.access_token); await set('META_PAGE_NOME', pg.name);
      if (pg.instagram_business_account) { await set('META_IG_ID', pg.instagram_business_account.id); await set('META_IG_NOME', pg.instagram_business_account.username || ''); } else { await del('META_IG_ID'); await del('META_IG_NOME'); }
      return fim('meta ligado');
    }
    if (rede === 'tiktok') {
      const body = new URLSearchParams({ client_key: await get('TIKTOK_CLIENT_KEY'), client_secret: await get('TIKTOK_CLIENT_SECRET'), code, grant_type: 'authorization_code', redirect_uri: CALLBACK_SITE });
      const t = await fj('https://open.tiktokapis.com/v2/oauth/token/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!t.j.access_token) return fim('TikTok: ' + (t.j.error_description || t.j.error || 'sem token'));
      const u = await fj('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url', { headers: { Authorization: 'Bearer ' + t.j.access_token } });
      const ui = u.j.data?.user || {};
      await db.from('tiktok_conta').upsert({ id: 1, open_id: t.j.open_id || ui.open_id, nome: ui.display_name || 'TikTok', avatar: ui.avatar_url || null, access_token: t.j.access_token, refresh_token: t.j.refresh_token, expira_em: new Date(Date.now() + (t.j.expires_in || 86400) * 1000).toISOString(), refresh_expira_em: new Date(Date.now() + (t.j.refresh_expires_in || 31536000) * 1000).toISOString(), atualizado_em: new Date().toISOString(), ultimo_resultado: 'ligado', ultimo_em: new Date().toISOString() });
      return fim('tiktok ligado');
    }
    if (rede === 'youtube') {
      const body = new URLSearchParams({ code, client_id: await get('YOUTUBE_CLIENT_ID'), client_secret: await get('YOUTUBE_CLIENT_SECRET'), redirect_uri: CALLBACK, grant_type: 'authorization_code' });
      const t = await fj('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!t.j.refresh_token) return fim('YouTube: ' + (t.j.error_description || 'sem token (remova o acesso em myaccount.google.com/permissions e tente de novo)'));
      await set('YT_REFRESH', t.j.refresh_token);
      const c = await fj('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { Authorization: 'Bearer ' + t.j.access_token } });
      await set('YT_CANAL', c.j.items?.[0]?.snippet?.title || 'Canal ligado');
      return fim('youtube ligado');
    }
  } catch (e) { return fim('erro: ' + String((e as Error).message || e).slice(0, 120)); }
  return fim('rede desconhecida');
}

async function publicar(b: any) {
  const texto = String(b.texto || '').trim(); const img = String(b.imagem_url || '').trim();
  const redes: string[] = Array.isArray(b.redes) ? b.redes : ['facebook', 'instagram'];
  if (!texto) return { erro: 'Escreva o texto.' };
  const out: Record<string, string> = {};
  const pid = await get('META_PAGE_ID'), ptk = await get('META_PAGE_TOKEN'), ig = await get('META_IG_ID');
  if (redes.includes('facebook')) {
    if (!pid || !ptk) out.facebook = 'não ligado';
    else {
      const r = img ? await fj(`https://graph.facebook.com/v21.0/${pid}/photos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: img, caption: texto, access_token: ptk }) })
        : await fj(`https://graph.facebook.com/v21.0/${pid}/feed`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: texto, access_token: ptk }) });
      out.facebook = r.ok ? 'publicado' : 'falhou: ' + (r.j.error?.message || '');
    }
  }
  if (redes.includes('instagram')) {
    if (!ig || !ptk) out.instagram = 'não ligado';
    else if (!img) out.instagram = 'o Instagram precisa de imagem';
    else {
      const c = await fj(`https://graph.facebook.com/v21.0/${ig}/media`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image_url: img, caption: texto, access_token: ptk }) });
      if (!c.j.id) out.instagram = 'falhou: ' + (c.j.error?.message || '');
      else { const p = await fj(`https://graph.facebook.com/v21.0/${ig}/media_publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ creation_id: c.j.id, access_token: ptk }) }); out.instagram = p.ok ? 'publicado' : 'falhou: ' + (p.j.error?.message || ''); }
    }
  }
  await db.from('posts_social').insert({ origem: 'painel', titulo: texto.slice(0, 60), texto, imagem_url: img || null, estado: 'publicado', publicado_em: new Date().toISOString(), externo: out });
  return { resultado: out };
}


// ---------- TikTok: publicação direta segundo as regras de conteúdo da TikTok ----------
const TT = 'https://open.tiktokapis.com/v2';
async function tiktokToken(): Promise<string> {
  const { data: c } = await db.from('tiktok_conta').select('*').eq('id', 1).maybeSingle();
  if (!c?.access_token) return '';
  if (c.expira_em && new Date(c.expira_em).getTime() - Date.now() > 5 * 60 * 1000) return c.access_token;
  const body = new URLSearchParams({ client_key: await get('TIKTOK_CLIENT_KEY'), client_secret: await get('TIKTOK_CLIENT_SECRET'), grant_type: 'refresh_token', refresh_token: c.refresh_token || '' });
  const t = await fj(`${TT}/oauth/token/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  if (!t.j.access_token) return '';
  await db.from('tiktok_conta').update({ access_token: t.j.access_token, refresh_token: t.j.refresh_token || c.refresh_token, expira_em: new Date(Date.now() + (t.j.expires_in || 86400) * 1000).toISOString(), atualizado_em: new Date().toISOString() }).eq('id', 1);
  return t.j.access_token;
}
async function ttPost(caminho: string, tk: string, corpo: unknown) {
  return await fj(`${TT}${caminho}`, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(corpo) });
}
async function tiktokCriador() {
  const tk = await tiktokToken(); if (!tk) return { erro: 'TikTok não ligado.' };
  const r = await ttPost('/post/publish/creator_info/query/', tk, {});
  if (r.j?.error?.code && r.j.error.code !== 'ok') return { erro: r.j.error.message || r.j.error.code, codigo: r.j.error.code };
  return { criador: r.j.data };
}
async function tiktokPublicar(b: any) {
  const tk = await tiktokToken(); if (!tk) return { erro: 'TikTok não ligado.' };
  const c = await ttPost('/post/publish/creator_info/query/', tk, {});
  const info = c.j?.data; if (!info) return { erro: 'Não foi possível ler a conta: ' + (c.j?.error?.message || '') };
  const priv = String(b.privacidade || '');
  if (!priv || !(info.privacy_level_options || []).includes(priv)) return { erro: 'Escolha quem pode ver a publicação.' };
  const marcaPropria = !!b.marca_propria, conteudoMarca = !!b.conteudo_marca;
  if (b.comercial && !marcaPropria && !conteudoMarca) return { erro: 'Indique se é a sua marca, conteúdo de marca, ou ambos.' };
  if (conteudoMarca && priv === 'SELF_ONLY') return { erro: 'Conteúdo de marca não pode ser privado.' };
  const caminho = String(b.caminho || ''); if (!caminho) return { erro: 'Falta o vídeo.' };
  const dl = await db.storage.from('curso-vitrine').download(caminho);
  if (dl.error || !dl.data) return { erro: 'Não consegui ler o vídeo.' };
  const bytes = new Uint8Array(await dl.data.arrayBuffer()); const tam = bytes.length;
  if (tam > 60 * 1024 * 1024) return { erro: 'O vídeo passa de 60 MB.' };
  const ini = await ttPost('/post/publish/video/init/', tk, {
    post_info: { title: String(b.titulo || '').slice(0, 2200), privacy_level: priv, disable_comment: info.comment_disabled ? true : !b.comentarios, disable_duet: info.duet_disabled ? true : !b.duet, disable_stitch: info.stitch_disabled ? true : !b.stitch, brand_content_toggle: conteudoMarca, brand_organic_toggle: marcaPropria },
    source_info: { source: 'FILE_UPLOAD', video_size: tam, chunk_size: tam, total_chunk_count: 1 },
  });
  const pid = ini.j?.data?.publish_id, up = ini.j?.data?.upload_url;
  if (!pid || !up) return { erro: 'TikTok recusou: ' + (ini.j?.error?.message || ini.j?.error?.code || '') };
  const put = await fetch(up, { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(tam), 'Content-Range': `bytes 0-${tam - 1}/${tam}` }, body: bytes });
  if (!put.ok) return { erro: 'O envio do vídeo falhou (' + put.status + ').' };
  await db.from('posts_social').insert({ origem: 'painel_tiktok', titulo: String(b.titulo || '').slice(0, 60), texto: String(b.titulo || ''), estado: 'pronto', externo: { tiktok_publish_id: pid, privacidade: priv } });
  return { ok: true, publish_id: pid };
}
async function tiktokEstado(pid: string) {
  const tk = await tiktokToken(); if (!tk) return { erro: 'TikTok não ligado.' };
  const r = await ttPost('/post/publish/status/fetch/', tk, { publish_id: pid });
  return { estado: r.j?.data?.status || '', motivo: r.j?.data?.fail_reason || r.j?.error?.message || '' };
}


// ---------- YouTube: envio de vídeo (Shorts) pela API oficial ----------
async function ytToken(): Promise<string> {
  const rt = await get('YT_REFRESH'); if (!rt) return '';
  const body = new URLSearchParams({ client_id: await get('YOUTUBE_CLIENT_ID'), client_secret: await get('YOUTUBE_CLIENT_SECRET'), refresh_token: rt, grant_type: 'refresh_token' });
  const t = await fj('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  return t.j.access_token || '';
}
async function youtubePublicar(b: any) {
  const tk = await ytToken(); if (!tk) return { erro: 'YouTube não ligado.' };
  const priv = ['public', 'unlisted', 'private'].includes(b.privacidade) ? b.privacidade : '';
  if (!priv) return { erro: 'Escolha quem pode ver o vídeo.' };
  const caminho = String(b.caminho || ''); if (!caminho) return { erro: 'Falta o vídeo.' };
  const dl = await db.storage.from('curso-vitrine').download(caminho);
  if (dl.error || !dl.data) return { erro: 'Não consegui ler o vídeo.' };
  const bytes = new Uint8Array(await dl.data.arrayBuffer());
  if (bytes.length > 60 * 1024 * 1024) return { erro: 'O vídeo passa de 60 MB.' };
  const meta = { snippet: { title: String(b.titulo || 'Plataforma Curso').slice(0, 100), description: String(b.descricao || '').slice(0, 4900), categoryId: '27' }, status: { privacyStatus: priv, selfDeclaredMadeForKids: false } };
  const ini = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/*', 'X-Upload-Content-Length': String(bytes.length) }, body: JSON.stringify(meta) });
  const loc = ini.headers.get('location');
  if (!loc) { let m = ''; try { m = (await ini.json())?.error?.message || ''; } catch (_e) { /* */ } return { erro: 'O YouTube recusou: ' + m }; }
  const up = await fetch(loc, { method: 'PUT', headers: { 'Content-Type': 'video/*', 'Content-Length': String(bytes.length) }, body: bytes });
  let j: any = {}; try { j = await up.json(); } catch (_e) { /* */ }
  if (!up.ok || !j.id) return { erro: 'O envio falhou: ' + (j?.error?.message || up.status) };
  await db.from('posts_social').insert({ origem: 'painel_youtube', titulo: meta.snippet.title, texto: meta.snippet.description, estado: 'publicado', publicado_em: new Date().toISOString(), externo: { youtube_id: j.id, privacidade: j.status?.privacyStatus } });
  return { ok: true, id: j.id, url: 'https://youtube.com/shorts/' + j.id, privacidade: j.status?.privacyStatus };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const vf = url.pathname.match(/\/verificar\/((?:tiktok|google)[A-Za-z0-9._-]*)$/);
  if (req.method === 'GET' && vf) {
    const v = await get('VERIF:' + vf[1]);
    if (!v) return new Response('Not found', { status: 404 });
    return new Response(v, { headers: { 'Content-Type': vf[1].endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8' } });
  }
  if (req.method === 'GET' && (url.searchParams.get('code') || url.searchParams.get('error'))) return await callback(url);
  if (req.method !== 'POST') return J({ erro: 'metodo' }, 405);
  if (!(await ceo(req))) return J({ erro: 'Só o CEO pode usar esta função.' }, 403);
  let b: any = {}; try { b = await req.json(); } catch (_e) { /* */ }
  const a = b.acao;
  if (a === 'estado') return J(await estado());
  if (a === 'guardar') {
    if (!PERMITIDOS.includes(b.nome) || !String(b.valor || '').trim()) return J({ erro: 'Campo inválido.' }, 400);
    const v = String(b.valor).trim();
    if (b.nome === 'GEMINI_KEY') { const t = await testarGemini(v); if (!t.ok) return J({ erro: t.erro }, 400); await set(b.nome, v); return J({ ok: true, teste: t }); }
    if (b.nome === 'VIDEO_API_KEY') { const t = await testarVideo(String(b.provedor || ''), v); if (!t.ok) return J({ erro: t.erro }, 400); await set('VIDEO_PROVEDOR', String(b.provedor)); await set(b.nome, v); return J({ ok: true, teste: t }); }
    await set(b.nome, v); return J({ ok: true });
  }
  if (a === 'testar_video') return J(await testarVideo());
  if (a === 'testar_gemini') return J(await testarGemini());
  if (a === 'login') return J(await login(String(b.rede)));
  if (a === 'desligar') {
    const r = String(b.rede);
    if (r === 'meta') for (const n of ['META_PAGE_ID', 'META_PAGE_TOKEN', 'META_PAGE_NOME', 'META_IG_ID', 'META_IG_NOME']) await del(n);
    if (r === 'tiktok') await db.from('tiktok_conta').delete().eq('id', 1);
    if (r === 'youtube') for (const n of ['YT_REFRESH', 'YT_CANAL']) await del(n);
    return J({ ok: true });
  }
  if (a === 'publicar') return J(await publicar(b));
  if (a === 'verificacao_guardar') {
    const f = String(b.ficheiro || '').trim().split('/').pop() || '', c = String(b.conteudo || '').trim();
    if (!/^(tiktok|google)[A-Za-z0-9._-]+\.(txt|html)$/.test(f) || !c || c.length > 2000) return J({ erro: 'Nome do ficheiro ou conteúdo inválido.' }, 400);
    await set('VERIF:' + f, c); return J({ ok: true, url: 'https://placurso.netlify.app/' + f });
  }
  if (a === 'youtube_publicar') return J(await youtubePublicar(b));
  if (a === 'tiktok_criador') return J(await tiktokCriador());
  if (a === 'tiktok_publicar') return J(await tiktokPublicar(b));
  if (a === 'tiktok_estado') return J(await tiktokEstado(String(b.publish_id || '')));
  return J({ erro: 'ação desconhecida' }, 400);
});
