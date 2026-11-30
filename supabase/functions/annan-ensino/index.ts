// Carregador: o codigo vive na tabela funcoes_codigo (slug = nome da funcao).
import { createClient } from 'npm:@supabase/supabase-js@2';
(globalThis as any).__sb = { createClient };
const SLUG = 'annan-ensino';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const { data, error } = await sb.from('funcoes_codigo').select('codigo').eq('slug', SLUG).maybeSingle();
if (!data?.codigo) {
  Deno.serve(() => new Response(JSON.stringify({ erro: 'sem_codigo', detalhe: error?.message || '' }), { status: 503, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }));
} else {
  await import('data:application/javascript;charset=utf-8,' + encodeURIComponent(data.codigo));
}
