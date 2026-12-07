# Diagnóstico do site: abre a loja como um visitante no telemóvel, vê se o anúncio A-ADS aparece e mede a velocidade.
import json, time, os
from playwright.sync_api import sync_playwright
os.makedirs('diag', exist_ok=True)
r = {}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    c = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
    pg = c.new_page(); erros = []; aads = []; tam = {'bytes':0}
    pg.on('console', lambda m: erros.append(m.type + ': ' + m.text[:200]) if m.type in ('error','warning') else None)
    pg.on('pageerror', lambda e: erros.append('JS: ' + str(e)[:200]))
    def resp(x):
        try:
            if 'a-ads' in x.url: aads.append([x.status, x.url[:150]])
            l = x.headers.get('content-length'); tam['bytes'] += int(l) if l else 0
        except Exception: pass
    pg.on('response', resp)
    t0 = time.time(); pg.goto('https://placurso.netlify.app/cursos', wait_until='domcontentloaded'); r['dom_s'] = round(time.time()-t0,1)
    pg.wait_for_load_state('load'); r['load_s'] = round(time.time()-t0,1)
    pg.wait_for_timeout(6000)
    pg.screenshot(path='diag/topo.png')
    r['slots'] = pg.evaluate("""() => [...document.querySelectorAll('[id^=pcAnuncio]')].map(e => ({id:e.id, html:e.innerHTML.slice(0,300), vis: e.getBoundingClientRect().height}))""")
    for el in pg.query_selector_all('iframe[data-aa]'):
        el.scroll_into_view_if_needed(); pg.wait_for_timeout(4000)
        el.screenshot(path='diag/anuncio.png')
        fr = el.content_frame()
        try: r['aads_texto'] = fr.evaluate('document.body ? document.body.innerText.slice(0,500) : ""') if fr else 'sem frame'
        except Exception as e: r['aads_texto'] = 'erro ' + str(e)[:200]
        try: r['aads_html'] = fr.content()[:1500] if fr else ''
        except Exception as e: r['aads_html'] = str(e)[:200]
        break
    pg.screenshot(path='diag/pagina.png', full_page=True)
    r['aads_pedidos'] = aads; r['erros'] = erros[:30]; r['bytes'] = tam['bytes']
    r['titulo'] = pg.title()
    r['selo'] = pg.evaluate("""() => { const out = []; document.querySelectorAll('body *').forEach(e => { if(e.shadowRoot) out.push('shadow:' + e.tagName + '#' + e.id + '.' + e.className); }); [...document.querySelectorAll('body > *')].slice(-8).forEach(e => out.push(e.tagName + '#' + e.id + '.' + String(e.className).slice(0,60) + ' :: ' + e.outerHTML.slice(0, 200))); const b = document.getElementById('nl-badge-frame'); out.unshift('SELO visivel: ' + (b ? getComputedStyle(b).display !== 'none' : 'nao existe')); return out; }""")
    b.close()
json.dump(r, open('diag/resultado.json','w'), ensure_ascii=False, indent=1)
print(json.dumps(r, ensure_ascii=False, indent=1))

# Fotogramas de um vídeo do motor (para conferir o desenho): VIDEO_URL no trabalho.
V = os.environ.get('VIDEO_URL', '')
if V:
    import subprocess
    try:
        subprocess.run(['curl', '-sSL', '-A', 'Mozilla/5.0', '-o', 'v.mp4', V], check=True)
        r2 = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'v.mp4', '-vf', 'fps=1/2,scale=270:-1,tile=6x2', '-frames:v', '1', 'diag/video.jpg'], capture_output=True, text=True)
        open('diag/video_log.txt', 'w').write(r2.stderr[-2000:])
    except Exception as e:
        open('diag/video_log.txt', 'w').write(str(e))
