// Entrega imediata do prémio do nível 5 (pedido do CEO, 07/12/2026): quem ganhou abre o livro ou ferramenta logo,
// sem esperar pelo e-mail. Só o próprio vencedor (sessão Google) recebe os links; valem 7 dias e podem ser pedidos outra vez.
import { createClient } from 'npm:@supabase/supabase-js@2';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await db.auth.getUser(jwt); const uid = u?.user?.id;
    if (!uid) return J({ erro: 'Entre com a sua conta para abrir o prémio.' }, 401);
    const { data: pr } = await db.from('jogo_premios').select('id,produto_id,nome,estado').eq('user_id', uid).maybeSingle();
    if (!pr) return J({ erro: 'Ainda não escolheu o prémio.' }, 404);
    const { data: p } = await db.from('produtos').select('id,nome,ficheiro_url,combo_itens').eq('id', pr.produto_id).single();
    let itens: { nome: string; ficheiro_url: string | null }[] = [p];
    if (!p?.ficheiro_url && Array.isArray(p?.combo_itens) && p.combo_itens.length) {
      const { data: cs } = await db.from('produtos').select('nome,ficheiro_url').in('id', p.combo_itens); itens = cs || [];
    }
    const links: { nome: string; url: string }[] = [];
    for (const it of itens) {
      if (!it.ficheiro_url) continue;
      const { data: s } = await db.storage.from('curso-ebooks').createSignedUrl(it.ficheiro_url, 7 * 86400);
      if (s?.signedUrl) links.push({ nome: it.nome, url: s.signedUrl });
    }
    if (!links.length) return J({ erro: 'O ficheiro deste prémio ainda não está pronto. A equipa envia-o por e-mail.' }, 500);
    if (pr.estado !== 'entregue') await db.from('jogo_premios').update({ estado: 'entregue' }).eq('id', pr.id);
    return J({ ok: true, nome: pr.nome, links });
  } catch (e) { return J({ erro: String((e as Error).message || e) }, 500); }
});
