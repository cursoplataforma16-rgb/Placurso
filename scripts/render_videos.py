"""Grava sozinho os vídeos da Plataforma Curso (GitHub Actions, grátis em repositório público).
# Vídeos dos jogos: o desenho vem de vmJogo + vmGravar (curso-app/index.html), com "para que serve" em cada jogo. 

1. Prova a identidade ao video-motor com o token OIDC do GitHub (sem segredos no repositório).
2. Pede os roteiros já com voz e sem vídeo (render_fila) e um endereço de envio assinado para cada um.
3. Desenha cada vídeo no Chrome com o mesmo código do painel (vmGravar, copiado de curso-app/index.html).
4. Envia o MP4 e avisa o video-motor (render_feito), que o agenda para as horas de pico de cada rede.
"""
import base64, functools, http.server, json, os, threading, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

MOTOR = 'https://tgcdnmhhqrukjjeohhdj.supabase.co/functions/v1/video-motor'
ROOT = Path(__file__).resolve().parent.parent


def oidc() -> str:
    url = os.environ['ACTIONS_ID_TOKEN_REQUEST_URL'] + '&audience=placurso-video'
    req = urllib.request.Request(url, headers={'Authorization': 'Bearer ' + os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']})
    return json.load(urllib.request.urlopen(req, timeout=30))['value']


def motor(tk: str, corpo: dict) -> dict:
    req = urllib.request.Request(MOTOR, data=json.dumps(corpo).encode(), headers={'Content-Type': 'application/json', 'x-github-oidc': tk})
    return json.load(urllib.request.urlopen(req, timeout=120))


def codigo_render() -> str:
    s = (ROOT / 'curso-app' / 'index.html').read_text(encoding='utf-8')
    i = s.index('function vmCarregarImg')
    f = s.index('// FIM vmGravar')
    return s[i:f]


def main() -> None:
    tk = oidc()
    fila = motor(tk, {'acao': 'render_fila', 'max': 2})
    itens = fila.get('fila') or []
    print('roteiros para gravar:', len(itens), fila.get('erro', ''))
    if not itens:
        return
    pasta = Path('/tmp/render'); pasta.mkdir(exist_ok=True)
    (pasta / 'curso-icon-192.png').write_bytes((ROOT / 'curso-app' / 'curso-tiktok-icon-1024.png').read_bytes())
    (pasta / 'index.html').write_text('<html><head><meta charset="utf-8"></head><body><script>' + codigo_render() + '''
window.gravar = async (r) => { const o = await vmGravar(r, null); const b = await o.blob.arrayBuffer();
  let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return { mp4: o.mp4, tipo: o.blob.type, b64: btoa(s) }; };
</script></body></html>''', encoding='utf-8')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pasta)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for it in itens:
            r = it['roteiro']
            try:
                pg = b.new_page()
                pg.goto('http://127.0.0.1:8765/index.html')
                out = pg.evaluate('(r) => window.gravar(r)', r)
                pg.close()
                if not out['mp4']:
                    print(r['id'], 'sem MP4 neste Chrome'); continue
                dados = base64.b64decode(out['b64'])
                req = urllib.request.Request(it['upload_url'], data=dados, method='PUT', headers={'Content-Type': 'video/mp4', 'x-upsert': 'true'})
                urllib.request.urlopen(req, timeout=120)
                fim = motor(oidc(), {'acao': 'render_feito', 'id': r['id'], 'caminho': it['caminho']})
                print(r['id'], len(dados), 'bytes', fim)
            except Exception as e:  # um vídeo que falha não pára os outros
                print(r.get('id'), 'falhou:', e)
        b.close()


if __name__ == '__main__':
    main()
