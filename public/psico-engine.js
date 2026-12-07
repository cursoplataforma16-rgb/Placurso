/* Motor de desafios da Plataforma Curso.
   Gera uma biblioteca local de milhares de variantes por combinação de parâmetros,
   evita repetição no dispositivo e só revela resultado após 10 respostas.
   O ANNAN pode substituir/adicionar famílias no futuro sem alterar a interface.
*/
(function(){
  'use strict';
  function init(){
    var old=document.querySelector('.pch-challenges');
    if(!old || old.dataset.psicoEngine==='v2') return;
    var host=old.parentNode;
    if(!host) return;
    var el=document.createElement('section');
    el.className='pch-challenges pch-games-hub';
    var css=document.createElement('style');
    css.textContent=`
      .pch-games-hub{max-width:980px;margin:0 auto;padding:4px 0 28px;color:#202A24}
      .pch-games-hero{padding:22px 18px;border:1px solid #D9C8A7;border-radius:20px;background:linear-gradient(135deg,#202A24,#39483E);color:#F7EBD1;box-shadow:0 16px 36px rgba(32,42,36,.14)}
      .pch-games-eyebrow{font-size:11px;font-weight:900;letter-spacing:1.5px;color:#D8C59F}.pch-games-title{margin:8px 0 0;font-size:clamp(26px,5vw,38px);line-height:1.08}.pch-games-subtitle{margin:9px 0 0;color:#E6DDCB;font-size:14px;line-height:1.6}
      .pch-games-nav{display:flex;gap:8px;overflow-x:auto;padding:12px 0 4px;scrollbar-width:none}.pch-games-nav::-webkit-scrollbar{display:none}.pch-game-filter{flex:0 0 auto;min-height:42px;padding:0 14px;border:1px solid #D8C9AE;border-radius:999px;background:#FFFDF7;color:#40392F;font-weight:900}.pch-game-filter.is-active{background:#A43D2F;border-color:#A43D2F;color:#fff}
      .pch-game-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 18px}.pch-game-tile{padding:14px;border:1px solid #E0D5C2;border-radius:15px;background:#FFFDF8;cursor:pointer;text-align:left;box-shadow:0 7px 18px rgba(58,45,24,.06)}.pch-game-icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#EEE6D6;font-size:20px;margin-bottom:9px}.pch-game-tile strong{display:block;font-size:14px}.pch-game-tile span span{display:block;margin-top:4px;font-size:11px;color:#6A6255}
      .pch-game-section{margin:8px 0}.pch-game-section-head{display:flex;justify-content:space-between;gap:12px;margin:0 0 8px}.pch-game-section-head h3{margin:0;font-size:18px}.pch-game-section-head p{margin:0;color:#756D60;font-size:11px}.pch-challenge-card.pch-game-card{margin-top:10px!important;border-radius:18px!important}
      .pch-phase1{margin:18px 0;padding:16px;border:1px solid #E0D5C2;border-radius:18px;background:#fffdf8}.pch-phase1-head{display:flex;justify-content:space-between;gap:10px;margin-bottom:12px}.pch-phase1-head h3{margin:0;font-size:19px}.pch-phase1-head p{margin:4px 0 0;color:#756D60;font-size:12px}.pch-phase1-badge{padding:6px 9px;border-radius:999px;background:#EEE6D6;font-size:10px;font-weight:900}.pch-micro-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.pch-micro-card{padding:12px;border:1px solid #E3D9C8;border-radius:14px;background:#fff;cursor:pointer;text-align:left;min-height:132px}.pch-micro-card strong{display:block;font-size:13px}.pch-micro-card small{display:block;margin-top:5px;color:#756D60;line-height:1.4}.pch-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}.pch-tag{padding:4px 7px;border-radius:999px;background:#F1ECE3;font-size:9px;font-weight:900;color:#574E42}
      .pch-runner{display:none;margin-top:12px;padding:14px;border:1px solid #D9C8A7;border-radius:15px;background:#F9F5EC}.pch-runner.is-open{display:block}.pch-runner-top{display:flex;justify-content:space-between;gap:8px}.pch-runner-title{font-weight:900}.pch-runner-meta{font-size:11px;color:#756D60}.pch-runner-question{margin:14px 0;font-size:18px;font-weight:900}.pch-runner-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pch-runner-btn{min-height:46px;border:1px solid #D7CDBD;border-radius:12px;background:#fff;font-weight:900;cursor:pointer}.pch-runner-btn.primary{background:#202A24;color:#fff;border-color:#202A24}.pch-runner-result{margin-top:12px;padding:11px;border-radius:12px;background:#EEE6D6;font-size:13px;line-height:1.5}
      @media(max-width:720px){.pch-game-grid,.pch-micro-grid{grid-template-columns:1fr}.pch-game-tile{display:flex;align-items:center;gap:11px;padding:11px}.pch-game-icon{margin:0;flex:0 0 40px}.pch-game-section-head,.pch-phase1-head{align-items:flex-start;flex-direction:column;gap:3px}.pch-micro-card{min-height:0}.pch-runner-actions{grid-template-columns:1fr}.pch-games-hero{padding:19px 15px;border-radius:17px}}
    `;
    document.head.appendChild(css);
    /* A marca tem de ficar no elemento NOVO, que é o que fica na página. Antes ficava só no antigo (já removido):
       o observador via sempre um bloco sem marca, chamava init() outra vez, e isto repetia-se para sempre,
       congelando o telemóvel no ecrã de arranque (só em /cursos). */
    el.dataset.psicoEngine='v2';
    el.setAttribute('aria-labelledby','annanChallengeTitle');
    el.innerHTML=`
      <div class="pch-games-hero"><span class="pch-games-eyebrow">◈ ANNAN · CENTRO DE DESAFIOS</span><h2 class="pch-games-title" id="annanChallengeTitle">Jogue. Pense. Decida. Aprenda.</h2><p class="pch-games-subtitle">Entre rápido, experimente uma habilidade e receba orientação. A experiência cresce por níveis.</p></div>
      <nav class="pch-games-nav" aria-label="Categorias de jogos"><button type="button" class="pch-game-filter is-active" data-game-filter="all">Todos</button><button type="button" class="pch-game-filter" data-game-filter="mente">🧠 Tática</button><button type="button" class="pch-game-filter" data-game-filter="foco">◷ Foco</button><button type="button" class="pch-game-filter" data-game-filter="estrategia">♟ Estratégia</button></nav>
      <div class="pch-game-grid" aria-label="Atalhos dos jogos"><button type="button" class="pch-game-tile" data-jump="annanChallengeCard" data-game-category="mente"><span class="pch-game-icon">🧠</span><span><strong>Laboratório de decisão</strong><span>10 desafios · pense antes de agir</span></span></button><button type="button" class="pch-game-tile" data-jump="annanCounterGame" data-game-category="foco"><span class="pch-game-icon">◷</span><span><strong>Desafio de foco</strong><span>Controle o tempo · mantenha a atenção</span></span></button><button type="button" class="pch-game-tile" data-jump="annanChessGame" data-game-category="estrategia"><span class="pch-game-icon">♟</span><span><strong>Xadrez tático com ANNAN</strong><span>Antecipe · escolha · aprenda</span></span></button></div>
      <div class="pch-phase1" id="annanMicrogamesPhase1"><div class="pch-phase1-head"><div><h3>Fase 1 · Microjogos</h3><p>Entrar rápido, jogar pouco tempo e ganhar experiência. A dificuldade cresce por níveis.</p></div><span class="pch-phase1-badge">TESTÁVEL</span></div><div class="pch-micro-grid"><button class="pch-micro-card" type="button" data-microgame="decision"><strong>⚡ Decisão em 30s</strong><small>Escolha a melhor ação antes que o cenário mude.</small><div class="pch-tags"><span class="pch-tag">DECISÃO</span><span class="pch-tag">RÁPIDO</span></div></button><button class="pch-micro-card" type="button" data-microgame="pattern"><strong>🧩 Encontra o padrão</strong><small>Observe, descubra a regra e complete a sequência.</small><div class="pch-tags"><span class="pch-tag">MENTE</span><span class="pch-tag">LÓGICA</span></div></button><button class="pch-micro-card" type="button" data-microgame="focus"><strong>🎯 Foco Relâmpago</strong><small>Segure a atenção enquanto a experiência aumenta.</small><div class="pch-tags"><span class="pch-tag">FOCO</span><span class="pch-tag">ATENÇÃO</span></div></button></div><div class="pch-runner" id="annanMicroRunner"></div></div>
      <div class="pch-game-section" data-game-section="mente"><div class="pch-game-section-head"><h3>Laboratório de decisão</h3><p>Treine raciocínio, lógica e escolha sob pressão</p></div><div class="pch-challenge-card pch-game-card" id="annanChallengeCard">
        <div class="pch-challenge-head"><span class="pch-tag" id="annanProgress">Pergunta 1 de 10</span><span class="pch-tag" id="annanType">Raciocínio</span><span class="pch-tag" id="annanTimer" aria-live="polite">2:30</span></div>
        <div class="pch-progress-track"><div class="pch-progress-fill" id="annanBar" style="width:0%"></div></div>
        <div id="annanTimeNote" style="margin:8px 0 0;color:#55657C;font-size:12px">Tempo desta questão: 2 min 30 s</div>
        <h3 class="pch-question" id="annanQuestion"></h3><div class="pch-choices" id="annanChoices"></div>
        <div class="pch-feedback" id="annanFeedback" hidden></div>
        <div class="pch-challenge-actions"><button type="button" id="annanAdvance" disabled>Avançar</button></div>
        <div class="pch-results" id="annanResults" hidden></div>
        <div class="pch-after3" id="annanLearn" hidden><h3>Quer melhorar nesta área?</h3><p id="annanLearnText">O ANNAN pode criar uma aula curta para treinar exactamente a habilidade em que está a errar mais.</p><button type="button" id="annanLearnBtn" style="min-height:44px;padding:0 16px;border:0;border-radius:10px;background:#14284B;color:#fff;font-weight:800;cursor:pointer">Aprender com ANNAN</button></div>
      </div></div>
      <div class="pch-game-section" data-game-section="foco"><div class="pch-game-section-head"><h3>Foco e percepção do tempo</h3><p>Exercício curto, sem pressão</p></div><div class="pch-challenge-card pch-game-card" id="annanCounterGame" style="margin-top:16px;border:1px solid #D9C8A7;background:linear-gradient(145deg,#fbf8f0,#f5efe2);box-shadow:0 14px 34px rgba(58,45,24,.10);overflow:hidden">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap">
          <div><span class="pch-tag" style="background:#202A24;color:#F7EBD1">LINHA ZEN · FOCO</span><h3 style="margin:9px 0 0;color:#202A24;font-size:20px">Desafio de foco</h3><p style="margin:5px 0 0;color:#6A6255;font-size:13px">Controle do tempo, atenção e disciplina.</p></div>
          <div style="width:132px;height:132px;border-radius:50%;padding:9px;background:conic-gradient(#A43D2F var(--counter-progress,0%),#E6DDCB 0);box-shadow:0 8px 22px rgba(70,50,25,.14)">
            <div style="width:100%;height:100%;border-radius:50%;background:#202A24;display:flex;align-items:center;justify-content:center;flex-direction:column;border:3px solid #D8C59F">
              <span id="annanCounterDisplay" aria-live="polite" style="font:800 26px/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#F7EBD1;letter-spacing:1px">00:00</span>
              <span style="font-size:9px;letter-spacing:1.5px;color:#CDBE9F;text-transform:uppercase">tempo</span>
            </div>
          </div>
        </div>
        <div style="height:1px;background:#E1D5BE;margin:16px 0"></div>
        <p style="margin:0 0 12px;color:#5F584C;font-size:14px;line-height:1.55">Escolha a meta. Observe o relógio. Treine a capacidade de acompanhar o tempo sem perder a atenção.</p>
        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px">
          <button type="button" class="annan-counter-preset" data-min="1" style="min-height:36px;padding:0 12px;border:1px solid #CBBEAA;border-radius:999px;background:#fffaf0;color:#40392F;font-weight:800;cursor:pointer">1 min</button>
          <button type="button" class="annan-counter-preset" data-min="3" style="min-height:36px;padding:0 12px;border:1px solid #CBBEAA;border-radius:999px;background:#fffaf0;color:#40392F;font-weight:800;cursor:pointer">3 min</button>
          <button type="button" class="annan-counter-preset" data-min="5" style="min-height:36px;padding:0 12px;border:1px solid #CBBEAA;border-radius:999px;background:#fffaf0;color:#40392F;font-weight:800;cursor:pointer">5 min</button>
          <button type="button" class="annan-counter-preset" data-min="10" style="min-height:36px;padding:0 12px;border:1px solid #CBBEAA;border-radius:999px;background:#fffaf0;color:#40392F;font-weight:800;cursor:pointer">10 min</button>
        </div>
        <div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap">
          <label for="annanCounterMinutes" style="font-weight:800;font-size:13px;color:#40392F">Meta</label>
          <input id="annanCounterMinutes" type="number" min="0.1" max="180" step="0.1" value="1" inputmode="decimal" aria-label="Minutos para parar o contador" style="width:92px;min-height:42px;padding:0 10px;border:1px solid #CBBEAA;border-radius:10px;background:#fffdf7;color:#202A24;font-weight:800">
          <span style="font-size:13px;color:#6A6255">minutos</span>
          <button type="button" id="annanCounterStart" style="min-height:42px;padding:0 16px;border:0;border-radius:10px;background:#A43D2F;color:#fff;font-weight:900;cursor:pointer;box-shadow:0 5px 12px rgba(164,61,47,.22)">▶ Iniciar</button>
          <button type="button" id="annanCounterReset" style="min-height:42px;padding:0 14px;border:1px solid #CBBEAA;border-radius:10px;background:#fffaf0;color:#40392F;font-weight:800;cursor:pointer">Reiniciar</button>
        </div>
        <div id="annanCounterStatus" aria-live="polite" style="margin-top:11px;color:#6A6255;font-size:12px">Pronto. A prática começa quando iniciar.</div>
        <div id="annanCounterCoach" style="margin-top:10px;padding:10px 12px;border-left:3px solid #A43D2F;background:rgba(255,255,255,.55);color:#4D463C;font-size:12px;line-height:1.5">Orientador: não procure velocidade; procure consistência. Quem pratica reconhece melhor o próprio ritmo.</div>
      </div></div>
      <div class="pch-game-section" data-game-section="estrategia"><div class="pch-game-section-head"><h3>Estratégia com ANNAN</h3><p>Antecipe consequências antes de jogar</p></div><div class="pch-challenge-card pch-game-card" id="annanChessGame" style="margin-top:16px;border:1px solid #D9C8A7;background:linear-gradient(145deg,#fbf8f0,#f4eee2);box-shadow:0 14px 34px rgba(58,45,24,.10)">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap">
          <div><span class="pch-tag" style="background:#202A24;color:#F7EBD1">LINHA ORIENTAL · ESTRATÉGIA</span><h3 style="margin:9px 0 0;color:#202A24;font-size:20px">Xadrez com Orientador ANNAN</h3><p id="annanChessCoach" style="margin:6px 0 0;color:#6A6255;font-size:13px;line-height:1.5">Escolha a jogada que melhor prepara a posição. O objetivo é treinar pensamento antes da ação.</p></div>
          <span id="annanChessScore" class="pch-tag">0/0</span>
        </div>
        <div style="display:grid;grid-template-columns:minmax(220px,340px) 1fr;gap:18px;align-items:center;margin-top:14px">
          <div id="annanChessBoard" aria-label="Tabuleiro de xadrez de treino" style="width:100%;max-width:340px;aspect-ratio:1;border:7px solid #202A24;border-radius:8px;overflow:hidden;box-shadow:0 10px 22px rgba(42,32,20,.16)"></div>
          <div><div id="annanChessPrompt" style="font-weight:900;color:#202A24;font-size:15px;line-height:1.45;margin-bottom:10px"></div><div id="annanChessMoves" style="display:grid;gap:8px"></div><div id="annanChessFeedback" aria-live="polite" style="margin-top:10px;padding:10px 12px;border-left:3px solid #A43D2F;background:rgba(255,255,255,.55);color:#4D463C;font-size:12px;line-height:1.5"></div><button type="button" id="annanChessNext" style="display:none;margin-top:10px;min-height:42px;padding:0 15px;border:0;border-radius:10px;background:#202A24;color:#F7EBD1;font-weight:900;cursor:pointer">Próxima jogada</button></div>
        </div>
        <div id="annanChessAdvice" style="margin-top:14px;padding:11px 13px;border-radius:10px;background:#EEE6D6;color:#514A40;font-size:12px;line-height:1.55">Orientador: pense no centro, segurança do rei, desenvolvimento e material. Uma boa jogada não precisa ser a mais rápida.</div>
        <div id="annanChessCourse" hidden style="margin-top:12px;padding:13px;border-radius:10px;background:#202A24;color:#F7EBD1"><strong>O seu resultado mostra espaço para prática.</strong><p style="margin:7px 0;color:#E6DDCB;font-size:13px;line-height:1.5">Treinar xadrez pode ajudar a exercitar planeamento, análise de alternativas e tomada de decisão. Um curso estruturado dá exercícios progressivos, feedback e uma rotina de prática.</p><button type="button" id="annanChessCourseBtn" style="min-height:42px;padding:0 15px;border:0;border-radius:10px;background:#A43D2F;color:#fff;font-weight:900;cursor:pointer">Ver curso recomendado</button></div>
      </div></div></div>`;
    host.replaceChild(el,old);
    var filters=el.querySelectorAll('[data-game-filter]'),sections=el.querySelectorAll('[data-game-section]');
    function applyFilter(filter){filters.forEach(function(b){b.classList.toggle('is-active',b.dataset.gameFilter===filter);});sections.forEach(function(sec){sec.hidden=filter!=='all'&&sec.dataset.gameSection!==filter;});}
    filters.forEach(function(b){b.addEventListener('click',function(){applyFilter(b.dataset.gameFilter);});});
    el.querySelectorAll('[data-jump]').forEach(function(b){b.addEventListener('click',function(){var target=el.querySelector('#'+b.dataset.jump);if(!target)return;applyFilter(b.dataset.gameCategory);target.scrollIntoView({behavior:'smooth',block:'start'});});});
    (function(){
      var runner=el.querySelector('#annanMicroRunner'),level=1,xp=0,timer=null;
      var data={
        decision:{title:'Decisão em 30s',rounds:[['Tens 10 minutos e três tarefas. O que fazes primeiro?',['A mais urgente','A mais fácil']],['Um cliente hesita. O primeiro passo é:',['Descobrir a objeção','Dar desconto já']],['O plano mudou. O melhor é:',['Reavaliar prioridades','Continuar igual']]]},
        pattern:{title:'Encontra o padrão',rounds:[['2 · 4 · 8 · 16 · ?',['24','32']],['3 · 6 · 12 · 24 · ?',['36','48']],['5 · 10 · 20 · 40 · ?',['60','80']]]},
        focus:{title:'Foco Relâmpago',rounds:[['Qual símbolo é diferente? ● ● ● ○ ●',['○','●']],['Qual palavra não pertence? FOCO · FOCO · FOGO · FOCO',['FOGO','FOCO']],['Escolha o número diferente: 7 · 7 · 7 · 9 · 7',['9','7']] ]}
      };
      function renderGame(kind){var game=data[kind],round=game.rounds[Math.floor(Math.random()*game.rounds.length)];runner.classList.add('is-open');runner.innerHTML='<div class="pch-runner-top"><span class="pch-runner-title">'+game.title+'</span><span class="pch-runner-meta">Nível '+level+' · '+xp+' XP</span></div><div class="pch-runner-question">'+round[0]+'</div><div class="pch-runner-actions"><button class="pch-runner-btn primary" data-answer="0">'+round[1][0]+'</button><button class="pch-runner-btn" data-answer="1">'+round[1][1]+'</button></div><div class="pch-runner-meta" style="margin-top:9px">Tempo: '+(level===1?'30s':level===2?'45s':'60s')+' · experiência '+(level*10)+' XP</div>';
        clearTimeout(timer);timer=setTimeout(function(){finish(false)},level===1?30000:level===2?45000:60000);
        runner.querySelectorAll('[data-answer]').forEach(function(btn){btn.addEventListener('click',function(){finish(btn.dataset.answer==='0');});});
        function finish(ok){clearTimeout(timer);xp+=ok?level*10:Math.max(2,level*3);if(ok&&level<3)level++;runner.innerHTML='<div class="pch-runner-result"><strong>'+(ok?'Boa escolha.':'Boa tentativa.')+'</strong><br>'+(ok?'A decisão foi coerente com a regra desta ronda.':'Observe a regra antes de decidir. Cada tentativa serve para aprender.')+'<br><span>ANNAN: '+xp+' XP · Nível '+level+'.</span></div><button class="pch-runner-btn primary" style="width:100%;margin-top:9px" data-replay="1">Jogar novamente</button>';runner.querySelector('[data-replay]').addEventListener('click',function(){renderGame(kind);});}
      }
      el.querySelectorAll('[data-microgame]').forEach(function(card){card.addEventListener('click',function(){renderGame(card.dataset.microgame);});});
    })();

    el.insertAdjacentHTML('beforeend', `
      <div class="pch-game-section" data-game-section="estrategia">
        <div class="pch-game-section-head"><h3>Decisão de negócio</h3><p>Escolha, consequência e estratégia</p></div>
        <div class="pch-challenge-card pch-game-card" id="annanDecisionGame" style="margin-top:10px;border:1px solid #D9C8A7;background:linear-gradient(145deg,#202A24,#2E3D34);color:#F7EBD1;box-shadow:0 14px 34px rgba(32,42,36,.16);overflow:hidden">
          <span class="pch-tag" style="background:#D8C59F;color:#202A24">SIMULAÇÃO · ANNAN</span>
          <h3 style="margin:10px 0 5px;color:#F7EBD1;font-size:21px">Você decide. O mercado responde.</h3>
          <p id="annanDecisionScenario" style="margin:0 0 14px;color:#E6DDCB;font-size:14px;line-height:1.55"></p>
          <div id="annanDecisionChoices" style="display:grid;gap:8px"></div>
          <div id="annanDecisionFeedback" hidden style="margin-top:12px;padding:11px;border-radius:12px;background:rgba(247,235,209,.08);color:#F7EBD1;font-size:13px;line-height:1.5"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px"><span id="annanDecisionScore" style="font-size:12px;color:#D8C59F">Decisões: 0</span><button type="button" id="annanDecisionNext" disabled style="min-height:40px;padding:0 14px;border:0;border-radius:10px;background:#D8C59F;color:#202A24;font-weight:900;cursor:pointer">Próxima decisão</button></div>
        </div>
      </div>`);
    (function(){
      var scenarios=[
        {q:'As vendas caíram 15% este mês. Você tem pouco dinheiro para reagir. O que faz primeiro?',a:['Cortar tudo imediatamente','Analisar onde a queda aconteceu e testar uma oferta pequena','Aumentar preços sem analisar','Esperar o próximo mês'],ok:1,e:'Primeiro descubra a causa e faça um teste pequeno. Estratégia reduz risco e cria informação.'},
        {q:'Um concorrente baixou o preço. Qual é a resposta mais estratégica?',a:['Copiar o preço imediatamente','Atacar o concorrente nas redes','Comparar valor, custos e posicionamento antes de decidir','Dar desconto máximo a todos'],ok:2,e:'Preço é apenas uma variável. Conhecer custos, valor percebido e posição evita uma guerra de preços.'},
        {q:'Você tem duas oportunidades: uma dá lucro rápido; outra cria clientes recorrentes. O que deve avaliar?',a:['Só o lucro de hoje','Valor ao longo do tempo e risco de cada opção','Escolher a mais difícil','Escolher por impulso'],ok:1,e:'Uma decisão estratégica compara retorno, recorrência, risco e recursos disponíveis.'},
        {q:'Sua equipa tem três tarefas urgentes e recursos para apenas uma. O melhor método é:',a:['Escolher a mais fácil','Fazer todas ao mesmo tempo','Priorizar impacto, urgência e dependências','Escolher a que chegou primeiro'],ok:2,e:'Priorizar impacto e dependências evita gastar recursos onde o resultado é menor.'},
        {q:'Um cliente pede uma grande alteração sem pagar mais. O que fazer?',a:['Aceitar sempre','Recusar sem conversar','Avaliar custo, valor para o cliente e negociar uma solução','Ignorar o pedido'],ok:2,e:'Negociar com base em custo e valor preserva a relação sem destruir a margem.'}
      ];
      var state={i:0,score:0,answered:false};
      var qel=el.querySelector('#annanDecisionScenario'),cel=el.querySelector('#annanDecisionChoices'),fel=el.querySelector('#annanDecisionFeedback'),sel=el.querySelector('#annanDecisionScore'),nel=el.querySelector('#annanDecisionNext');
      if(!qel||!cel)return;
      function render(){var x=scenarios[state.i%scenarios.length];state.answered=false;fel.hidden=true;nel.disabled=true;qel.textContent=x.q;cel.innerHTML='';x.a.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='min-height:44px;padding:10px 12px;border:1px solid rgba(247,235,209,.22);border-radius:11px;background:rgba(247,235,209,.06);color:#F7EBD1;text-align:left;font-weight:700;cursor:pointer';b.addEventListener('click',function(){if(state.answered)return;state.answered=true;if(i===x.ok)state.score++;sel.textContent='Decisões: '+state.score+' / '+(state.i+1);fel.textContent=(i===x.ok?'✓ Boa decisão. ':'→ Melhor alternativa: ')+x.e;fel.hidden=false;nel.disabled=false;Array.from(cel.children).forEach(function(v,j){v.disabled=true;v.style.opacity=j===x.ok?'1':'.65';});});cel.appendChild(b);});sel.textContent='Decisões: '+state.score+' / '+state.i;}
      nel.addEventListener('click',function(){state.i++;render();});render();
    })();
    start(el);
  }
  function esc(s){return String(s).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function shuffle(a,r){for(var i=a.length-1;i>0;i--){var j=Math.floor(r()* (i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function rng(seed){var x=(seed>>>0)||1;return function(){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
  function gcd(a,b){while(b){var t=a%b;a=b;b=t;}return Math.abs(a);}
  function unique(arr){var m={},o=[];arr.forEach(function(x){var k=x.id;if(!m[k]){m[k]=1;o.push(x);}});return o;}
  function chessPuzzles(r){
    return shuffle([
      {prompt:'No início da partida, qual jogada ajuda mais a disputar o centro?',moves:['1. e4','1. a4','1. h4','1. Rh3'],answer:0,why:'e4 ocupa o centro e abre linhas para o desenvolvimento. O princípio é criar opções, não atacar por impulso.',pieces:{'e2':'♙','d2':'♙','f2':'♙','g2':'♙','h2':'♙','a2':'♙','b2':'♙','c2':'♙','e7':'♟','d7':'♟','f7':'♟','g7':'♟','h7':'♟','a7':'♟','b7':'♟','c7':'♟','a1':'♖','h1':'♖','c1':'♗','f1':'♗','b1':'♘','g1':'♘','d1':'♕','e1':'♔','a8':'♜','h8':'♜','c8':'♝','f8':'♝','b8':'♞','g8':'♞','d8':'♛','e8':'♚'}},
      {prompt:'Depois de 1.e4 e5, qual desenvolvimento é mais natural?',moves:['2. Nf3','2. Rh3','2. a4','2. Qh5'],answer:0,why:'Nf3 desenvolve uma peça, controla o centro e prepara decisões futuras. Desenvolver antes de procurar ataques prematuros é uma base sólida.',pieces:{'e4':'♙','e5':'♟','d2':'♙','f2':'♙','g2':'♙','h2':'♙','a2':'♙','b2':'♙','c2':'♙','d7':'♟','f7':'♟','g7':'♟','h7':'♟','a7':'♟','b7':'♟','c7':'♟','a1':'♖','h1':'♖','c1':'♗','f1':'♗','b1':'♘','g1':'♘','d1':'♕','e1':'♔','a8':'♜','h8':'♜','c8':'♝','f8':'♝','b8':'♞','g8':'♞','d8':'♛','e8':'♚'}},
      {prompt:'O rei está no centro e já é possível rocar. Qual ideia deve ser priorizada?',moves:['3. O-O','3. h3','3. a3','3. Qg4'],answer:0,why:'O roque melhora a segurança do rei e liga as torres. Segurança primeiro, ataque depois.',pieces:{'e1':'♔','h1':'♖','a1':'♖','f1':'♗','c1':'♗','g1':'♘','b1':'♘','d1':'♕','e2':'♙','d2':'♙','f2':'♙','g2':'♙','h2':'♙','a2':'♙','b2':'♙','c2':'♙','e8':'♚','a8':'♜','h8':'♜','d8':'♛','c8':'♝','f8':'♝','b8':'♞','g8':'♞','a7':'♟','b7':'♟','c7':'♟','d7':'♟','f7':'♟','g7':'♟','h7':'♟'}},
      {prompt:'Tem duas capturas possíveis. O que deve verificar antes de jogar?',moves:['Se a peça fica segura depois da captura','Capturar sempre a peça de maior valor','Jogar imediatamente para ganhar tempo','Ignorar a posição do rei'],answer:0,why:'A melhor decisão considera a consequência da jogada. Verifique a resposta do adversário antes de assumir que ganhou material.',pieces:{'e4':'♙','d5':'♟','c3':'♘','f6':'♞','g2':'♙','g7':'♟','e1':'♔','e8':'♚','a1':'♖','h1':'♖','a8':'♜','h8':'♜','d1':'♕','d8':'♛','c1':'♗','f1':'♗','c8':'♝','f8':'♝'}},
      {prompt:'Quando não encontra uma jogada clara, qual método é mais útil?',moves:['Avaliar ameaças, candidatos e consequências','Jogar a primeira opção que aparece','Mudar de plano sem analisar','Acelerar para não perder tempo'],answer:0,why:'Criar candidatos e comparar consequências reduz decisões impulsivas. O treino serve para transformar este processo em hábito.',pieces:{'e1':'♔','g1':'♘','f1':'♗','d1':'♕','a1':'♖','h1':'♖','e8':'♚','g8':'♞','f8':'♝','d8':'♛','a8':'♜','h8':'♜','e4':'♙','d4':'♙','c3':'♘','f3':'♗','e5':'♟','d5':'♟','c6':'♞','f6':'♝'}}
    ],r);
  }
  function makePool(seed){
    var r=rng(seed), q=[];
    function add(type,text,opts,answer,explain){q.push({id:type+'-'+text+'-'+opts.join('|'),type:type,text:text,opts:opts,answer:answer,explain:explain});}
    for(var n=0;n<160;n++){
      var a=2+Math.floor(r()*28), d=1+Math.floor(r()*9), len=4+Math.floor(r()*3), vals=[],i;
      for(i=0;i<len;i++) vals.push(a+i*d);
      var miss=1+Math.floor(r()*(len-2)), correct=String(vals[miss]); var shown=vals.slice();shown[miss]='?';
      var opts=shuffle([correct,String(Number(correct)+d),String(Number(correct)-d),String(Number(correct)+2*d)],r);
      add('sequencia',`Qual número completa a sequência ${shown.join(', ')}?`,opts,opts.indexOf(correct),'A sequência aumenta sempre de '+d+'.');
    }
    for(n=0;n<140;n++){
      var x=3+Math.floor(r()*25), y=2+Math.floor(r()*14), op=n%3, ans=op===0?x*y:op===1?x+y:x*y+y;
      var text=op===0?`Se ${x} caixas têm ${y} itens cada, quantos itens existem?`:op===1?`Quanto é ${x} + ${y}?`:`Se cada grupo tem ${x} itens e há ${y} grupos, acrescentando ${y} itens, qual o total?`;
      var os=shuffle([String(ans),String(ans+2),String(Math.max(0,ans-2)),String(ans+y)],r);
      add('numerico',text,os,os.indexOf(String(ans)),'Calcule a operação apresentada e confira as unidades.');
    }
    var words=[['maçã','banana','laranja','cadeira'],['azul','verde','amarelo','janela'],['cão','gato','cavalo','martelo'],['segunda','terça','quarta','janeiro'],['ferro','cobre','ouro','papel']];
    words.forEach(function(set){var odd=set[3];add('classificacao',`Qual palavra pertence a uma categoria diferente: ${set.join(', ')}?`,shuffle(set.slice(),r),set.indexOf(odd),'Três itens pertencem à mesma categoria; um não.');});
    for(n=0;n<80;n++){var base=['ABC','CDE','EFG','GHI','JKL','LMN','NOP','PQR'][Math.floor(r()*8)], idx=Math.floor(r()*3), letters=base.split(''), target=letters[idx]; letters[idx]='?';var choices=shuffle([target,String.fromCharCode(target.charCodeAt(0)+1),String.fromCharCode(target.charCodeAt(0)-1),String.fromCharCode(target.charCodeAt(0)+2)],r);add('atencao',`Complete a sequência de letras: ${letters.join(' ')}.`,choices,choices.indexOf(target),'Cada letra avança uma posição no alfabeto.');}
    for(n=0;n<90;n++){var p=2+Math.floor(r()*8), t=2+Math.floor(r()*6), total=p+t, correct=p>t?'A maioria escolheu A':'A maioria escolheu B';var opts=shuffle(['A maioria escolheu A','A maioria escolheu B','As duas opções empataram','Não é possível saber'],r);add('logica',`Num grupo, ${p} pessoas escolhem A e ${t} escolhem B. Qual conclusão é correcta?`,opts,opts.indexOf(correct),'Compare directamente as duas quantidades.');}
    var profiles=[['Quando recebe uma tarefa nova, você prefere:',['começar logo e ajustar no caminho','analisar antes e depois começar','pedir exemplos primeiro','dividir em pequenas etapas']],['Sob pressão de tempo, você tende a:',['priorizar o essencial','rever tudo duas vezes','pedir mais tempo','seguir a primeira ideia']],['Num trabalho de equipa, você costuma:',['organizar prioridades','gerar ideias','verificar detalhes','facilitar acordos']]];
    profiles.forEach(function(p){var os=p[1].slice();add('perfil',p[0],os,0,'Não há resposta certa: a escolha descreve uma preferência de comportamento.');});
    for(n=0;n<110;n++){var good=['verificar os dados antes de decidir','dividir o problema em etapas','comparar duas alternativas','testar uma solução pequena primeiro'][Math.floor(r()*4)];var os=shuffle([good,'escolher ao acaso','ignorar os dados','fazer tudo de uma vez'],r);add('desempenho',`Você tem pouco tempo e uma decisão importante. Qual atitude tende a reduzir erros?`,os,os.indexOf(good),'Estruturar a decisão e verificar informação relevante tende a reduzir erros.');}
    for(n=0;n<80;n++){var red=2+Math.floor(r()*7), blue=1+Math.floor(r()*6), bag=red+blue, goodp=`${red}/${bag}`;var os=shuffle([goodp,`${blue}/${bag}`,`${red}/${bag-1}`,`${blue}/${bag+1}`],r);add('probabilidade',`Uma caixa tem ${red} peças vermelhas e ${blue} azuis. Qual é a probabilidade de tirar uma vermelha numa escolha?`,os,os.indexOf(goodp),'Probabilidade = casos favoráveis ÷ casos possíveis.');}
    for(n=0;n<80;n++){var s=1+Math.floor(r()*6), mult=2+Math.floor(r()*4), ans=s*mult;var os=shuffle([String(ans),String(ans+s),String(ans-mult),String(ans+mult)],r);add('memoria',`Memorize ${s} × ${mult}. Sem calcular com pressa: qual é o resultado?`,os,os.indexOf(String(ans)),'Multiplique o primeiro número pelo segundo.');}
    for(n=0;n<80;n++){var a1=1+Math.floor(r()*9), b1=1+Math.floor(r()*9), c1=1+Math.floor(r()*9), good=a1+b1+c1;var os=shuffle([String(good),String(good+1),String(good-1),String(a1*b1+c1)],r);add('velocidade',`Sem perder atenção: ${a1} + ${b1} + ${c1} = ?`,os,os.indexOf(String(good)),'Some os três valores na ordem apresentada.');}
    for(n=0;n<80;n++){var statements=[['Todos os livros são objetos. Este item é um livro.','Este item é um objeto.'],['Alguns estudantes treinam xadrez. Ana é estudante.','Não é possível concluir que Ana treina xadrez.'],['Se chover, a rua pode ficar molhada. Choveu.','A rua pode ficar molhada.']];var z=statements[n%statements.length], os=shuffle([z[1],'A conclusão é necessariamente falsa.','Não há relação possível.','O contrário é sempre verdadeiro.'],r);add('deducao',z[0]+' Qual conclusão é mais adequada?',os,os.indexOf(z[1]),'A conclusão deve respeitar exactamente as informações dadas, sem acrescentar suposições.');}

    /* Tipos observados no teste de referência: percentagens/concentração,
       séries figurativas/rotação e problemas de proporção. */
    for(n=0;n<90;n++){
      var basePct=20+Math.floor(r()*30), liters1=20+Math.floor(r()*60), liters2=60+Math.floor(r()*100);
      var pct2=basePct+10+Math.floor(r()*25);
      var totalLiters=liters1+liters2, exact=(liters1*basePct+liters2*pct2)/totalLiters;
      var correctPct=(Math.round(exact*100)/100).toFixed(2).replace('.',',')+'%';
      var pctOpts=shuffle([correctPct,
        (Math.round((exact+5)*100)/100).toFixed(2).replace('.',',')+'%',
        (Math.round((exact-5)*100)/100).toFixed(2).replace('.',',')+'%',
        (Math.round((basePct+pct2)/2*100)/100).toFixed(2).replace('.',',')+'%'],r);
      add('percentagem',`Misturam-se ${liters1} litros de solução a ${basePct}% com ${liters2} litros a ${pct2}%. Qual é a concentração final?`,pctOpts,pctOpts.indexOf(correctPct),'Calcule a quantidade de matéria ativa de cada solução e divida pelo volume total.');
    }
    for(n=0;n<80;n++){
      var total=4+Math.floor(r()*5), known=1+Math.floor(r()*(total-1)), unit=2+Math.floor(r()*6);
      var target=unit*total, knownVal=unit*known, missing=target-knownVal;
      var propOpts=shuffle([String(missing),String(missing+unit),String(Math.max(1,missing-unit)),String(missing+knownVal)],r);
      add('proporcao',`Se ${known} unidades correspondem a ${knownVal}, quantas correspondem a ${total} unidades?`,propOpts,propOpts.indexOf(String(missing)),'Determine primeiro o valor de uma unidade e depois multiplique pela quantidade pedida.');
    }
    var rotations=[
      ['▲','▶','▼','◀'],['◀','▲','▶','▼'],['●○','○●','●○','○●'],['└','┌','┐','┘']
    ];
    for(n=0;n<80;n++){
      var seq=rotations[n%rotations.length].slice(), missingIndex=1+Math.floor(r()*2);
      var shown=seq.slice(); var correctFig=shown[missingIndex]; shown[missingIndex]='?';
      var expected=(missingIndex+1)%seq.length;
      var correctRot=seq[expected];
      var rotOpts=shuffle([correctRot,seq[(expected+1)%seq.length],seq[(expected+3)%seq.length],seq[(expected+2)%seq.length]],r);
      add('serie-rotacao',`Complete a série de figuras por rotação: ${shown.join('  ')}`,rotOpts,rotOpts.indexOf(correctRot),'A figura gira uma posição de cada vez no mesmo sentido.');
    }
    return unique(q);
  }
  function start(root){
    var seed=Number(localStorage.getItem('annan_psico_seed')||0)+1;localStorage.setItem('annan_psico_seed',String(seed));
    var pool=makePool(seed*2654435761>>>0), used=[];try{used=JSON.parse(localStorage.getItem('annan_psico_seen')||'[]');}catch(_e){used=[];}var seen=new Set(used);pool=pool.filter(function(x){return !seen.has(x.id);});if(pool.length<10){localStorage.removeItem('annan_psico_seen');seen.clear();pool=makePool(seed*2654435761>>>0);}
    pool=shuffle(pool,rng((seed^0x9e3779b9)>>>0));var round=pool.slice(0,10), index=0, selected=null, correct=0, errors=0, types={};
    var qEl=root.querySelector('#annanQuestion'), cEl=root.querySelector('#annanChoices'), pEl=root.querySelector('#annanProgress'), tEl=root.querySelector('#annanType'), timerEl=root.querySelector('#annanTimer'), timeNote=root.querySelector('#annanTimeNote'), bar=root.querySelector('#annanBar'), adv=root.querySelector('#annanAdvance'), feed=root.querySelector('#annanFeedback'), res=root.querySelector('#annanResults'), learn=root.querySelector('#annanLearn'), learnBtn=root.querySelector('#annanLearnBtn');
    var chessBoard=root.querySelector('#annanChessBoard'), chessPrompt=root.querySelector('#annanChessPrompt'), chessMoves=root.querySelector('#annanChessMoves'), chessFeedback=root.querySelector('#annanChessFeedback'), chessNext=root.querySelector('#annanChessNext'), chessScore=root.querySelector('#annanChessScore'), chessAdvice=root.querySelector('#annanChessAdvice'), chessCourse=root.querySelector('#annanChessCourse'), chessCourseBtn=root.querySelector('#annanChessCourseBtn'), chessCoach=root.querySelector('#annanChessCoach');
    var questionTimes=[150,137,123,110,97,83,70,57,43,30], timerId=null, deadline=0, answered=false;
    var chessRound=chessPuzzles(rng((seed*1103515245+12345)>>>0)), chessIndex=0, chessCorrect=0, chessAnswered=false;
    function formatTime(sec){sec=Math.max(0,Math.ceil(sec));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
    function stopQuestionTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
    function submitCurrent(){if(answered)return;answered=true;stopQuestionTimer();if(selected===null){selected=-1;}var item=round[index];var is=selected===item.answer;types[item.type]=(types[item.type]||0)+(is?1:0);if(is)correct++;else errors++;seen.add(item.id);localStorage.setItem('annan_psico_seen',JSON.stringify(Array.from(seen).slice(-1500)));index++;if(index<10){render();if(errors>=3)learn.hidden=false;}else finish();}
    function render(){stopQuestionTimer();var item=round[index], limit=questionTimes[index];selected=null;answered=false;adv.disabled=true;feed.hidden=true;pEl.textContent=`Pergunta ${index+1} de 10`;tEl.textContent=({percentagem:'Percentagens',proporcao:'Proporções', 'serie-rotacao':'Série figurativa',sequencia:'Sequência numérica',numerico:'Cálculo',classificacao:'Classificação',atencao:'Atenção',logica:'Lógica',perfil:'Perfil',desempenho:'Tomada de decisão',probabilidade:'Probabilidade',memoria:'Memória',velocidade:'Velocidade',deducao:'Dedução'}[item.type]||item.type);bar.style.width=(index*10)+'%';qEl.textContent=item.text;cEl.innerHTML='';timeNote.textContent='Tempo desta questão: '+formatTime(limit).replace(':',' min ')+' s';deadline=Date.now()+limit*1000;timerEl.textContent=formatTime(limit);item.opts.forEach(function(o,i){var b=document.createElement('button');b.type='button';b.className='pch-choice';b.textContent=o;b.addEventListener('click',function(){if(answered)return;cEl.querySelectorAll('.pch-choice').forEach(function(x){x.classList.remove('selecionada');});b.classList.add('selecionada');selected=i;adv.disabled=false;});cEl.appendChild(b);});timerId=setInterval(function(){var left=Math.max(0,(deadline-Date.now())/1000);timerEl.textContent=formatTime(left);if(left<=0){submitCurrent();}},250);}
    adv.addEventListener('click',function(){if(selected===null || answered)return;submitCurrent();});
    /* Jogo do contador: cronómetro independente com meta configurável em minutos. */
    (function(){
      var counter=root.querySelector('#annanCounterDisplay'), input=root.querySelector('#annanCounterMinutes'), startBtn=root.querySelector('#annanCounterStart'), resetBtn=root.querySelector('#annanCounterReset'), status=root.querySelector('#annanCounterStatus'), coach=root.querySelector('#annanCounterCoach'), presets=root.querySelectorAll('.annan-counter-preset');
      var counterId=null,counterStart=0,counterTarget=0;
      function fmt(ms){var s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
      function paint(ms){var pct=counterTarget?Math.min(100,(ms/counterTarget)*100):0;counter.parentElement.parentElement.style.setProperty('--counter-progress',pct+'%');counter.textContent=fmt(ms);}
      function reset(){if(counterId)clearInterval(counterId);counterId=null;counterStart=0;counterTarget=0;paint(0);status.textContent='Pronto. A prática começa quando iniciar.';coach.textContent='Orientador: não procure velocidade; procure consistência. Quem pratica reconhece melhor o próprio ritmo.';startBtn.disabled=false;}
      presets.forEach(function(btn){btn.addEventListener('click',function(){if(counterId)return;input.value=btn.dataset.min;status.textContent='Meta definida para '+btn.dataset.min+' minuto(s).';});});
      startBtn.addEventListener('click',function(){
        var minutes=Number(input.value);
        if(!isFinite(minutes)||minutes<=0){status.textContent='Indique um número de minutos maior que zero.';input.focus();return;}
        if(counterId)clearInterval(counterId);
        counterStart=Date.now();counterTarget=minutes*60000;paint(0);startBtn.disabled=true;status.textContent='Cronómetro em andamento…';coach.textContent='Orientador: mantenha a atenção no ritmo. A constância é uma habilidade treinável.';
        counterId=setInterval(function(){var elapsed=Date.now()-counterStart;paint(elapsed);if(elapsed>=counterTarget){clearInterval(counterId);counterId=null;paint(counterTarget);status.textContent='Meta atingida — excelente. Reinicie para treinar novamente.';coach.textContent='Orientador: repetir o exercício ajuda a tornar a percepção do tempo mais estável e consciente.';startBtn.disabled=false;}},100);
      });
      resetBtn.addEventListener('click',reset);
    }());
    (function(){
      function renderBoard(p){
        chessBoard.innerHTML='';
        var files=['a','b','c','d','e','f','g','h'];
        for(var row=8;row>=1;row--){for(var fi=0;fi<8;fi++){var sq=files[fi]+row,cell=document.createElement('div');cell.textContent=p.pieces[sq]||'';cell.setAttribute('data-square',sq);cell.style.cssText='display:flex;align-items:center;justify-content:center;font-size:clamp(23px,6vw,40px);line-height:1;aspect-ratio:1;'+(((row+fi)%2===0)?'background:#E8D8B7;color:#202A24;':'background:#6F776A;color:#F7EBD1;');chessBoard.appendChild(cell);}}
      }
      function showPuzzle(){
        var p=chessRound[chessIndex];chessAnswered=false;chessPrompt.textContent=p.prompt;chessFeedback.textContent='Orientador: compare as opções antes de escolher. Pergunte: o que melhora a posição depois desta jogada?';chessNext.style.display='none';chessScore.textContent=chessCorrect+'/'+chessIndex;chessCoach.textContent='Jogada '+(chessIndex+1)+' de '+chessRound.length+' · pense antes de mover.';renderBoard(p);chessMoves.innerHTML='';
        p.moves.forEach(function(move,i){var b=document.createElement('button');b.type='button';b.textContent=move;b.style.cssText='min-height:42px;padding:0 12px;border:1px solid #CBBEAA;border-radius:9px;background:#fffaf0;color:#40392F;font-weight:800;text-align:left;cursor:pointer';b.addEventListener('click',function(){if(chessAnswered)return;chessAnswered=true;var ok=i===p.answer;if(ok)chessCorrect++;chessScore.textContent=chessCorrect+'/'+(chessIndex+1);b.style.background=ok?'#DDE8D8':'#F1D9D4';b.style.borderColor=ok?'#78946E':'#B96A5B';chessMoves.querySelectorAll('button').forEach(function(x){x.disabled=true;});chessFeedback.innerHTML=ok?'<strong>Boa leitura.</strong> '+esc(p.why):'<strong>Boa tentativa.</strong> '+esc(p.why)+' Use o erro como informação: a prática serve para reconhecer o padrão na próxima vez.';chessNext.style.display='inline-flex';if(chessIndex===chessRound.length-1){chessNext.textContent='Ver desempenho';} });chessMoves.appendChild(b);});
      }
      chessNext.addEventListener('click',function(){if(!chessAnswered)return;if(chessIndex<chessRound.length-1){chessIndex++;showPuzzle();return;}var pct=Math.round(chessCorrect/chessRound.length*100);chessAdvice.textContent='Desempenho: '+chessCorrect+'/'+chessRound.length+' ('+pct+'%). '+(pct>=60?'Continue a praticar: consistência nasce da repetição consciente.':'Este resultado indica uma área boa para treino. Um curso estruturado pode acelerar a aprendizagem com exercícios progressivos, feedback e estratégia.');chessCourse.hidden=pct>=60;chessNext.style.display='none';if(pct<60){chessCourseBtn.onclick=function(){location.href='/cursos?aprender=1&tema=xadrez%20e%20estrategia';};}});
      showPuzzle();
    }());
    learnBtn.addEventListener('click',function(){var topic=Object.keys(types).sort(function(a,b){return types[a]-types[b];})[0]||'raciocínio';try{if(typeof window.irParaAprender==='function')window.irParaAprender('Quero uma aula curta para melhorar '+topic+' em testes e desafios psicotécnicos.');else location.href='/cursos?aprender=1&tema='+encodeURIComponent(topic);}catch(_e){location.href='/cursos?aprender=1&tema='+encodeURIComponent(topic);}});
    function finish(){stopQuestionTimer();bar.style.width='100%';pEl.textContent='Ronda concluída — 10 de 10';qEl.textContent='Ronda concluída';cEl.innerHTML='';adv.disabled=true;feed.hidden=true;res.hidden=false;var pct=Math.round(correct*10);var strengths=Object.keys(types).sort(function(a,b){return types[b]-types[a];}).slice(0,2);var weak=Object.keys(types).sort(function(a,b){return types[a]-types[b];})[0]||'raciocínio';var labels={percentagem:'percentagens',proporcao:'proporções','serie-rotacao':'séries figurativas',sequencia:'sequências',numerico:'cálculo',classificacao:'classificação',atencao:'atenção',logica:'lógica',perfil:'autoconhecimento',desempenho:'tomada de decisão',probabilidade:'probabilidade',memoria:'memória',velocidade:'velocidade',deducao:'dedução'};var weakLabel=labels[weak]||weak;var recommendation=pct<70?`<div style="margin-top:12px;padding:14px;border-radius:11px;background:#202A24;color:#F7EBD1"><strong>ANNAN identificou uma área para praticar: ${esc(weakLabel)}.</strong><p style="margin:7px 0;color:#E6DDCB;font-size:13px;line-height:1.55">Não é um diagnóstico. É um sinal de treino. Um curso estruturado pode dar exercícios progressivos, explicações, repetição e feedback — vantagens práticas para ganhar confiança e responder com mais clareza sob pressão.</p><button type="button" id="annanPsychCourseBtn" style="min-height:42px;padding:0 15px;border:0;border-radius:10px;background:#A43D2F;color:#fff;font-weight:900;cursor:pointer">Treinar ${esc(weakLabel)}</button></div>`:'<div style="margin-top:12px;padding:12px;border-left:3px solid #78946E;background:#F1F5ED;color:#43513D;font-size:13px;line-height:1.5"><strong>Boa base.</strong> Continue a praticar para transformar acertos em consistência. Preparação reduz a surpresa e aumenta a confiança na execução.</div>';res.innerHTML=`<strong>${correct}/10 acertos (${pct}%)</strong><p style="margin:8px 0">As explicações aparecem agora. O resultado é apenas treino e não constitui diagnóstico psicológico.</p><p style="margin:8px 0"><b>Pontos fortes nesta ronda:</b> ${esc(strengths.map(function(x){return labels[x]||x;}).join(', ')||'diversos')}</p>`+recommendation+round.map(function(x,i){return `<div class="pch-review"><details><summary>${i+1}. ${esc(labels[x.type]||x.type)} — ver lógica</summary><p>${esc(x.explain)}</p></details></div>`;}).join('');var note=document.createElement('p');note.style.cssText='margin:12px 0 0;color:#55657C;font-size:12px';note.textContent='Nova ronda: o motor muda os números, estruturas, contextos e tipos para evitar repetições.';res.appendChild(note);var psychBtn=root.querySelector('#annanPsychCourseBtn');if(psychBtn)psychBtn.onclick=function(){location.href='/cursos?aprender=1&tema='+encodeURIComponent(weakLabel);};}
    render();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  /* Quando a página inicial é desenhada mais tarde, liga o motor uma vez. Com travão: no máximo 20 ligações por visita,
     para que um erro futuro nunca volte a congelar a página num ciclo infinito. */
  var ligacoes=0;
  new MutationObserver(function(){
    if(ligacoes>=20 || location.pathname!=='/cursos') return;
    if(document.querySelector('.pch-challenges') && !document.querySelector('.pch-challenges[data-psico-engine="v2"]')){ ligacoes++; init(); }
  }).observe(document.documentElement,{childList:true,subtree:true});
})();

/* PLACURSO_PHASE2_PROGRESSION */

/* PLACURSO_PHASE2_PROGRESSION */
(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    if(!hub || hub.dataset.phase2==='1') return;
    hub.dataset.phase2='1';
    var KEY='placurso_phase2_progress_v2';
    var empty=function(){return {level:1,xp:0,plays:0,correct:0,totalTime:0,areas:{mente:{plays:0,correct:0},foco:{plays:0,correct:0},estrategia:{plays:0,correct:0}}};};
    var state=empty();
    try{state=Object.assign(state,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
    state.areas=Object.assign(empty().areas,state.areas||{});
    function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
    function levelForXP(x){return x>=300?4:x>=180?3:x>=80?2:1;}
    function levelName(l){return l===1?'Explorador':l===2?'Praticante':l===3?'Desafiador':'Mestre';}
    function nextXP(l){return l===1?80:l===2?180:l===3?300:300;}
    function areaScore(k){var v=state.areas[k];return v.plays?v.correct/v.plays:0;}
    function bestArea(){var keys=['mente','foco','estrategia'],best=keys[0];keys.forEach(function(k){if(areaScore(k)>areaScore(best))best=k;});return best;}
    function weakArea(){var keys=['mente','foco','estrategia'],played=keys.filter(function(k){return state.areas[k].plays>0;});if(!played.length)return 'mente';return played.sort(function(a,b){return areaScore(a)-areaScore(b);})[0];}
    function render(){
      state.level=levelForXP(state.xp);
      var old=hub.querySelector('#annanPhase2Progress'); if(old) old.remove();
      var card=document.createElement('section'); card.id='annanPhase2Progress'; card.className='pch-phase2-progress';
      var current=state.level===1?0:state.level===2?80:state.level===3?180:300;
      var target=nextXP(state.level);
      var pct=state.level===4?100:Math.max(0,Math.min(100,Math.round(((state.xp-current)/Math.max(1,target-current))*100)));
      var label=levelName(state.level), best=bestArea(), weak=weakArea();
      var names=['Explorador','Praticante','Desafiador','Mestre'];
      var steps=names.map(function(n,i){var lv=i+1,active=lv===state.level,done=lv<state.level;return '<span class="pch-p2-step '+(active?'active ':'')+(done?'done':'')+'"><b>N'+lv+'</b><small>'+n+'</small></span>';}).join('');
      card.innerHTML='<div class="pch-p2-kicker">ANNAN · FASE 2 · MOTOR DE EVOLUÇÃO</div><div class="pch-p2-head"><div><h3>Nível '+state.level+' · '+label+'</h3><p>O jogo agora regista a tua experiência e usa o histórico para orientar o próximo desafio.</p></div><strong class="pch-p2-xp">'+state.xp+' XP</strong></div><div class="pch-p2-progress-track"><span style="width:'+pct+'%"></span></div><div class="pch-p2-next">'+(state.level<4?(target-state.xp)+' XP para desbloquear o Nível '+(state.level+1):'Todos os níveis principais desbloqueados')+'</div><div class="pch-p2-map">'+steps+'</div><div class="pch-p2-stats"><div><b>'+state.plays+'</b><small>Partidas</small></div><div><b>'+state.correct+'</b><small>Acertos</small></div><div><b>'+Math.round(state.totalTime)+'s</b><small>Tempo</small></div><div><b>'+best+'</b><small>Melhor área</small></div></div><div class="pch-p2-annan">ANNAN → <b>Próximo foco: '+weak+'</b>. Repetir com variação transforma tentativa em experiência.</div>';
      var css=document.getElementById('pchPhase2CSS');
      if(!css){css=document.createElement('style');css.id='pchPhase2CSS';css.textContent='.pch-phase2-progress{margin:14px 0;padding:16px;border:2px solid #A43D2F;border-radius:20px;background:linear-gradient(180deg,#fffdf8,#f6efe3);box-shadow:0 10px 26px rgba(58,45,24,.09)}.pch-p2-kicker{font-size:10px;font-weight:950;letter-spacing:1.3px;color:#A43D2F}.pch-p2-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-top:5px}.pch-p2-head h3{margin:0;font-size:21px}.pch-p2-head p{margin:5px 0 0;color:#756D60;font-size:11px;line-height:1.45;max-width:600px}.pch-p2-xp{font-size:20px;white-space:nowrap}.pch-p2-progress-track{height:10px;margin:13px 0 4px;border-radius:99px;background:#e6dccb;overflow:hidden}.pch-p2-progress-track span{display:block;height:100%;border-radius:99px;background:#A43D2F;transition:width .3s ease}.pch-p2-next{font-size:10px;font-weight:800;color:#756D60}.pch-p2-map{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:13px 0}.pch-p2-step{padding:7px 5px;border-radius:10px;background:#eee6d6;text-align:center;opacity:.55}.pch-p2-step b,.pch-p2-step small{display:block}.pch-p2-step b{font-size:10px}.pch-p2-step small{font-size:8px;margin-top:2px}.pch-p2-step.active{opacity:1;background:#A43D2F;color:white}.pch-p2-step.done{opacity:1}.pch-p2-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.pch-p2-stats div{padding:8px;border-radius:10px;background:white;text-align:center}.pch-p2-stats b,.pch-p2-stats small{display:block}.pch-p2-stats b{font-size:13px}.pch-p2-stats small{font-size:8px;color:#756D60;margin-top:2px}.pch-p2-annan{margin-top:10px;padding:9px;border-radius:11px;background:#202A24;color:#F7EBD1;font-size:10px;line-height:1.45}.pch-p2-annan b{color:#fff}.pch-phase2-progress~*{}@media(max-width:720px){.pch-phase2-progress{padding:13px}.pch-p2-head{flex-direction:column;gap:5px}.pch-p2-xp{font-size:18px}.pch-p2-map{grid-template-columns:repeat(2,1fr)}.pch-p2-stats{grid-template-columns:repeat(2,1fr)}}';document.head.appendChild(css);}
      var nav=hub.querySelector('.pch-games-nav'); if(nav) nav.after(card); else hub.prepend(card);
    }
    render();
    var startedAt=0,activeKind='mente';
    hub.addEventListener('click',function(ev){
      var micro=ev.target.closest('[data-microgame]');
      if(micro){activeKind=micro.dataset.microgame==='focus'?'foco':micro.dataset.microgame==='decision'?'estrategia':'mente';startedAt=Date.now();return;}
      var answer=ev.target.closest('#annanMicroRunner [data-answer]');
      if(answer && startedAt){
        state.plays++;state.areas[activeKind].plays++;
        var ok=answer.dataset.answer==='0';
        if(ok){state.correct++;state.areas[activeKind].correct++;state.xp+=state.level*10;}else{state.xp+=3;}
        state.totalTime+=Math.max(1,(Date.now()-startedAt)/1000);
        state.level=levelForXP(state.xp); save(); render(); startedAt=0;
      }
    });
    var observer=new MutationObserver(function(){if(hub.querySelector('#annanMicroRunner .pch-runner-result'))render();});observer.observe(hub,{subtree:true,childList:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

/* PLACURSO_PHASE3A_GAMES */

/* PLACURSO_PHASE3A_GAMES */
(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    if(!hub || hub.dataset.phase3a==='1') return;
    hub.dataset.phase3a='1';
    var KEY='placurso_phase3a_games_v1';
    var state={plays:0,xp:0,best:0,by:{memoria:{plays:0,correct:0},reflexo:{plays:0,correct:0},dinheiro:{plays:0,correct:0},negocio:{plays:0,correct:0}}};
    try{state=Object.assign(state,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
    state.by=Object.assign({memoria:{plays:0,correct:0},reflexo:{plays:0,correct:0},dinheiro:{plays:0,correct:0},negocio:{plays:0,correct:0}},state.by||{});
    function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
    var css=document.createElement('style');
    css.textContent='.pch-phase3a{margin:18px 0;padding:16px;border:1px solid #D9C8A7;border-radius:20px;background:#fffdf8}.pch-phase3a-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:12px}.pch-phase3a-head h3{margin:0;font-size:20px}.pch-phase3a-head p{margin:5px 0 0;color:#756D60;font-size:12px;line-height:1.45}.pch-phase3a-badge{padding:6px 9px;border-radius:999px;background:#202A24;color:#F7EBD1;font-size:9px;font-weight:900;white-space:nowrap}.pch-phase3a-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.pch-phase3a-card{border:1px solid #E0D5C2;border-radius:16px;background:#fff;padding:12px;text-align:left;min-height:158px;cursor:pointer}.pch-phase3a-card:active{transform:scale(.99)}.pch-phase3a-icon{font-size:24px}.pch-phase3a-card strong{display:block;margin-top:7px;font-size:13px}.pch-phase3a-card small{display:block;margin-top:5px;color:#756D60;line-height:1.35;font-size:10px}.pch-phase3a-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:9px}.pch-phase3a-tag{padding:4px 6px;border-radius:999px;background:#F1ECE3;font-size:8px;font-weight:900;color:#574E42}.pch-phase3a-panel{display:none;margin-top:12px;padding:14px;border:1px solid #D9C8A7;border-radius:16px;background:#F9F5EC}.pch-phase3a-panel.is-open{display:block}.pch-phase3a-top{display:flex;justify-content:space-between;gap:8px}.pch-phase3a-title{font-weight:900}.pch-phase3a-meta{font-size:10px;color:#756D60}.pch-phase3a-question{margin:14px 0 10px;font-size:18px;font-weight:900;line-height:1.3}.pch-phase3a-options{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pch-phase3a-btn{min-height:48px;border:1px solid #D7CDBD;border-radius:12px;background:#fff;font-weight:900}.pch-phase3a-btn.primary{background:#202A24;color:#fff;border-color:#202A24}.pch-phase3a-result{margin-top:10px;padding:11px;border-radius:12px;background:#EEE6D6;font-size:12px;line-height:1.5}.pch-phase3a-progress{height:7px;background:#E7DFD0;border-radius:99px;overflow:hidden;margin:10px 0}.pch-phase3a-progress span{display:block;height:100%;background:#A43D2F;width:0}.pch-phase3a-summary{margin-top:10px;font-size:10px;color:#756D60}.pch-phase3a-close{margin-top:9px;width:100%}@media(max-width:720px){.pch-phase3a-head{flex-direction:column}.pch-phase3a-grid{grid-template-columns:1fr 1fr}.pch-phase3a-card{min-height:145px}.pch-phase3a-options{grid-template-columns:1fr}}';
    document.head.appendChild(css);

    var section=document.createElement('section');
    section.className='pch-phase3a';
    section.innerHTML='<div class="pch-phase3a-head"><div><span class="pch-games-eyebrow">ANNAN · FASE 3A</span><h3>Experiências que evoluem</h3><p>Quatro motores simples para treinar memória, velocidade, dinheiro e decisões de negócio. Cada nível acrescenta tempo, variáveis e experiência.</p></div><span class="pch-phase3a-badge">4 NOVOS JOGOS</span></div><div class="pch-phase3a-grid"><button class="pch-phase3a-card" data-p3a="memoria"><span class="pch-phase3a-icon">🧠</span><strong>Memória em cadeia</strong><small>Observe a sequência e reconstrua-a.</small><div class="pch-phase3a-tags"><span class="pch-phase3a-tag">MEMÓRIA</span><span class="pch-phase3a-tag">MENTE</span></div></button><button class="pch-phase3a-card" data-p3a="reflexo"><span class="pch-phase3a-icon">⚡</span><strong>Reflexo rápido</strong><small>Responda apenas ao sinal certo.</small><div class="pch-phase3a-tags"><span class="pch-phase3a-tag">REFLEXO</span><span class="pch-phase3a-tag">FOCO</span></div></button><button class="pch-phase3a-card" data-p3a="dinheiro"><span class="pch-phase3a-icon">💰</span><strong>Decisão financeira</strong><small>Escolha entre preço, margem e risco.</small><div class="pch-phase3a-tags"><span class="pch-phase3a-tag">DINHEIRO</span><span class="pch-phase3a-tag">DECISÃO</span></div></button><button class="pch-phase3a-card" data-p3a="negocio"><span class="pch-phase3a-icon">♟</span><strong>Mini negócio</strong><small>Administre recursos e escolha a próxima ação.</small><div class="pch-phase3a-tags"><span class="pch-phase3a-tag">NEGÓCIO</span><span class="pch-phase3a-tag">ESTRATÉGIA</span></div></button></div><div class="pch-phase3a-panel" id="annanPhase3aPanel"></div><div class="pch-phase3a-summary">ANNAN acompanha as tentativas nesta experiência e transforma repetição em prática. Não é diagnóstico psicológico.</div>';
    var anchor=hub.querySelector('#annanMicrogamesPhase1');
    if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(section,anchor.nextSibling); else hub.appendChild(section);

    var panel=section.querySelector('#annanPhase3aPanel'),level=1,round=0,timer=null,startedAt=0,current=null;
    var games={
      memoria:{name:'Memória em cadeia',time:[30,45,60],rounds:[['A sequência é: 3 · 8 · 2. Qual vem primeiro na reconstrução?',['3','8']],['A sequência é: 6 · 1 · 9. Qual é o último?',['9','1']],['A sequência é: 4 · 7 · 5. Qual é o elemento do meio?',['7','4']]]},
      reflexo:{name:'Reflexo rápido',time:[20,30,45],rounds:[['SINAL: responda ao círculo diferente → ● ● ○ ●',['○','●']],['SINAL: responda ao quadrado → ■ ● ● ●',['■','●']],['SINAL: responda ao triângulo → ● ▲ ● ●',['▲','●']]]},
      dinheiro:{name:'Decisão financeira',time:[40,55,70],rounds:[['Venda por 100 e custo 70. Qual é a margem sobre o preço?',['30%','70%']],['Custo 80 e venda 120. Qual é o lucro por unidade?',['40','200']],['Preço 200, custo 150. Se baixares 10 no preço, o lucro fica:',['40','50']]]},
      negocio:{name:'Mini negócio',time:[45,60,75],rounds:[['Tens 3 clientes e pouca capacidade. O melhor primeiro passo é:',['Priorizar pedidos','Aceitar tudo']],['Vendas caíram. Antes de baixar o preço, deves:',['Descobrir a causa','Dar desconto']],['Um produto vende muito mas quase não dá lucro. Deves:',['Rever a margem','Produzir mais']]]}
    };
    function render(kind){
      current=kind;var g=games[kind],r=g.rounds[Math.floor(Math.random()*g.rounds.length)];startedAt=Date.now();panel.classList.add('is-open');panel.innerHTML='<div class="pch-phase3a-top"><span class="pch-phase3a-title">'+g.name+'</span><span class="pch-phase3a-meta">Nível '+level+' · '+(level*10)+' XP</span></div><div class="pch-phase3a-progress"><span style="width:'+Math.min(100,level*33)+'%"></span></div><div class="pch-phase3a-question">'+r[0]+'</div><div class="pch-phase3a-options"><button class="pch-phase3a-btn primary" data-p3-answer="0">'+r[1][0]+'</button><button class="pch-phase3a-btn" data-p3-answer="1">'+r[1][1]+'</button></div><div class="pch-phase3a-meta" style="margin-top:9px">Tempo do nível: '+g.time[level-1]+'s · experiência aumenta a cada nível.</div>';
      clearTimeout(timer);timer=setTimeout(function(){finish(false)},g.time[level-1]*1000);
      panel.querySelectorAll('[data-p3-answer]').forEach(function(b){b.addEventListener('click',function(){finish(b.dataset.p3Answer==='0');});});
    }
    function finish(ok){
      clearTimeout(timer);var elapsed=Math.max(1,(Date.now()-startedAt)/1000),g=games[current],area=state.by[current];state.plays++;area.plays++;if(ok){state.xp+=level*10;state.best=Math.max(state.best,level);area.correct++;}else state.xp+=2;round++;if(ok && level<3)level++;save();
      if(window.dispatchEvent&&typeof CustomEvent==='function'){window.dispatchEvent(new CustomEvent('placurso:progress',{detail:{id:'p3a-'+Date.now()+'-'+state.plays,source:'phase3a',game:current,correct:ok?1:0,total:1,elapsed:Math.round(elapsed)}}));}
      panel.innerHTML='<div class="pch-phase3a-result"><strong>'+(ok?'Acerto. Experiência adquirida.':'Tentativa registada.')+'</strong><br>'+ (ok?'O nível seguinte acrescenta complexidade.':'Revê a regra e tenta novamente; o erro também informa a aprendizagem.')+'<br>ANNAN: nível '+level+' · '+state.xp+' XP · '+Math.round(elapsed)+'s nesta tentativa.</div><button class="pch-phase3a-btn primary pch-phase3a-close" data-p3-replay="1">Continuar</button>';
      panel.querySelector('[data-p3-replay]').addEventListener('click',function(){render(current);});
    }
    section.querySelectorAll('[data-p3a]').forEach(function(card){card.addEventListener('click',function(){level=Math.min(3,Math.max(1,level));render(card.dataset.p3a);});});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

/* PLACURSO_PHASE3B_TRADE_EDUCATION */

/* PLACURSO_PHASE3B_TRADE_EDUCATION */
(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    if(!hub || hub.dataset.tradeEducation==='1') return;
    hub.dataset.tradeEducation='1';
    var css=document.createElement('style');
    css.textContent=`
      .p3b-trade{margin:14px 0;padding:15px;border:1px solid #D8C59F;border-radius:20px;background:#202A24;color:#F7EBD1}
      .p3b-trade-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
      .p3b-trade-kicker{font-size:9px;letter-spacing:1.2px;font-weight:900;color:#D8C59F}
      .p3b-trade h3{margin:5px 0 4px;font-size:19px}
      .p3b-trade p{margin:0;color:#E7DECE;font-size:11px;line-height:1.5;max-width:680px}
      .p3b-trade-path{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
      .p3b-trade-level{border:1px solid #4A544C;border-radius:14px;padding:11px;background:#27322B;color:#F7EBD1;text-align:left;cursor:pointer;min-height:105px}
      .p3b-trade-level:hover{border-color:#D8C59F}
      .p3b-trade-level:focus-visible{outline:3px solid #D8C59F;outline-offset:2px}
      .p3b-trade-level strong{display:block;font-size:12px}
      .p3b-trade-level span{display:block;margin-top:5px;color:#D9D0C0;font-size:9px;line-height:1.45}
      .p3b-trade-level b{display:inline-block;margin-top:8px;font-size:8px;letter-spacing:.5px;color:#D8C59F}
      .p3b-trade-note{margin-top:9px;font-size:9px;color:#BFC8BF}
      .p3b-trade-panel{display:none;margin-top:10px;padding:12px;border-radius:14px;background:#F7F2E9;color:#202A24}
      .p3b-trade-panel.active{display:block}
      .p3b-trade-panel h4{margin:0 0 4px;font-size:14px}
      .p3b-trade-panel p{color:#5F665F;font-size:10px}
      .p3b-trade-topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}
      .p3b-trade-topic{padding:9px;border:1px solid #DDD3C2;border-radius:11px;background:#fff;font-size:9px;line-height:1.4}
      @media(max-width:620px){.p3b-trade-head{display:block}.p3b-trade-path{grid-template-columns:1fr}.p3b-trade-level{min-height:auto}.p3b-trade-topics{grid-template-columns:1fr}}
    `;
    document.head.appendChild(css);
    var section=document.createElement('section');
    section.className='p3b-trade';
    section.setAttribute('aria-label','Formação em criptomoedas por jogos');
    section.innerHTML=`
      <div class="p3b-trade-head"><div><div class="p3b-trade-kicker">💰 DINHEIRO · FORMAÇÃO</div><h3>Queres entrar no mundo das criptomoedas?</h3><p>Aprende antes de operar. Aqui, os conceitos de cripto e trading são ensinados através de desafios, simulações e decisões progressivas — do básico ao avançado.</p></div></div>
      <div class="p3b-trade-path">
        <button type="button" class="p3b-trade-level" data-trade-level="basic"><strong>Nível 1 · Básico</strong><span>Entende o que são ativos, preço, mercado, risco e decisões simples.</span><b>APRENDER JOGANDO</b></button>
        <button type="button" class="p3b-trade-level" data-trade-level="intermediate"><strong>Nível 2 · Intermédio</strong><span>Lê movimentos, compara risco/recompensa e treina gestão de capital.</span><b>DECIDIR MELHOR</b></button>
        <button type="button" class="p3b-trade-level" data-trade-level="advanced"><strong>Nível 3 · Avançado</strong><span>Simula cenários, timing, probabilidades e decisões sob pressão.</span><b>DOMINAR CENÁRIOS</b></button>
      </div>
      <div class="p3b-trade-panel" data-trade-panel="basic"><h4>Básico · Primeira missão</h4><p>Antes de pensar em comprar ou vender, aprende a identificar o que estás realmente a observar.</p><div class="p3b-trade-topics"><div class="p3b-trade-topic"><strong>Mercado</strong><br>O que move o preço?</div><div class="p3b-trade-topic"><strong>Risco</strong><br>Quanto podes perder?</div><div class="p3b-trade-topic"><strong>Ativo</strong><br>O que estás a negociar?</div><div class="p3b-trade-topic"><strong>Decisão</strong><br>Quando esperar é melhor?</div></div></div>
      <div class="p3b-trade-panel" data-trade-panel="intermediate"><h4>Intermédio · Decisão</h4><p>Treina leitura de movimento, probabilidade, risco/recompensa e gestão de capital em cenários simulados.</p><div class="p3b-trade-topics"><div class="p3b-trade-topic"><strong>Movimento</strong><br>Identificar força e correção.</div><div class="p3b-trade-topic"><strong>Probabilidade</strong><br>Trabalhar com cenários, não certezas.</div><div class="p3b-trade-topic"><strong>Capital</strong><br>Dimensionar uma decisão.</div><div class="p3b-trade-topic"><strong>Timing</strong><br>Entrar, esperar ou sair.</div></div></div>
      <div class="p3b-trade-panel" data-trade-panel="advanced"><h4>Avançado · Cenários</h4><p>Simula múltiplas condições de mercado e aprende a escolher uma ação coerente com risco, contexto e objetivo.</p><div class="p3b-trade-topics"><div class="p3b-trade-topic"><strong>Cenários</strong><br>Alta, correção, lateralização.</div><div class="p3b-trade-topic"><strong>Gestão</strong><br>Risco por operação e sequência.</div><div class="p3b-trade-topic"><strong>Estratégia</strong><br>Confluência de sinais.</div><div class="p3b-trade-topic"><strong>Disciplina</strong><br>Executar regras sem improviso.</div></div></div>
      <div class="p3b-trade-note">Formação e simulação educativa. Não é recomendação financeira nem promessa de lucro.</div>`;
    hub.insertBefore(section,hub.firstChild||null);
    section.addEventListener('click',function(e){
      var btn=e.target.closest('[data-trade-level]');
      if(!btn) return;
      section.querySelectorAll('[data-trade-panel]').forEach(function(panel){panel.classList.toggle('active',panel.dataset.tradePanel===btn.dataset.tradeLevel);});
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

/* PLACURSO_CRYPTO_PROGRESS_CORE */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlacursoCryptoProgression = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const LEVELS = ['basic', 'intermediate', 'advanced'];

  function integer(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : fallback;
  }

  function createCryptoState() {
    const levels = {};
    LEVELS.forEach((key) => {
      levels[key] = { attempts: 0, passed: 0, answered: 0, correct: 0 };
    });
    return { version: 2, levels, xp: 0, completed: 0 };
  }

  function sanitizeCryptoState(input) {
    const output = createCryptoState();
    if (!input || typeof input !== 'object') return output;
    output.xp = integer(input.xp);
    output.completed = integer(input.completed);
    LEVELS.forEach((key) => {
      const source = input.levels && input.levels[key];
      if (!source || typeof source !== 'object') return;
      const attempts = integer(source.attempts);
      const answered = integer(source.answered);
      output.levels[key] = {
        attempts,
        passed: Math.min(attempts, integer(source.passed)),
        answered,
        correct: Math.min(answered, integer(source.correct))
      };
    });
    return output;
  }

  function migrateCryptoState(legacyState, version2State) {
    if (version2State && Number(version2State.version) === 2) {
      return sanitizeCryptoState(version2State);
    }
    const migrated = createCryptoState();
    if (legacyState && typeof legacyState === 'object') {
      migrated.xp = integer(legacyState.xp);
      migrated.completed = integer(legacyState.completed);
    }
    return migrated;
  }

  function canStartCryptoLevel(state, level) {
    if (!LEVELS.includes(level)) return false;
    const safe = sanitizeCryptoState(state);
    if (level === 'basic') return true;
    if (level === 'intermediate') return safe.levels.basic.passed >= 2;
    return safe.levels.intermediate.passed >= 2;
  }

  function recordCryptoMission(state, level, score, total) {
    if (!LEVELS.includes(level)) throw new RangeError('Unknown crypto level: ' + level);
    const safe = sanitizeCryptoState(state);
    const totalCount = integer(total);
    if (totalCount < 1) throw new RangeError('Mission must contain at least one question.');
    const scoreCount = Math.min(totalCount, integer(score));
    const missionPassed = scoreCount >= Math.ceil((totalCount * 2) / 3);
    const stats = safe.levels[level];
    stats.attempts += 1;
    stats.answered += totalCount;
    stats.correct += scoreCount;
    if (missionPassed) stats.passed += 1;
    safe.completed += 1;
    safe.xp += missionPassed ? scoreCount + 5 : Math.max(1, Math.floor(scoreCount / 2) + 1);
    return { state: safe, passed: missionPassed };
  }

  return {
    LEVELS,
    createCryptoState,
    sanitizeCryptoState,
    migrateCryptoState,
    canStartCryptoLevel,
    recordCryptoMission
  };
});

/* PLACURSO_PHASE3C_CRYPTO_GAMES */

(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    var trade=hub&&hub.querySelector('.p3b-trade');
    var Progress=window.PlacursoCryptoProgression;
    if(!hub||!trade||!Progress||hub.dataset.cryptoGames==='1') return;
    hub.dataset.cryptoGames='1';
    var KEY='placurso_crypto_learning_v2';
    var LEGACY_KEY='placurso_crypto_learning_v1';
    function read(key){
      try{
        var value=JSON.parse(localStorage.getItem(key)||'null');
        return value&&typeof value==='object'?value:null;
      }catch(e){return null;}
    }
    var state=Progress.migrateCryptoState(read(LEGACY_KEY),read(KEY));
    function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
    persist();
    var levels={
      basic:{name:'Básico',tag:'FUNDAMENTOS',questions:[
        {q:'O preço de um ativo pode subir e descer. Qual é a primeira regra de aprendizagem?',a:['Entender o risco antes da decisão','Comprar sempre que subir','Usar todo o capital'],ok:0,why:'Antes de decidir, identifica o risco e o contexto.'},
        {q:'Se não sabes porque o preço está a mover-se, qual é a decisão mais educativa?',a:['Esperar e observar','Entrar imediatamente','Aumentar o tamanho da posição'],ok:0,why:'Esperar também é uma decisão quando faltam informações.'},
        {q:'O que significa diversificar?',a:['Distribuir exposição entre ativos','Garantir lucro','Eliminar todo o risco'],ok:0,why:'Diversificação pode reduzir concentração, mas não elimina risco.'}
      ]},
      intermediate:{name:'Intermédio',tag:'DECISÃO',questions:[
        {q:'Um cenário oferece possível ganho maior, mas também risco maior. O que deves comparar?',a:['Risco e recompensa','Apenas o ganho','Apenas o preço'],ok:0,why:'A decisão deve considerar os dois lados do cenário.'},
        {q:'O mercado sobe rapidamente depois de uma queda. O que falta confirmar antes de agir?',a:['Contexto e força do movimento','Que todos estão a comprar','Que o preço nunca voltará'],ok:0,why:'Um movimento isolado não prova uma tendência.'},
        {q:'Gestão de capital serve principalmente para:',a:['Controlar a exposição ao risco','Aumentar sempre o lucro','Prever o preço com certeza'],ok:0,why:'Gestão de capital limita o impacto de decisões erradas.'}
      ]},
      advanced:{name:'Avançado',tag:'CENÁRIOS',questions:[
        {q:'Há sinais de alta, mas o risco/recompensa piorou. O que pesa mais?',a:['A qualidade do cenário completo','A vontade de entrar','O último candle isolado'],ok:0,why:'Confluência e contexto importam mais que um sinal isolado.'},
        {q:'Num cenário lateral, uma entrada perto do centro da faixa tende a ter:',a:['Menor clareza de risco/recompensa','Garantia de continuação','Risco zero'],ok:0,why:'O contexto pode oferecer menos vantagem quando o preço está no meio da faixa.'},
        {q:'Uma sequência de perdas acontece. Qual resposta demonstra disciplina?',a:['Rever regras e reduzir exposição','Aumentar a posição para recuperar','Ignorar o histórico'],ok:0,why:'Disciplina significa preservar o processo quando o resultado é desfavorável.'}
      ]}
    };
    var css=document.createElement('style');
    css.textContent=".p3c-panel{margin-top:12px;padding:14px;border-radius:16px;background:#fff;color:#202A24;border:1px solid #DDD3C2}.p3c-panel h4{margin:0 0 4px;font-size:15px}.p3c-meta{display:flex;justify-content:space-between;gap:8px;color:#70695E;font-size:9px}.p3c-progress{height:6px;background:#E8E0D2;border-radius:99px;overflow:hidden;margin:9px 0}.p3c-progress i{display:block;height:100%;background:#A43D2F;width:0}.p3c-question{font-size:13px;line-height:1.45;font-weight:800;margin:10px 0}.p3c-options{display:grid;gap:7px}.p3c-option{border:1px solid #D8D0C1;background:#FAF8F3;border-radius:11px;padding:10px;text-align:left;cursor:pointer;font-size:10px;font-weight:800}.p3c-option:hover,.p3c-option:focus-visible{border-color:#A43D2F;outline:2px solid #D8C59F;outline-offset:1px}.p3c-feedback{margin-top:9px;padding:9px;border-radius:10px;background:#F1EEE7;font-size:10px;line-height:1.45}.p3c-next{margin-top:9px;border:0;border-radius:10px;padding:10px 13px;background:#202A24;color:#fff;font-weight:900;cursor:pointer}.p3c-score{margin-top:8px;font-size:10px;color:#5F665F}.p3c-badge{display:inline-block;padding:4px 6px;border-radius:999px;background:#EEE6D6;font-size:8px;font-weight:900}.p3c-locked{opacity:.55;cursor:not-allowed}";
    document.head.appendChild(css);
    var panel=document.createElement('div');panel.className='p3c-panel';panel.setAttribute('aria-live','polite');trade.appendChild(panel);
    var current=null,index=0,score=0,answered=false;
    function refreshLevels(){
      trade.querySelectorAll('[data-trade-level]').forEach(function(btn){
        var unlocked=Progress.canStartCryptoLevel(state,btn.dataset.tradeLevel);
        btn.disabled=!unlocked;
        btn.classList.toggle('p3c-locked',!unlocked);
        btn.setAttribute('aria-disabled',unlocked?'false':'true');
      });
    }
    function renderLevel(k){
      if(!Progress.canStartCryptoLevel(state,k)){
        panel.innerHTML='<h4>Próximo nível bloqueado</h4><p>Conclui pelo menos 2 missões aprovadas no nível anterior para desbloquear esta etapa.</p>';
        return;
      }
      current=k;index=0;score=0;answered=false;renderQuestion();
    }
    function renderQuestion(){
      var g=levels[current],q=g.questions[index];
      panel.innerHTML='<div class="p3c-meta"><span>💰 '+g.name+' · '+g.tag+'</span><span>Questão '+(index+1)+'/'+g.questions.length+'</span></div><div class="p3c-progress"><i style="width:'+((index/g.questions.length)*100)+'%"></i></div><div class="p3c-question">'+q.q+'</div><div class="p3c-options">'+q.a.map(function(x,i){return '<button type="button" class="p3c-option" data-answer="'+i+'">'+x+'</button>';}).join('')+'</div><div class="p3c-score">Pontuação: '+score+'</div>';
      answered=false;
    }
    function finish(){
      var g=levels[current];
      var result=Progress.recordCryptoMission(state,current,score,g.questions.length);
      state=result.state;
      persist();
      refreshLevels();
      if(window.dispatchEvent&&typeof CustomEvent==='function'){
        window.dispatchEvent(new CustomEvent('placurso:progress',{detail:{id:'crypto-'+Date.now()+'-'+state.completed,source:'crypto',level:current,correct:score,total:g.questions.length,passed:result.passed}}));
      }
      var unlockedNext=current==='basic'?'intermediate':current==='intermediate'?'advanced':null;
      var nextButton=unlockedNext&&Progress.canStartCryptoLevel(state,unlockedNext)
        ?'<button type="button" class="p3c-next" data-unlock="'+unlockedNext+'">Continuar para '+levels[unlockedNext].name+'</button>':'';
      panel.innerHTML='<h4>'+(result.passed?'Missão aprovada · ':'Missão registada · ')+g.name+'</h4><p>Resultado: <strong>'+score+'/'+g.questions.length+'</strong>. '+(result.passed?'Atingiste o mínimo de 2 respostas certas.':'Ainda não atingiste 2 respostas certas. Revê o feedback e tenta novamente; a tentativa não desbloqueia o próximo nível.')+'</p><div class="p3c-badge">XP total: '+state.xp+'</div><br><button type="button" class="p3c-next" data-replay="1">Jogar novamente</button>'+nextButton;
    }
    panel.addEventListener('click',function(e){
      var opt=e.target.closest('[data-answer]');
      if(opt&&!answered){
        answered=true;
        var q=levels[current].questions[index],ok=Number(opt.dataset.answer)===q.ok;
        if(ok)score+=1;
        panel.querySelectorAll('.p3c-option').forEach(function(b){b.disabled=true;b.style.opacity='.6';});
        var f=document.createElement('div');f.className='p3c-feedback';f.textContent=(ok?'✓ Correto. ':'↺ Ainda não. ')+q.why;panel.appendChild(f);
        var b=document.createElement('button');b.type='button';b.className='p3c-next';b.textContent=index===levels[current].questions.length-1?'Ver resultado':'Próxima missão';b.dataset.next='1';panel.appendChild(b);
        return;
      }
      if(e.target.closest('[data-next]')){
        if(index<levels[current].questions.length-1){index++;renderQuestion();}else finish();
        return;
      }
      if(e.target.closest('[data-replay]')){renderLevel(current);return;}
      var u=e.target.closest('[data-unlock]');if(u)renderLevel(u.dataset.unlock);
    });
    trade.querySelectorAll('[data-trade-level]').forEach(function(btn){
      btn.addEventListener('click',function(){renderLevel(btn.dataset.tradeLevel);});
    });
    refreshLevels();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* PLACURSO_ANNAN_PROFILE_CORE */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlacursoAnnanProfileCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const AVAILABLE = ['memory', 'focus', 'decision', 'finance', 'business', 'strategy'];
  const META = {
    memory: { label: 'Memória', icon: '🧠', action: 'memoria', source: 'Memória em cadeia' },
    focus: { label: 'Foco', icon: '🎯', action: 'reflexo', source: 'Reflexo rápido' },
    decision: { label: 'Decisão', icon: '⚡', action: 'dinheiro', source: 'Decisão financeira' },
    finance: { label: 'Finanças', icon: '💰', action: 'crypto', source: 'Simulações de finanças e cripto' },
    business: { label: 'Negócio', icon: '💼', action: 'negocio', source: 'Mini negócio' },
    strategy: { label: 'Estratégia', icon: '♟', action: 'negocio', source: 'Mini negócio e cenários avançados' },
    ai: { label: 'IA', icon: '🤖', action: null, source: 'Experiência de IA ainda não publicada' }
  };

  function count(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }

  function readGame(state, key) {
    const game = state && state.by && state.by[key] && typeof state.by[key] === 'object'
      ? state.by[key] : {};
    const total = count(game.plays);
    return { total, correct: Math.min(total, count(game.correct)) };
  }

  function readCrypto(state, requestedLevels) {
    const levels = state && state.levels && typeof state.levels === 'object' ? state.levels : {};
    const names = requestedLevels || ['basic', 'intermediate', 'advanced'];
    return names.reduce((sum, key) => {
      const level = levels[key] && typeof levels[key] === 'object' ? levels[key] : {};
      const answered = count(level.answered);
      return {
        total: sum.total + answered,
        correct: sum.correct + Math.min(answered, count(level.correct))
      };
    }, { total: 0, correct: 0 });
  }

  function combine(parts) {
    const totals = parts.reduce((sum, item) => ({
      total: sum.total + item.total,
      correct: sum.correct + item.correct
    }), { total: 0, correct: 0 });
    return {
      score: totals.total > 0 ? Math.max(0, Math.min(100, Math.round((totals.correct / totals.total) * 100))) : null,
      samples: totals.total,
      correct: totals.correct,
      total: totals.total
    };
  }

  function makeSkill(id, metrics) {
    const meta = META[id];
    const samples = metrics.samples || 0;
    return {
      id,
      label: meta.label,
      icon: meta.icon,
      score: metrics.score,
      samples,
      correct: metrics.correct || 0,
      total: metrics.total || 0,
      status: id === 'ai' ? 'unavailable' : samples === 0 ? 'missing' : samples < 3 ? 'initial' : 'measured',
      action: meta.action,
      source: meta.source
    };
  }

  function deriveAnnanProfile(phase3aState, cryptoState) {
    const memory = readGame(phase3aState, 'memoria');
    const focus = readGame(phase3aState, 'reflexo');
    const decisions = readGame(phase3aState, 'dinheiro');
    const business = readGame(phase3aState, 'negocio');
    const cryptoAll = readCrypto(cryptoState);
    const cryptoAdvanced = readCrypto(cryptoState, ['advanced']);
    const skills = {
      memory: makeSkill('memory', combine([memory])),
      focus: makeSkill('focus', combine([focus])),
      decision: makeSkill('decision', combine([decisions])),
      finance: makeSkill('finance', combine([decisions, cryptoAll])),
      business: makeSkill('business', combine([business])),
      strategy: makeSkill('strategy', combine([business, cryptoAdvanced])),
      ai: makeSkill('ai', { score: null, samples: 0, correct: 0, total: 0 })
    };
    return {
      skills,
      totalObservations: Object.keys(skills).reduce((sum, key) => sum + skills[key].samples, 0),
      generatedAt: null
    };
  }

  function analyseAnnanProfile(profile) {
    const skills = profile && profile.skills ? profile.skills : {};
    const available = AVAILABLE.map((id) => skills[id]).filter((skill) => skill && skill.action && skill.score !== null);
    const strongestPool = available.filter((skill) => skill.samples >= 3);
    strongestPool.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
    const strongest = strongestPool[0] || null;

    let next = null;
    const unpractised = AVAILABLE.map((id) => skills[id]).filter((skill) => skill && skill.action && skill.samples === 0);
    if (unpractised.length) {
      next = unpractised[0];
    } else {
      const lowSample = available.filter((skill) => skill.samples < 3).sort((a, b) => a.samples - b.samples || a.score - b.score);
      if (lowSample.length) next = lowSample[0];
      else next = available.slice().sort((a, b) => a.score - b.score || a.label.localeCompare(b.label))[0] || null;
    }

    const observations = AVAILABLE.reduce((sum, id) => sum + (skills[id] ? skills[id].samples : 0), 0);
    let message;
    if (observations === 0) {
      message = 'Ainda não há resultados suficientes para identificar padrões. Faz um desafio curto e começo a acompanhar a tua evolução.';
    } else if (strongest) {
      message = 'O sinal mais consistente está em ' + strongest.label + ' (' + strongest.score + '%), com ' + strongest.samples + ' observações. O próximo passo é praticar ' + (next ? next.label : 'uma nova experiência') + '.';
    } else {
      message = 'Já existem primeiras respostas registadas. Ainda são poucas para apontar uma área mais forte; vamos ampliar a amostra com ' + (next ? next.label : 'mais desafios') + '.';
    }
    return { strongest, next, message, observations };
  }

  function addProfileSnapshot(history, profile, timestamp, eventId) {
    const previous = Array.isArray(history) ? history.slice() : [];
    const id = eventId === undefined || eventId === null ? '' : String(eventId);
    if (id && previous.some((item) => item && item.eventId === id)) return previous.slice(-30);
    const scores = {};
    Object.keys(profile && profile.skills ? profile.skills : {}).forEach((key) => {
      const value = profile.skills[key] && profile.skills[key].score;
      scores[key] = Number.isFinite(value) ? value : null;
    });
    previous.push({ at: String(timestamp || new Date().toISOString()), eventId: id, scores });
    return previous.slice(-30);
  }

  function getSkillTrend(history, skillId) {
    if (!Array.isArray(history)) return null;
    const comparable = history.filter((item) => item && item.scores && Number.isFinite(item.scores[skillId]));
    if (comparable.length < 2) return null;
    const previous = comparable[comparable.length - 2].scores[skillId];
    const current = comparable[comparable.length - 1].scores[skillId];
    return { previous, current, change: current - previous };
  }

  return { deriveAnnanProfile, analyseAnnanProfile, addProfileSnapshot, getSkillTrend };
});

/* PLACURSO_ANNAN_LEARNING_CORE */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlacursoAnnanLearningCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const MAX_EVENTS = 120;
  const MAX_PROCESSED_IDS = 240;
  const SOURCES = new Set(['phase3a', 'crypto', 'psychotechnical', 'bible']);
  const GAMES_BY_SOURCE = {
    phase3a: new Set(['memoria', 'reflexo', 'dinheiro', 'negocio']),
    crypto: new Set(['crypto']),
    psychotechnical: new Set(['psychotechnical']),
    bible: new Set(['biblia'])
  };
  const GAME_ACTIONS = {
    memoria: { action: 'memoria', label: 'Memória em cadeia' },
    reflexo: { action: 'reflexo', label: 'Reflexo e foco' },
    dinheiro: { action: 'dinheiro', label: 'Decisão financeira' },
    negocio: { action: 'negocio', label: 'Mini negócio' },
    crypto: { action: 'crypto', label: 'Finanças e cripto' },
    biblia: { action: 'biblia', label: 'Conhecer Deus' }
  };

  function safeInteger(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.floor(number) : fallback;
  }

  function safeText(value, maxLength) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const text = String(value).trim();
    return text && text.length <= maxLength ? text : null;
  }

  function safeTimestamp(value, fallback) {
    const candidate = typeof value === 'string' ? value : fallback;
    if (typeof candidate === 'string' && Number.isFinite(Date.parse(candidate))) {
      return new Date(candidate).toISOString();
    }
    return new Date().toISOString();
  }

  function createLearningState() {
    return { version: 1, events: [], processedIds: [], updatedAt: null };
  }

  function normalizeLearningEvent(input, timestamp) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    const id = safeText(input.id, 128);
    const source = safeText(input.source, 32);
    if (!id || !source || !SOURCES.has(source)) return null;

    const defaultGame = source === 'crypto' ? 'crypto'
      : source === 'psychotechnical' ? 'psychotechnical'
        : source === 'bible' ? 'biblia' : null;
    const game = safeText(input.game || defaultGame, 32);
    if (!game || !GAMES_BY_SOURCE[source].has(game)) return null;

    const totalRaw = safeInteger(input.total, 0);
    if (totalRaw < 1 || totalRaw > 10000) return null;
    const correct = Math.max(0, Math.min(totalRaw, safeInteger(input.correct, 0)));
    const score = Math.round((correct / totalRaw) * 100);
    const passed = typeof input.passed === 'boolean' ? input.passed : score >= 67;
    const level = safeText(input.level, 32);
    const elapsedRaw = safeInteger(input.elapsed, -1);
    const elapsed = elapsedRaw >= 0 && elapsedRaw <= 86400 ? elapsedRaw : null;

    return {
      id,
      source,
      game,
      level,
      correct,
      total: totalRaw,
      score,
      passed,
      elapsed,
      at: safeTimestamp(input.at, timestamp)
    };
  }

  function sanitizeLearningState(input) {
    const output = createLearningState();
    if (!input || typeof input !== 'object' || Array.isArray(input) || Number(input.version) !== 1) return output;

    const processedIds = new Set();
    const processed = [];
    const rawProcessed = Array.isArray(input.processedIds) ? input.processedIds : [];
    rawProcessed.forEach(function (value) {
      const id = safeText(value, 128);
      if (id && !processedIds.has(id)) {
        processedIds.add(id);
        processed.push(id);
      }
    });

    const eventIds = new Set();
    const rawEvents = Array.isArray(input.events) ? input.events : [];
    rawEvents.forEach(function (value) {
      const event = normalizeLearningEvent(value, value && value.at);
      if (!event || eventIds.has(event.id)) return;
      eventIds.add(event.id);
      output.events.push(event);
      if (!processedIds.has(event.id)) {
        processedIds.add(event.id);
        processed.push(event.id);
      }
    });

    output.events = output.events.slice(-MAX_EVENTS);
    output.processedIds = processed.slice(-MAX_PROCESSED_IDS);
    output.updatedAt = typeof input.updatedAt === 'string' && Number.isFinite(Date.parse(input.updatedAt))
      ? new Date(input.updatedAt).toISOString() : null;
    return output;
  }

  function recordLearningEvent(state, input, timestamp) {
    const output = sanitizeLearningState(state);
    const event = normalizeLearningEvent(input, timestamp);
    if (!event) return { state: output, added: false, reason: 'invalid-event', event: null };
    if (output.processedIds.includes(event.id)) {
      return { state: output, added: false, reason: 'duplicate-event', event: null };
    }

    output.events.push(event);
    output.events = output.events.slice(-MAX_EVENTS);
    output.processedIds = output.processedIds.concat(event.id).slice(-MAX_PROCESSED_IDS);
    output.updatedAt = event.at;
    return { state: output, added: true, reason: null, event };
  }

  function summarizeLearning(state) {
    const safe = sanitizeLearningState(state);
    const bySource = {};
    const byGame = {};
    let totalCorrect = 0;
    let totalQuestions = 0;
    safe.events.forEach(function (event) {
      bySource[event.source] = (bySource[event.source] || 0) + 1;
      if (!byGame[event.game]) byGame[event.game] = { count: 0, correct: 0, questions: 0, averageScore: null };
      byGame[event.game].count += 1;
      byGame[event.game].correct += event.correct;
      byGame[event.game].questions += event.total;
      totalCorrect += event.correct;
      totalQuestions += event.total;
    });
    Object.keys(byGame).forEach(function (game) {
      const item = byGame[game];
      item.averageScore = item.questions > 0 ? Math.round((item.correct / item.questions) * 100) : null;
    });
    const recent = safe.events.slice(-10);
    const recentTotals = recent.reduce(function (sum, event) {
      sum.correct += event.correct;
      sum.questions += event.total;
      return sum;
    }, { correct: 0, questions: 0 });
    return {
      totalEvents: safe.events.length,
      averageScore: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null,
      recentAverageScore: recentTotals.questions > 0 ? Math.round((recentTotals.correct / recentTotals.questions) * 100) : null,
      bySource,
      byGame,
      lastEvent: safe.events.length ? safe.events[safe.events.length - 1] : null
    };
  }

  function recommendation(action, label, type, reason, event) {
    return {
      action: action || null,
      label,
      type,
      reason,
      score: event ? event.score : null,
      supportEventId: event ? event.id : null
    };
  }

  function recommendNextAction(profile, state, profileAnalysis) {
    const safe = sanitizeLearningState(state);
    const last = safe.events.length ? safe.events[safe.events.length - 1] : null;

    if (last && last.source === 'bible') {
      const bible = GAME_ACTIONS.biblia;
      const level = Math.max(1, safeInteger(last.level, 1));
      if (!last.passed || last.score < 67) {
        return recommendation(bible.action, 'Reforçar ' + bible.label,
          'reinforce', 'Na última missão de aprendizagem bíblica, o resultado foi ' + last.score + '%. Vamos rever os princípios e tentar novamente.', last);
      }
      if (level < 3) {
        return recommendation(bible.action, 'Continuar ' + bible.label + ' · nível ' + (level + 1),
          'continue', 'Concluíste o nível ' + level + ' com ' + last.score + '%. O próximo passo é aprofundar a aprendizagem no nível ' + (level + 1) + '.', last);
      }
    }

    if (last && last.score < 60 && GAME_ACTIONS[last.game] && last.game !== 'biblia') {
      const target = GAME_ACTIONS[last.game];
      return recommendation(target.action, 'Reforçar ' + target.label,
        'reinforce', 'Na última tentativa de ' + target.label + ', registaste ' + last.score + '%. Vamos praticar esta área mais uma vez.', last);
    }

    const next = profileAnalysis && profileAnalysis.next;
    if (next && next.action) {
      const label = last ? 'Desenvolver ' + next.label : 'Experimentar ' + next.label;
      const reason = last
        ? 'O último resultado foi registado. O próximo passo é ampliar a prática em ' + next.label + ', seguindo o perfil actual do ANNAN.'
        : 'Ainda não há histórico de aprendizagem suficiente. Começa por experimentar ' + next.label + ' para construir uma base real.';
      return recommendation(next.action, label, last ? 'develop' : 'explore', reason, last);
    }

    return recommendation(null, 'Explorar um desafio', 'explore',
      'Ainda não há resultados suficientes para recomendar uma área medida. Faz um desafio para começar a construir o teu histórico.', last);
  }

  return {
    MAX_EVENTS,
    MAX_PROCESSED_IDS,
    createLearningState,
    sanitizeLearningState,
    normalizeLearningEvent,
    recordLearningEvent,
    summarizeLearning,
    recommendNextAction
  };
});
/* PLACURSO_PHASE3D_ANNAN_PROFILE */

(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    var Core=window.PlacursoAnnanProfileCore;
    var Learning=window.PlacursoAnnanLearningCore;
    if(!hub||!Core||!Learning||hub.dataset.phase3dAnnan==='1') return;
    hub.dataset.phase3dAnnan='1';
    var PROFILE_KEY='placurso_annan_profile_v1';
    var LEARNING_KEY='placurso_annan_learning_v1';
    var GAME_KEY='placurso_phase3a_games_v1';
    var CRYPTO_KEY='placurso_crypto_learning_v2';

    function read(key){
      try{
        var value=JSON.parse(localStorage.getItem(key)||'null');
        return value&&typeof value==='object'?value:null;
      }catch(e){return null;}
    }
    function safeState(){
      var saved=read(PROFILE_KEY)||{};
      return {history:Array.isArray(saved.history)?saved.history.slice(-30):[],updatedAt:typeof saved.updatedAt==='string'?saved.updatedAt:null,lastEventId:typeof saved.lastEventId==='string'?saved.lastEventId:null};
    }
    var state=safeState();
    function safeLearningState(){return Learning.sanitizeLearningState(read(LEARNING_KEY)||{});}
    var learningState=safeLearningState();

    var css=document.createElement('style');
    css.textContent=".p3d-profile{margin:14px 0 20px;padding:16px;border:1px solid #D9C8A7;border-radius:20px;background:#F9F6EF;color:#202A24}.p3d-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.p3d-kicker{font-size:9px;letter-spacing:1.3px;font-weight:950;color:#A43D2F}.p3d-title{margin:6px 0 4px;font-size:21px;line-height:1.15}.p3d-intro{margin:0;color:#696357;font-size:11px;line-height:1.5;max-width:620px}.p3d-updated{padding:5px 8px;border-radius:999px;background:#EEE6D6;color:#574E42;font-size:8px;font-weight:900;white-space:nowrap}.p3d-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:13px}.p3d-skill{display:block;width:100%;min-width:0;padding:11px;border:1px solid #E0D5C2;border-radius:13px;background:#fff;text-align:left;color:#202A24;cursor:pointer}.p3d-skill:disabled{opacity:.72;cursor:default}.p3d-skill:focus-visible,.p3d-next:focus-visible{outline:3px solid #A43D2F;outline-offset:2px}.p3d-skill-top{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10px;font-weight:900}.p3d-skill-score{display:block;margin-top:7px;font-size:21px;font-weight:950;line-height:1}.p3d-skill-status{display:block;margin-top:6px;color:#756D60;font-size:9px;line-height:1.35}.p3d-meter{height:5px;margin-top:8px;border-radius:99px;background:#E8E0D2;overflow:hidden}.p3d-meter i{display:block;height:100%;border-radius:99px;background:#A43D2F}.p3d-analysis{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;margin-top:12px;padding:13px;border-radius:15px;background:#202A24;color:#F7EBD1}.p3d-analysis-label{font-size:8px;letter-spacing:1px;font-weight:950;color:#D8C59F}.p3d-message{margin:5px 0 0;font-size:11px;line-height:1.55}.p3d-trend{margin:5px 0 0;color:#D9D0C0;font-size:9px;line-height:1.4}.p3d-next{min-height:42px;padding:0 13px;border:0;border-radius:11px;background:#A43D2F;color:#fff;font-size:10px;font-weight:950;cursor:pointer}.p3d-history{margin-top:9px;color:#756D60;font-size:9px;line-height:1.4}.p3d-note{margin:8px 0 0;color:#756D60;font-size:8px;line-height:1.4}@media(max-width:720px){.p3d-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.p3d-head{display:block}.p3d-updated{display:inline-block;margin-top:8px}.p3d-analysis{grid-template-columns:1fr}.p3d-next{width:100%}}@media(max-width:360px){.p3d-profile{padding:12px}.p3d-grid{gap:6px}.p3d-skill{padding:9px}.p3d-skill-top{font-size:9px}}";
    document.head.appendChild(css);

    var section=document.createElement('section');
    section.className='p3d-profile';
    section.setAttribute('aria-label','Perfil de evolução ANNAN');
    section.innerHTML='<div class="p3d-head"><div><div class="p3d-kicker">ANNAN · FASE 3D</div><h3 class="p3d-title">O teu perfil de evolução</h3><p class="p3d-intro">Os resultados dos teus desafios tornam-se sinais de prática. O perfil melhora à medida que realizas novas experiências.</p></div><span class="p3d-updated" id="p3dUpdated">A acompanhar</span></div><div class="p3d-grid" id="p3dSkills"></div><div class="p3d-analysis"><div><div class="p3d-analysis-label">LEITURA DO ANNAN</div><p class="p3d-message" id="p3dMessage">Ainda não há resultados suficientes. Faz um desafio para começar.</p><p class="p3d-trend" id="p3dTrend">A evolução recente aparecerá quando existirem dois registos comparáveis.</p></div><button type="button" class="p3d-next" id="p3dNext">Começar primeiro desafio</button></div><div class="p3d-history" id="p3dHistory">O histórico será guardado neste dispositivo.</div><p class="p3d-note">Estes valores representam o desempenho registado nos desafios Placurso; não são diagnóstico psicológico, escolar ou profissional. A IA ficará disponível quando existir uma experiência própria.</p>';
    var anchor=hub.querySelector('.p3b-experience');
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(section,anchor.nextSibling);
    else hub.insertBefore(section,hub.firstChild||null);

    function currentProfile(){
      return Core.deriveAnnanProfile(read(GAME_KEY),read(CRYPTO_KEY));
    }
    function persist(){
      try{localStorage.setItem(PROFILE_KEY,JSON.stringify(state));}catch(e){}
    }
    function persistLearning(){
      try{localStorage.setItem(LEARNING_KEY,JSON.stringify(learningState));return true;}catch(e){return false;}
    }
    function hasRecordedData(profile){
      return Object.keys(profile.skills).some(function(id){return profile.skills[id].samples>0;});
    }
    function render(){
      var profile=currentProfile();
      var analysis=Core.analyseAnnanProfile(profile);
      var learningSummary=Learning.summarizeLearning(learningState);
      var recommended=Learning.recommendNextAction(profile,learningState,analysis);
      var host=section.querySelector('#p3dSkills');
      var order=['memory','focus','decision','finance','strategy','business','ai'];
      host.innerHTML=order.map(function(id){
        var skill=profile.skills[id];
        var status=skill.status==='unavailable'?'Aguardando experiência':skill.samples===0?'Por iniciar':skill.samples<3?'Sinal inicial · '+skill.samples+' registo(s)':skill.samples+' observações';
        var score=skill.score===null?'—':skill.score+'%';
        var meter=skill.score===null?'':('<div class="p3d-meter"><i style="width:'+skill.score+'%"></i></div>');
        var disabled=!skill.action;
        return '<button type="button" class="p3d-skill" data-p3d-skill="'+id+'" aria-label="'+skill.label+': '+(skill.score===null?status:score+', '+status)+'" '+(disabled?'disabled':'')+'><span class="p3d-skill-top"><span>'+skill.icon+' '+skill.label+'</span><span>'+score+'</span></span>'+meter+'<span class="p3d-skill-status">'+status+'</span></button>';
      }).join('');
      section.querySelector('#p3dMessage').textContent=recommended.reason;
      var trend=analysis.next?Core.getSkillTrend(state.history,analysis.next.id):null;
      var trendText=trend
        ? 'Evolução em '+analysis.next.label+': '+(trend.change>0?'+':'')+trend.change+' pontos percentuais.'
        : 'A comparação de evolução será apresentada quando existirem dois registos comparáveis.';
      section.querySelector('#p3dTrend').textContent=learningSummary.totalEvents
        ? learningSummary.totalEvents+' resultados guardados · média recente '+learningSummary.recentAverageScore+'%. '+trendText
        : trendText;
      section.querySelector('#p3dNext').textContent=recommended.label||'Ver desafios';
      section.querySelector('#p3dNext').disabled=!recommended.action;
      section.querySelector('#p3dHistory').textContent=learningSummary.totalEvents
        ? learningSummary.totalEvents+' resultados guardados neste dispositivo; histórico de evolução com '+state.history.length+' registos.'
        : state.history.length===0
          ? 'Ainda sem histórico. O primeiro resultado será guardado após o próximo desafio.'
          : state.history.length+' registos de evolução guardados neste dispositivo.';
      section.querySelector('#p3dUpdated').textContent=(learningState.updatedAt||state.updatedAt)?'Perfil actualizado':'A acompanhar';
      if(!state.history.length&&hasRecordedData(profile)){
        state.history=Core.addProfileSnapshot(state.history,profile,new Date().toISOString(),'baseline-'+new Date().toISOString().slice(0,10));
        state.updatedAt=new Date().toISOString();
        persist();
        section.querySelector('#p3dHistory').textContent='Base inicial guardada. O próximo desafio permitirá comparar a evolução.';
        section.querySelector('#p3dUpdated').textContent='Perfil actualizado';
      }
    }

    function launch(skill){
      if(!skill||!skill.action)return;
      if(skill.action==='biblia'){
        var bibleButton=document.querySelector('[data-member-game="biblia"]');
        if(bibleButton){bibleButton.click();return;}
      }
      if(skill.action==='crypto'){
        var cryptoState=read(CRYPTO_KEY)||{};
        var crypto=window.PlacursoCryptoProgression;
        var level='basic';
        if(crypto&&crypto.canStartCryptoLevel(cryptoState,'intermediate'))level='intermediate';
        if(crypto&&crypto.canStartCryptoLevel(cryptoState,'advanced'))level='advanced';
        var cryptoButton=hub.querySelector('.p3b-trade [data-trade-level="'+level+'"]');
        if(cryptoButton&&!cryptoButton.disabled){cryptoButton.click();cryptoButton.scrollIntoView({behavior:'smooth',block:'center'});return;}
      }else{
        var card=hub.querySelector('[data-p3a="'+skill.action+'"]');
        if(card){card.click();card.scrollIntoView({behavior:'smooth',block:'center'});return;}
      }
      section.querySelector('#p3dMessage').textContent='Esta experiência ainda não está disponível neste ecrã. Escolhe um dos desafios existentes para continuar.';
    }

    section.querySelector('#p3dNext').addEventListener('click',function(){
      var profile=currentProfile();
      var analysis=Core.analyseAnnanProfile(profile);
      var recommended=Learning.recommendNextAction(profile,learningState,analysis);
      launch({action:recommended.action});
    });
    section.querySelector('#p3dSkills').addEventListener('click',function(e){
      var button=e.target.closest('[data-p3d-skill]');
      if(button){launch(currentProfile().skills[button.dataset.p3dSkill]);}
    });

    window.addEventListener('placurso:progress',function(e){
      var detail=e&&e.detail?e.detail:{};
      if(!detail.id)return;
      var recorded=Learning.recordLearningEvent(learningState,detail,new Date().toISOString());
      if(recorded.added){learningState=recorded.state;persistLearning();}
      if(detail.id!==state.lastEventId){
        var profile=currentProfile();
        state.history=Core.addProfileSnapshot(state.history,profile,new Date().toISOString(),detail.id);
        state.lastEventId=detail.id;
        state.updatedAt=new Date().toISOString();
        persist();
      }
      render();
    });
    window.addEventListener('storage',function(e){
      if(e&&[PROFILE_KEY,LEARNING_KEY,GAME_KEY,CRYPTO_KEY].indexOf(e.key)>=0){
        if(e.key===PROFILE_KEY)state=safeState();
        if(e.key===LEARNING_KEY)learningState=safeLearningState();
        render();
      }
    });

    /* The older Phase 3B skill counters are incremental signals, not accuracy
       scores. Hide that small legacy strip; this evidence-based profile replaces it. */
    var legacySkills=hub.querySelector('.p3b-experience');
    if(legacySkills){
      var legacyTitle=legacySkills.querySelector('.p3b-section-title');
      var legacyGrid=legacySkills.querySelector('#p3bSkills');
      if(legacyTitle)legacyTitle.style.display='none';
      if(legacyGrid)legacyGrid.style.display='none';
    }
    render();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* PLACURSO_ANNAN_SUPABASE_ADAPTER_V1 */
/* PLACURSO_ANNAN_SUPABASE_ADAPTER_V1 */
(function(){
  'use strict';
  if(window.PlacursoAnnanPersistence) return;

  var PROJECT_URL='https://tgcdnmhhqrukjjeohhdj.supabase.co';
  var PUBLISHABLE_KEY='sb_publishable_AhO1lLje28vW7cHsCHg_Zg_sVA9N5k1';
  var CLIENT_KEY='placurso_annan_persistence_v1';
  var TABLE='annan_learning_events';
  var PROFILE_TABLE='annan_student_profiles';
  var CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  var client=null;
  var ready=null;
  var queue=Promise.resolve();

  function errorMessage(error,fallback){
    var message=error&&typeof error.message==='string'?error.message:'';
    return message?message.slice(0,240):(fallback||'Falha de comunicação com o serviço.');
  }

  function loadClient(){
    if(client) return Promise.resolve(client);
    if(window.supabase&&window.supabase.createClient){
      client=window.supabase.createClient(PROJECT_URL,PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      return Promise.resolve(client);
    }
    return new Promise(function(resolve,reject){
      var existing=document.querySelector('script[data-annan-supabase="1"]');
      if(existing){existing.addEventListener('load',function(){loadClient().then(resolve,reject);});existing.addEventListener('error',reject);return;}
      var script=document.createElement('script');
      script.src=CDN;script.async=true;script.dataset.annanSupabase='1';
      script.onload=function(){loadClient().then(resolve,reject);};
      script.onerror=function(){reject(new Error('Não foi possível carregar o cliente Supabase.'));};
      document.head.appendChild(script);
    });
  }
  function getClient(){
    if(!ready) ready=loadClient().catch(function(error){ready=null;throw error;});
    return ready;
  }

  function enqueue(operation){
    var task=queue.then(operation,operation);
    queue=task.then(function(){return undefined;},function(){return undefined;});
    return task.catch(function(error){return {ok:false,reason:errorMessage(error)};});
  }

  function normalizeEvent(detail){
    if(!detail||typeof detail!=='object'||Array.isArray(detail)) return null;
    var rawId=typeof detail.id==='string'?detail.id:(typeof detail.event_id==='string'?detail.event_id:'');
    if(!rawId.trim()) return null;
    var score=Number(detail.score); if(!Number.isFinite(score)) score=null;
    var correct=Number(detail.correct); if(!Number.isFinite(correct)) correct=null;
    var total=Number(detail.total); if(!Number.isFinite(total)) total=null;
    var occurred=typeof detail.occurredAt==='string'?detail.occurredAt:(typeof detail.occurred_at==='string'?detail.occurred_at:(typeof detail.at==='string'?detail.at:new Date().toISOString()));
    return {event_id:rawId.trim(),source:typeof detail.source==='string'?detail.source:null,game:typeof detail.game==='string'?detail.game:null,level:typeof detail.level==='string'?detail.level:null,correct:correct,total:total,score:score,passed:typeof detail.passed==='boolean'?detail.passed:null,occurred_at:occurred};
  }

  function validEvent(event){
    return !!(event&&event.event_id&&['phase3a','crypto','psychotechnical','bible'].indexOf(event.source)>=0
      &&['memoria','reflexo','dinheiro','negocio','crypto','biblia','psychotechnical'].indexOf(event.game)>=0
      &&Number.isInteger(event.correct)&&event.correct>=0
      &&Number.isInteger(event.total)&&event.total>0&&event.correct<=event.total
      &&(event.score===null||(Number.isFinite(event.score)&&event.score>=0&&event.score<=100))
      &&(!event.occurred_at||Number.isFinite(Date.parse(event.occurred_at))));
  }

  function getCurrentUser(){
    return getClient().then(function(sb){return sb.auth.getUser();}).then(function(result){
      if(result.error) return {ok:false,reason:errorMessage(result.error,'Não foi possível confirmar a sessão.'),user:null};
      var user=result.data&&result.data.user?result.data.user:null;
      return {ok:!!user,reason:user?null:'unauthenticated',user:user};
    }).catch(function(error){return {ok:false,reason:errorMessage(error),user:null};});
  }

  function signUp(name,email,password){
    var safeName=typeof name==='string'?name.trim():'';
    var safeEmail=typeof email==='string'?email.trim().toLowerCase():'';
    if(!safeName||!safeEmail||typeof password!=='string'||password.length<8){
      return Promise.resolve({ok:false,reason:'invalid_input'});
    }
    return getClient().then(function(sb){
      return sb.auth.signUp({email:safeEmail,password:password,options:{data:{full_name:safeName},emailRedirectTo:window.location.origin+window.location.pathname}});
    }).then(function(result){
      if(result.error) return {ok:false,reason:errorMessage(result.error,'Não foi possível criar a conta.'),user:null};
      var data=result.data||{};
      if(!data.user) return {ok:false,reason:'signup_incomplete',user:null};
      if(!data.session){
        if(Array.isArray(data.user.identities)&&data.user.identities.length===0)return {ok:false,reason:'account_already_exists',user:null};
        return {ok:false,reason:'email_confirmation_required',user:data.user};
      }
      return getCurrentUser().then(function(current){
        return current.ok?{ok:true,user:current.user}:{ok:false,reason:current.reason||'session_unavailable',user:null};
      });
    }).catch(function(error){return {ok:false,reason:errorMessage(error,'Não foi possível criar a conta.'),user:null};});
  }

  function signIn(email,password){
    var safeEmail=typeof email==='string'?email.trim().toLowerCase():'';
    if(!safeEmail||typeof password!=='string'||!password) return Promise.resolve({ok:false,reason:'invalid_input',user:null});
    return getClient().then(function(sb){
      return sb.auth.signInWithPassword({email:safeEmail,password:password});
    }).then(function(result){
      if(result.error) return {ok:false,reason:errorMessage(result.error,'Credenciais inválidas.'),user:null};
      if(!result.data||!result.data.session) return {ok:false,reason:'session_unavailable',user:null};
      return getCurrentUser().then(function(current){
        return current.ok?{ok:true,user:current.user}:{ok:false,reason:current.reason||'session_unavailable',user:null};
      });
    }).catch(function(error){return {ok:false,reason:errorMessage(error,'Não foi possível iniciar sessão.'),user:null};});
  }

  function signOut(){
    return getClient().then(function(sb){return sb.auth.signOut();}).then(function(result){
      return result.error?{ok:false,reason:errorMessage(result.error,'Não foi possível terminar a sessão.') }:{ok:true};
    }).catch(function(error){return {ok:false,reason:errorMessage(error,'Não foi possível terminar a sessão.')};});
  }

  function rowsForUser(events,userId){
    var seen={};
    var rows=[];
    (Array.isArray(events)?events:[]).slice(-120).forEach(function(detail){
      var event=normalizeEvent(detail);
      if(!validEvent(event)||seen[event.event_id]) return;
      seen[event.event_id]=true;
      event.user_id=userId;
      rows.push(event);
    });
    return rows;
  }

  function syncEvents(events){
    return enqueue(function(){
      return getClient().then(function(sb){return sb.auth.getUser().then(function(auth){
        if(auth.error) return {ok:false,reason:errorMessage(auth.error),synced:0};
        var user=auth.data&&auth.data.user?auth.data.user:null;
        if(!user) return {ok:false,reason:'unauthenticated',synced:0};
        var rows=rowsForUser(events,user.id);
        if(!rows.length) return {ok:true,synced:0};
        return sb.from(TABLE).upsert(rows,{onConflict:'user_id,event_id'}).then(function(result){
          return result.error?{ok:false,reason:errorMessage(result.error),synced:0}:{ok:true,synced:rows.length};
        });
      });});
    });
  }

  function syncEvent(detail){
    var event=normalizeEvent(detail);
    if(!validEvent(event)) return Promise.resolve({ok:false,reason:'invalid_event',synced:0});
    return syncEvents([event]);
  }

  function loadEvents(limit){
    var size=Math.min(Math.max(Number(limit)||120,1),240);
    return getClient().then(function(sb){return sb.auth.getUser().then(function(auth){
      if(auth.error) return {ok:false,reason:errorMessage(auth.error),events:[]};
      if(!auth.data||!auth.data.user) return {ok:false,reason:'unauthenticated',events:[]};
      return sb.from(TABLE).select('event_id,source,game,level,correct,total,score,passed,occurred_at').eq('user_id',auth.data.user.id).order('occurred_at',{ascending:false}).limit(size).then(function(result){
        return result.error?{ok:false,reason:errorMessage(result.error),events:[]}:{ok:true,events:Array.isArray(result.data)?result.data:[]};
      });
    });}).catch(function(error){return {ok:false,reason:errorMessage(error),events:[]};});
  }

  function upsertProfile(profile){
    if(!profile||typeof profile!=='object'||Array.isArray(profile)) return Promise.resolve({ok:false,reason:'invalid_profile'});
    return getClient().then(function(sb){return sb.auth.getUser().then(function(auth){
      if(auth.error) return {ok:false,reason:errorMessage(auth.error)};
      if(!auth.data||!auth.data.user) return {ok:false,reason:'unauthenticated'};
      var row={user_id:auth.data.user.id,profile:profile,updated_at:new Date().toISOString()};
      return sb.from(PROFILE_TABLE).upsert(row,{onConflict:'user_id'}).then(function(result){return result.error?{ok:false,reason:errorMessage(result.error)}:{ok:true};});
    });}).catch(function(error){return {ok:false,reason:errorMessage(error)};});
  }

  function loadProfile(){
    return getClient().then(function(sb){return sb.auth.getUser().then(function(auth){
      if(auth.error) return {ok:false,reason:errorMessage(auth.error),profile:null};
      if(!auth.data||!auth.data.user) return {ok:false,reason:'unauthenticated',profile:null};
      return sb.from(PROFILE_TABLE).select('profile,updated_at').eq('user_id',auth.data.user.id).maybeSingle().then(function(result){
        if(result.error) return {ok:false,reason:errorMessage(result.error),profile:null};
        return {ok:true,profile:result.data?result.data.profile:null,updated_at:result.data?result.data.updated_at:null};
      });
    });}).catch(function(error){return {ok:false,reason:errorMessage(error),profile:null};});
  }

  function mergePersistedIntoLearning(Learning,state,events){
    if(!Learning||!Learning.sanitizeLearningState) return state;
    var next=Learning.sanitizeLearningState(state||{});
    (events||[]).slice().reverse().forEach(function(event){
      var recorded=Learning.recordLearningEvent(next,{id:event.event_id,source:event.source,game:event.game,level:event.level,correct:event.correct,total:event.total,score:event.score,passed:event.passed,occurredAt:event.occurred_at},event.occurred_at||new Date().toISOString());
      if(recorded&&recorded.added) next=recorded.state;
    });
    return next;
  }

  function bootstrap(Learning,currentState){
    return loadEvents(240).then(function(result){
      if(!result.ok) return result;
      var merged=mergePersistedIntoLearning(Learning,currentState,result.events);
      try{localStorage.setItem('placurso_annan_learning_v1',JSON.stringify(merged));}catch(e){}
      window.dispatchEvent(new CustomEvent('placurso:annan-persistence-ready',{detail:{events:result.events,state:merged}}));
      return {ok:true,events:result.events,state:merged};
    });
  }

  window.PlacursoAnnanPersistence={
    version:1,key:CLIENT_KEY,projectUrl:PROJECT_URL,getClient:getClient,
    normalizeEvent:normalizeEvent,getCurrentUser:getCurrentUser,signUp:signUp,signIn:signIn,signOut:signOut,
    syncEvent:syncEvent,syncEvents:syncEvents,loadEvents:loadEvents,upsertProfile:upsertProfile,
    loadProfile:loadProfile,bootstrap:bootstrap,isConfigured:function(){return !!PROJECT_URL&&!!PUBLISHABLE_KEY;}
  };
  window.addEventListener('placurso:progress',function(event){
    syncEvent(event&&event.detail?event.detail:null).catch(function(){});
  });

  function bootstrapWhenReady(){
    var Learning=window.PlacursoAnnanLearningCore;
    if(!Learning){setTimeout(bootstrapWhenReady,500);return;}
    var state=null;
    try{state=JSON.parse(localStorage.getItem('placurso_annan_learning_v1')||'null');}catch(e){state=null;}
    bootstrap(Learning,state).then(function(result){
      window.dispatchEvent(new CustomEvent('placurso:annan-persistence-status',{detail:{ok:!!(result&&result.ok),count:result&&result.events?result.events.length:0}}));
    }).catch(function(){
      window.dispatchEvent(new CustomEvent('placurso:annan-persistence-status',{detail:{ok:false}}));
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bootstrapWhenReady); else setTimeout(bootstrapWhenReady,0);
})();

/* PLACURSO_ANNAN_COMMUNITY_ACCESS */
(function(root){
  'use strict';
  var KEY='placurso_community_access_v1';
  var REFERRAL_TARGET=5;
  function fresh(){return {status:'visitor',referrals:0,referralIds:[],registered:false,profile:null,updatedAt:0};}
  function read(storage){try{var s=storage||root.localStorage;var x=JSON.parse(s.getItem(KEY)||'null');return x&&typeof x==='object'?Object.assign(fresh(),x):fresh();}catch(e){return fresh();}}
  function write(state,storage){var s=storage||root.localStorage;var next=Object.assign(fresh(),state,{updatedAt:Date.now()});s.setItem(KEY,JSON.stringify(next));return next;}
  function addReferral(id,storage){var state=read(storage),token=String(id||'').trim();if(!token)return {state:state,added:false};if(state.referralIds.indexOf(token)>=0)return {state:state,added:false};state.referralIds=state.referralIds.concat(token);state.referrals=state.referralIds.length;return {state:write(state,storage),added:true};}
  function register(profile,storage){var state=read(storage);state.status='member';state.registered=true;state.profile=profile||{};return write(state,storage);}
  function canEnterStudent(state){return !!(state&&state.status==='member'&&state.registered);}
  function hasReferralThreshold(state){return !!(state&&Number(state.referrals)>=REFERRAL_TARGET);}
  function markVerifiedReferral(id,storage){return addReferral('verified:'+String(id||''),storage);}
  var api={KEY:KEY,REFERRAL_TARGET:REFERRAL_TARGET,fresh:fresh,read:read,write:write,addReferral:addReferral,markVerifiedReferral:markVerifiedReferral,register:register,canEnterStudent:canEnterStudent,hasReferralThreshold:hasReferralThreshold};
  root.PlacursoCommunityAccess=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* PLACURSO_ANNAN_PSYCHOTECHNICAL */
(function(root){
  'use strict';
  var QUESTIONS=[
    {id:'q1',text:'Quando surge um problema novo, o que fazes primeiro?',options:['Observo antes de agir','Ajo imediatamente','Peço que alguém decida'],correct:0,skill:'decision'},
    {id:'q2',text:'Qual sequência completa melhor: 2 · 4 · 6 · ?',options:['7','8','10'],correct:1,skill:'pattern'},
    {id:'q3',text:'Tens pouco tempo e duas tarefas importantes. O melhor começo é:',options:['Escolher ao acaso','Definir prioridade e tempo','Desistir das duas'],correct:1,skill:'focus'},
    {id:'q4',text:'Uma informação parece contraditória. O mais seguro é:',options:['Confirmar o contexto','Ignorar','Espalhar a informação'],correct:0,skill:'reasoning'},
    {id:'q5',text:'Num desafio difícil, depois de errar, preferes:',options:['Parar','Analisar o erro e tentar outra abordagem','Culpar o desafio'],correct:1,skill:'adaptation'},
    {id:'q6',text:'Se tens 100 e gastas 30, quanto resta?',options:['60','70','80'],correct:1,skill:'finance'},
    {id:'q7',text:'Quando não tens informação suficiente para decidir:',options:['Reconheço a incerteza e procuro mais dados','Invento uma resposta','Decido sempre pelo impulso'],correct:0,skill:'judgment'}
  ];
  function questions(){return QUESTIONS.map(function(q){return {id:q.id,text:q.text,options:q.options,skill:q.skill};});}
  function complete(answers){
    var a=answers||{};var correct=0;QUESTIONS.forEach(function(q){if(Number(a[q.id])===q.correct)correct++;});
    var band=correct<=2?'explorar':correct<=4?'desenvolver':correct<=6?'avancar':'dominio';
    return {completed:Object.keys(a).filter(function(k){return QUESTIONS.some(function(q){return q.id===k;});}).length===7,questions:7,correct:correct,score:Math.round(correct/7*100),band:band};
  }
  var api={questions:questions,complete:complete};root.PlacursoPsychotechnical=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* PLACURSO_ANNAN_BIBLE_LEARNING */
(function(root){
  'use strict';
  var MISSIONS=[
    {level:1,title:'Primeiros passos',items:[
      {q:'Quem construiu a arca?',o:['Noé','Moisés','Pedro'],a:0,why:'Noé recebeu a orientação para construir a arca.'},
      {q:'Qual é o primeiro livro da Bíblia?',o:['Êxodo','Génesis','Salmos'],a:1,why:'Génesis abre a Bíblia e apresenta o início da criação e da história bíblica.'},
      {q:'O que Jesus ensinou sobre amar o próximo?',o:['É um princípio central','É opcional','Só vale para amigos'],a:0,why:'Amar o próximo é apresentado por Jesus como um princípio fundamental.'}
    ]},
    {level:2,title:'Histórias e princípios',items:[
      {q:'Quem liderou Israel na saída do Egito?',o:['David','Moisés','Salomão'],a:1,why:'Moisés liderou o povo de Israel na saída do Egito.'},
      {q:'A parábola do bom samaritano destaca principalmente:',o:['Compaixão pelo próximo','Riqueza','Competição'],a:0,why:'A história ensina a agir com misericórdia e cuidado.'},
      {q:'O que caracteriza uma decisão sábia?',o:['Impulso','Considerar consequências e princípios','Ignorar os outros'],a:1,why:'Sabedoria envolve discernimento, contexto e responsabilidade.'}
    ]},
    {level:3,title:'Compreender e aplicar',items:[
      {q:'Quando uma pessoa enfrenta um conflito, qual atitude está mais próxima do ensino cristão?',o:['Buscar reconciliação e verdade','Aumentar o conflito','Nunca ouvir'],a:0,why:'Reconciliação, verdade e amor são valores importantes no ensino cristão.'},
      {q:'Conhecer uma história bíblica é mais útil quando:',o:['Apenas memorizamos nomes','Compreendemos o sentido e refletimos sobre a aplicação','Esquecemos o contexto'],a:1,why:'Aprendizagem profunda liga conhecimento, compreensão e aplicação.'},
      {q:'Ao estudar um texto bíblico difícil, uma boa prática é:',o:['Ler o contexto e comparar passagens','Escolher a primeira interpretação','Ignorar a dúvida'],a:0,why:'Contexto e comparação ajudam a evitar interpretações precipitadas.'}
    ]}
  ];
  function mission(level){return MISSIONS.filter(function(m){return m.level===Number(level);})[0]||MISSIONS[0];}
  function score(level,answers){var m=mission(level),a=answers||[],correct=0;m.items.forEach(function(x,i){if(Number(a[i])===x.a)correct++;});return {level:m.level,title:m.title,questions:m.items.length,correct:correct,score:Math.round(correct/m.items.length*100),passed:correct>=2};}
  var api={mission:mission,score:score};root.PlacursoBibleLearning=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

/* PLACURSO_ANNAN_PRODUCT_FACTORY */
'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlacursoAnnanProductFactory = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const PRODUCT_TYPES = new Set(['ebook', 'course', 'calculator', 'tool']);
  const PLAN = [
    'research',
    'outline',
    'draft',
    'quality-review',
    'pricing',
    'publication-readiness'
  ];

  function text(value, max) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const valueText = String(value).trim();
    return valueText && valueText.length <= max ? valueText : null;
  }

  function normalizeSources(value) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    const output = [];
    value.forEach(function (item) {
      const source = text(item, 256);
      if (source && !seen.has(source)) {
        seen.add(source);
        output.push(source);
      }
    });
    return output;
  }

  function normalizeOpportunity(input) {
    const errors = [];
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { valid: false, errors: ['opportunity-required'], brief: null, plan: [] };
    }

    const id = text(input.id, 128);
    const type = text(input.type, 32);
    const title = text(input.title, 200);
    const audience = text(input.audience, 200);
    const problem = text(input.problem, 1000);
    const promise = text(input.promise, 1000);
    const sources = normalizeSources(input.sources);

    if (!id) errors.push('id-required');
    if (!type) errors.push('type-required');
    else if (!PRODUCT_TYPES.has(type)) errors.push('unsupported-type');
    if (!title) errors.push('title-required');
    if (!audience) errors.push('audience-required');
    if (!problem) errors.push('problem-required');
    if (!promise) errors.push('promise-required');
    if (!sources.length) errors.push('sources-required');

    const valid = errors.length === 0;
    const brief = valid ? {
      id,
      type,
      title,
      audience,
      problem,
      promise,
      sources
    } : null;

    return {
      valid,
      errors,
      brief,
      plan: valid ? PLAN.slice() : []
    };
  }

  return {
    PRODUCT_TYPES: Array.from(PRODUCT_TYPES),
    PLAN: PLAN.slice(),
    normalizeOpportunity
  };
});

/* PLACURSO_ANNAN_INTEGRATION_GATEWAY */
/*
 * Phase 8 — ANNAN Integration Gateway
 *
 * This module is deliberately side-effect free. It provides a stable boundary
 * for future APIs, webhooks, analytics, payments, MCP and channel adapters.
 * It is a capability of the existing ANNAN runtime, not another ANNAN.
 */
(function (global) {
  'use strict';

  const MAX_INTEGRATIONS = 32;
  const MAX_PAYLOAD_KEYS = 40;
  const integrations = new Map();

  function cleanName(value) {
    return String(value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 80);
  }

  function validateIntegration(definition) {
    if (!definition || typeof definition !== 'object') return { ok: false, reason: 'invalid_definition' };
    const name = cleanName(definition.name);
    if (!name) return { ok: false, reason: 'missing_name' };
    if (definition.kind && !['api', 'webhook', 'analytics', 'payment', 'channel', 'mcp', 'automation'].includes(definition.kind)) {
      return { ok: false, reason: 'unsupported_kind' };
    }
    return { ok: true, name };
  }

  function noSecrets(value) {
    if (typeof value === 'string') {
      return !/(secret|api[_-]?key|access[_-]?token|private[_-]?key|service[_-]?role)/i.test(value);
    }
    if (!value || typeof value !== 'object') return true;
    return Object.keys(value).slice(0, MAX_PAYLOAD_KEYS).every((key) => noSecrets(key) && noSecrets(value[key]));
  }

  function register(definition) {
    const check = validateIntegration(definition);
    if (!check.ok) return check;
    if (integrations.size >= MAX_INTEGRATIONS && !integrations.has(check.name)) {
      return { ok: false, reason: 'integration_limit' };
    }
    if (!noSecrets(definition)) return { ok: false, reason: 'secret_like_value_rejected' };
    integrations.set(check.name, Object.freeze({
      name: check.name,
      kind: definition.kind || 'api',
      version: String(definition.version || '1'),
      enabled: definition.enabled !== false,
    }));
    return { ok: true, name: check.name };
  }

  function list() {
    return Array.from(integrations.values()).map((item) => ({ ...item }));
  }

  function dispatch(name, event) {
    const normalized = cleanName(name);
    const integration = integrations.get(normalized);
    if (!integration || !integration.enabled) return { ok: false, reason: 'integration_unavailable' };
    if (!event || typeof event !== 'object' || !noSecrets(event)) {
      return { ok: false, reason: 'unsafe_event' };
    }
    return {
      ok: true,
      queued: false,
      integration: normalized,
      event: String(event.type || 'unknown').slice(0, 80),
      payload: Object.keys(event).slice(0, MAX_PAYLOAD_KEYS),
    };
  }

  // Register Growth as a capability of this ANNAN runtime; the browser gateway remains side-effect free.
  register({ name: 'placurso-growth', kind: 'channel', version: '10.2', enabled: true });

  const gateway = Object.freeze({
    version: '1.0',
    register,
    dispatch,
    list,
    validateIntegration,
    noSecrets,
  });

  global.PlacursoAnnanIntegrationGateway = gateway;
})(typeof window !== 'undefined' ? window : globalThis);

/* PLACURSO_ANNAN_EXECUTION_ENGINE */
/*
 * Phase 9 — ANNAN Execution Engine
 *
 * Bounded, deterministic and side-effect free. This is a capability of the
 * existing ANNAN runtime. External work is intentionally deferred to the
 * Phase 8 Integration Gateway.
 */
(function (global) {
  'use strict';

  const MAX_HISTORY = 120;
  const tasks = new Map();
  const priorities = ['low', 'normal', 'high', 'critical'];

  function cleanId(value) {
    return String(value || '').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  }

  function cleanIntegration(value) {
    return String(value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 80);
  }

  function hasUnsafeText(value) {
    return typeof value === 'string' && /(secret|api[_-]?key|access[_-]?token|private[_-]?key|service[_-]?role)/i.test(value);
  }

  function safeValue(value, depth) {
    if (depth > 3 || hasUnsafeText(value)) return false;
    if (!value || typeof value !== 'object') return true;
    return Object.keys(value).slice(0, 40).every((key) => !hasUnsafeText(key) && safeValue(value[key], depth + 1));
  }

  function validate(input) {
    if (!input || typeof input !== 'object') return { ok: false, reason: 'invalid_task' };
    const id = cleanId(input.id);
    if (!id) return { ok: false, reason: 'missing_id' };
    if (!String(input.objective || '').trim()) return { ok: false, reason: 'invalid_objective' };
    if (!safeValue(input, 0)) return { ok: false, reason: 'unsafe_task' };
    if (input.priority && !priorities.includes(input.priority)) return { ok: false, reason: 'invalid_priority' };
    if (input.integration && !cleanIntegration(input.integration)) return { ok: false, reason: 'invalid_integration' };
    return { ok: true, id };
  }

  function trimHistory() {
    while (tasks.size > MAX_HISTORY) {
      const first = tasks.keys().next().value;
      tasks.delete(first);
    }
  }

  function create(input) {
    const check = validate(input);
    if (!check.ok) return check;
    if (tasks.has(check.id)) return { ok: false, reason: 'duplicate_task' };
    tasks.set(check.id, {
      id: check.id,
      objective: String(input.objective).trim().slice(0, 240),
      priority: input.priority || 'normal',
      integration: input.integration ? cleanIntegration(input.integration) : null,
      eventType: input.eventType ? String(input.eventType).trim().slice(0, 80) : null,
      event: input.event && typeof input.event === 'object' ? { ...input.event } : null,
      sensitive: input.sensitive === true,
      approved: input.sensitive !== true,
      status: 'pending',
      createdAt: Date.now(),
      result: null,
    });
    trimHistory();
    return { ok: true, task: { ...tasks.get(check.id) } };
  }

  function get(id) {
    const task = tasks.get(cleanId(id));
    return task ? { ...task } : null;
  }

  function list() {
    return Array.from(tasks.values()).map((task) => ({ ...task }));
  }

  function approve(id) {
    const task = tasks.get(cleanId(id));
    if (!task) return { ok: false, reason: 'task_not_found' };
    task.approved = true;
    return { ok: true, task: { ...task } };
  }

  function start(id) {
    const task = tasks.get(cleanId(id));
    if (!task) return { ok: false, reason: 'task_not_found' };
    if (task.status !== 'pending') return { ok: false, reason: 'invalid_state' };
    if (!task.approved) return { ok: false, reason: 'approval_required' };
    task.status = 'running';
    task.startedAt = Date.now();
    return { ok: true, task: { ...task } };
  }

  function complete(id, result) {
    const task = tasks.get(cleanId(id));
    if (!task) return { ok: false, reason: 'task_not_found' };
    if (task.status !== 'running') return { ok: false, reason: 'invalid_state' };
    if (!safeValue(result, 0)) return { ok: false, reason: 'unsafe_result' };
    task.status = 'completed';
    task.result = result == null ? null : { ...result };
    task.completedAt = Date.now();
    return { ok: true, task: { ...task } };
  }

  function fail(id, reason) {
    const task = tasks.get(cleanId(id));
    if (!task) return { ok: false, reason: 'task_not_found' };
    if (task.status !== 'running') return { ok: false, reason: 'invalid_state' };
    task.status = 'failed';
    task.result = { reason: String(reason || 'execution_failed').slice(0, 120) };
    task.completedAt = Date.now();
    return { ok: true, task: { ...task } };
  }

  global.PlacursoAnnanExecutionEngine = Object.freeze({
    version: '1.0',
    create,
    get,
    list,
    approve,
    start,
    complete,
    fail,
    validate,
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* PLACURSO_ANNAN_EXECUTION_GATEWAY_ADAPTER */
/*
 * Phase 9.2 — ANNAN Execution Engine ↔ Integration Gateway adapter
 *
 * Bounded and side-effect free. It coordinates the existing execution engine
 * and gateway contracts but performs no external network/API calls.
 */
(function (global) {
  'use strict';

  function execute(taskId) {
    const Engine = global.PlacursoAnnanExecutionEngine;
    const Gateway = global.PlacursoAnnanIntegrationGateway;
    if (!Engine || !Gateway) return { ok: false, reason: 'runtime_dependency_missing' };

    const task = Engine.get(taskId);
    if (!task) return { ok: false, reason: 'task_not_found' };
    if (!task.integration) return { ok: false, reason: 'missing_integration' };

    const started = Engine.start(task.id);
    if (!started.ok) return { ok: false, reason: started.reason };

    const event = task.event && typeof task.event === 'object'
      ? { ...task.event }
      : { type: task.eventType || 'annan.execution' };

    const dispatched = Gateway.dispatch(task.integration, event);
    if (!dispatched.ok) {
      Engine.fail(task.id, dispatched.reason);
      return { ok: false, reason: dispatched.reason, status: 'failed' };
    }

    const result = {
      integration: dispatched.integration,
      event: dispatched.event,
      payloadKeys: dispatched.payload,
      queued: dispatched.queued === true,
      adapter: 'phase9.2',
    };
    const completed = Engine.complete(task.id, result);
    if (!completed.ok) return { ok: false, reason: completed.reason };

    return {
      ok: true,
      status: completed.task.status,
      integration: dispatched.integration,
      event: dispatched.event,
      taskId: task.id,
    };
  }

  global.PlacursoAnnanExecutionGatewayAdapter = Object.freeze({
    version: '1.0',
    execute,
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* PLACURSO_ANNAN_AUTONOMOUS_WORKFLOW */
/*
 * Phase 9.3 — ANNAN Autonomous Workflow
 *
 * Bounded orchestration for the existing ANNAN Execution Engine. It runs an
 * ordered task plan one step at a time, verifies each local result, stops on
 * failure, and returns an auditable summary. No external calls are performed.
 */
(function (global) {
  'use strict';

  const MAX_STEPS = 32;

  function cleanId(value) {
    return String(value || '').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  }

  function safeText(value, max) {
    return String(value || '').trim().slice(0, max);
  }

  function validate(input) {
    if (!input || typeof input !== 'object') return { ok: false, reason: 'invalid_workflow' };
    const id = cleanId(input.id);
    if (!id) return { ok: false, reason: 'missing_id' };
    if (!safeText(input.objective, 240)) return { ok: false, reason: 'invalid_objective' };
    if (!Array.isArray(input.tasks) || input.tasks.length === 0) return { ok: false, reason: 'missing_tasks' };
    if (input.tasks.length > MAX_STEPS) return { ok: false, reason: 'step_limit' };
    return { ok: true, id };
  }

  function verifyResult(result) {
    return !!result && typeof result === 'object' && result.ok === true && !!result.task && result.task.status === 'completed';
  }

  function run(input) {
    const check = validate(input);
    if (!check.ok) return check;

    const Engine = global.PlacursoAnnanExecutionEngine;
    if (!Engine) return { ok: false, reason: 'execution_engine_missing' };

    const sensitive = input.sensitive === true;
    if (sensitive && input.approved !== true) return { ok: false, reason: 'approval_required' };

    const workflowId = check.id;
    const steps = input.tasks.slice(0, MAX_STEPS);
    const summary = {
      ok: true,
      id: workflowId,
      objective: safeText(input.objective, 240),
      status: 'completed',
      total: steps.length,
      completed: 0,
      failed: 0,
      skipped: 0,
      results: [],
    };

    for (let index = 0; index < steps.length; index += 1) {
      const step = steps[index] || {};
      const stepId = cleanId(step.id || `step-${index + 1}`);
      if (!stepId) {
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, status: 'failed', reason: 'invalid_step_id' });
        break;
      }

      const taskId = `${workflowId}:${stepId}`;
      const taskSensitive = sensitive || step.sensitive === true;
      if (step.sensitive === true && !sensitive) {
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, taskId, status: 'failed', reason: 'approval_required' });
        break;
      }

      const created = Engine.create({
        id: taskId,
        objective: safeText(step.objective || `Workflow step ${index + 1}`, 240),
        priority: step.priority,
        integration: step.integration,
        eventType: step.eventType,
        event: step.event,
        sensitive: taskSensitive,
      });

      if (!created.ok) {
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, taskId, status: 'failed', reason: created.reason });
        break;
      }

      if (taskSensitive && input.approved === true) {
        const approved = Engine.approve(taskId);
        if (!approved.ok) {
          summary.status = 'failed';
          summary.failed += 1;
          summary.skipped = steps.length - index - 1;
          summary.results.push({ index, taskId, status: 'failed', reason: approved.reason });
          break;
        }
      }

      const started = Engine.start(taskId);
      if (!started.ok) {
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, taskId, status: 'failed', reason: started.reason });
        break;
      }

      if (step.fail === true) {
        Engine.fail(taskId, 'workflow_step_failed');
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, taskId, status: 'failed', reason: 'workflow_step_failed' });
        break;
      }

      const completed = Engine.complete(taskId, {
        workflowId,
        stepId,
        index,
        verified: true,
        execution: 'local',
      });

      if (!verifyResult(completed)) {
        summary.status = 'failed';
        summary.failed += 1;
        summary.skipped = steps.length - index - 1;
        summary.results.push({ index, taskId, status: 'failed', reason: completed.reason || 'verification_failed' });
        break;
      }

      summary.completed += 1;
      summary.results.push({ index, taskId, status: 'completed', verified: true });
    }

    return summary;
  }

  global.PlacursoAnnanAutonomousWorkflow = Object.freeze({
    version: '1.0',
    validate,
    verifyResult,
    run,
  });
})(typeof window !== 'undefined' ? window : globalThis);

/* PLACURSO_COMMUNITY_FUNCTIONAL_FLOW_V1 */

(function(){
  function boot(){
    var hub=document.querySelector('.pch-games-hub');
    if(!hub || document.querySelector('.plc-community-shell')) return;
    var Access=window.PlacursoCommunityAccess, Psych=window.PlacursoPsychotechnical, Bible=window.PlacursoBibleLearning, Persistence=window.PlacursoAnnanPersistence;
    if(!Access||!Psych||!Bible) return;
    var authenticatedUser=null;
    var GAME_KEY='placurso_phase3a_games_v1', CRYPTO_KEY='placurso_crypto_learning_v2', LEARNING_KEY='placurso_annan_learning_v1';
    var shell=document.createElement('section'); shell.className='plc-community-shell';
    var style=document.createElement('style'); style.textContent=`
      .plc-community-shell{margin:0 auto 16px;padding:12px;border:1px solid #ddd2c1;border-radius:20px;background:#fffdf8;color:#202a24;box-shadow:0 10px 26px rgba(20,30,25,.06)}
      .plc-community-hero{padding:16px;border-radius:17px;background:#202a24;color:#fff8ec}.plc-community-kicker{font-size:8px;font-weight:900;letter-spacing:1.5px;color:#ddc99f}.plc-community-hero h1{margin:6px 0;font-size:clamp(24px,7vw,34px);line-height:1.05}.plc-community-hero p{margin:0;color:#e9e0d1;font-size:11px;line-height:1.45}.plc-community-btn{width:100%;min-height:46px;border:0;border-radius:12px;margin-top:12px;background:#a43d2f;color:white;font-weight:900;font-size:12px}.plc-community-section{margin-top:12px}.plc-community-title{display:flex;justify-content:space-between;align-items:end;gap:8px;margin:0 2px 7px}.plc-community-title strong{font-size:14px}.plc-community-title span{font-size:8px;color:#786f62}.plc-challenge-row{display:flex;gap:8px;overflow:auto;padding:2px 1px 6px;scroll-snap-type:x mandatory}.plc-challenge-card{flex:0 0 154px;min-height:108px;border:1px solid #ded4c5;border-radius:14px;background:white;padding:11px;text-align:left;scroll-snap-align:start}.plc-challenge-card button{width:100%;height:100%;border:0;background:transparent;text-align:left;padding:0;color:inherit}.plc-challenge-card b{display:block;font-size:11px}.plc-challenge-card small{display:block;margin-top:6px;color:#746d63;font-size:8px;line-height:1.35}.plc-tag{display:inline-block;margin-bottom:7px;padding:4px 6px;border-radius:999px;background:#eee5d6;font-size:7px;font-weight:900}.plc-lock{font-size:8px;color:#a43d2f;font-weight:900}.plc-mini{padding:12px;border:1px solid #ded4c5;border-radius:14px;background:#fbf7ef}.plc-mini h3{margin:0 0 5px;font-size:14px}.plc-mini p{margin:0;color:#6f685d;font-size:9px;line-height:1.45}.plc-mini button,.plc-member-card button{margin-top:9px;min-height:40px;width:100%;border:1px solid #d5c9b8;border-radius:10px;background:#fff;font-weight:900;color:#202a24}.plc-footer-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px}.plc-footer-actions a,.plc-footer-actions button{display:flex;align-items:center;justify-content:center;min-height:40px;border:1px solid #d8cdbc;border-radius:10px;background:white;color:#202a24;text-decoration:none;font-size:9px;font-weight:900}.plc-member{display:none}.plc-member.is-visible{display:block}.plc-public.is-hidden{display:none}.plc-member-head{padding:14px;border-radius:15px;background:#202a24;color:white}.plc-member-head h2{margin:4px 0;font-size:20px}.plc-member-head p{margin:0;color:#e6ddcf;font-size:9px}.plc-member-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.plc-member-card{padding:11px;border:1px solid #ded4c5;border-radius:13px;background:white}.plc-member-card strong{display:block;font-size:10px}.plc-member-card span{display:block;margin-top:4px;color:#756d62;font-size:8px}.plc-experience{display:none;position:relative;margin-top:10px;padding:14px;border:1px solid #d9cdbb;border-radius:16px;background:#fff}.plc-experience.is-visible{display:block}.plc-experience h3{margin:0 0 5px;font-size:17px}.plc-experience p{margin:0;color:#6f685e;font-size:9px;line-height:1.45}.plc-q{margin-top:10px;padding:10px;border-radius:12px;background:#faf5eb}.plc-q b{display:block;font-size:10px;line-height:1.4}.plc-opt{display:block;width:100%;margin-top:6px;min-height:39px;border:1px solid #d9cebd;border-radius:9px;background:white;text-align:left;padding:8px;font-size:9px}.plc-result{margin-top:10px;padding:11px;border-radius:12px;background:#202a24;color:#fff;font-size:10px;line-height:1.45}.plc-result button{margin-top:8px;width:100%;min-height:38px;border:0;border-radius:9px;background:#d8c59f;color:#202a24;font-weight:900}.plc-modal{position:fixed;inset:0;z-index:99999;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:10px}.plc-modal.is-visible{display:flex}.plc-modal-box{width:min(520px,100%);max-height:90vh;overflow:auto;border-radius:18px;background:#fffdf8;padding:15px;color:#202a24}.plc-modal-box h3{margin:0 0 5px;font-size:19px}.plc-modal-box p{font-size:9px;color:#6f685e;line-height:1.45}.plc-form input{display:block;width:100%;box-sizing:border-box;margin-top:7px;padding:11px;border:1px solid #d8cebe;border-radius:9px}.plc-invite-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:10px 0}.plc-invite{padding:8px 2px;border:1px solid #d8cebe;border-radius:8px;text-align:center;font-size:8px}.plc-invite.sent{background:#eee5d6;border-color:#cdbb9f}.plc-muted{font-size:8px!important}.plc-auth-message{min-height:16px;margin-top:8px;color:#a43d2f;font-size:9px;line-height:1.4}.plc-auth-link{display:block;margin-top:10px;border:0;background:transparent;color:#8b382d;text-decoration:underline;font-size:10px;font-weight:800}.plc-annan-note{margin-top:8px;padding:10px;border-radius:10px;background:#f3ecdf;font-size:9px;line-height:1.45}.plc-community-hide{display:none!important}@media(max-width:380px){.plc-challenge-card{flex-basis:142px}.plc-member-grid{grid-template-columns:1fr}}
    `; document.head.appendChild(style);
    shell.innerHTML=`<div class="plc-public"><div class="plc-community-hero"><div class="plc-community-kicker">PLACURSO · COMUNIDADE</div><h1>Entra. Experimenta. Descobre.</h1><p>Um espaço para ocupar a mente, divertir-te, aprender e descobrir novas capacidades.</p><button class="plc-community-btn" id="plcPsychStart">🧠 Fazer o desafio de 7 perguntas</button></div>
      <div class="plc-community-section"><div class="plc-community-title"><strong>Centro de Desafios</strong><span>escolhe uma experiência</span></div><div class="plc-challenge-row">
        <div class="plc-challenge-card"><button data-public-game="memoria"><span class="plc-tag">🧠 MENTE</span><b>Memória em cadeia</b><small>Observa, lembra e reconstrói a sequência.</small><small>▶ Experimentar</small></button></div>
        <div class="plc-challenge-card"><button data-gated="reflexo"><span class="plc-tag">🎯 FOCO</span><b>Reflexo rápido</b><small>Responde ao sinal certo no momento certo.</small><small class="plc-lock">🔒 Continua na comunidade</small></button></div>
        <div class="plc-challenge-card"><button data-gated="dinheiro"><span class="plc-tag">💰 DINHEIRO</span><b>Decisão financeira</b><small>Treina preço, margem e risco.</small><small class="plc-lock">🔒 Continua na comunidade</small></button></div>
        <div class="plc-challenge-card"><button data-gated="biblia"><span class="plc-tag">✝️ BÍBLIA</span><b>Conhecer Deus</b><small>Aprende histórias, princípios e ensinamentos.</small><small class="plc-lock">🔒 Descobrir</small></button></div>
      </div></div>
      <div class="plc-community-section"><div class="plc-mini"><h3>Acompanhar a tua evolução</h3><p>Guarda o que descobres sobre a tua prática e continua a partir de onde paraste.</p><button id="plcEvolutionCta">Ver como funciona</button></div></div>
      <div class="plc-footer-actions"><a href="https://www.bybit.com" target="_blank" rel="noopener">💱 Bybit</a><button id="plcStudentCta">Área de aluno</button></div></div>
      <div class="plc-member"><div class="plc-member-head"><div class="plc-community-kicker">ÁREA DE ALUNO</div><h2>Olá. Continua a tua jornada.</h2><p>O Centro de Desafios fica aqui no topo para escolheres o próximo passo.</p><button class="plc-community-btn" id="plcSignOut">Terminar sessão</button></div><div class="plc-community-section"><div class="plc-community-title"><strong>Centro de Desafios</strong><span>experiências disponíveis</span></div><div class="plc-member-grid">
        <div class="plc-member-card"><strong>🧠 Tática</strong><span>Memória e raciocínio.</span><button data-member-game="memoria">Abrir</button></div>
        <div class="plc-member-card"><strong>🎯 Foco</strong><span>Reflexo e atenção.</span><button data-member-game="reflexo">Abrir</button></div>
        <div class="plc-member-card"><strong>💰 Dinheiro</strong><span>Decisão e formação Trade.</span><button data-member-game="dinheiro">Abrir</button></div>
        <div class="plc-member-card"><strong>💼 Negócio</strong><span>Escolhas e estratégia.</span><button data-member-game="negocio">Abrir</button></div>
        <div class="plc-member-card"><strong>✝️ Bíblia</strong><span>Aprender e compreender.</span><button data-member-game="biblia">Abrir</button></div>
        <div class="plc-member-card"><strong>📈 Evolução</strong><span>Ver prática e próximos desafios.</span><button id="plcEvolution">Abrir</button></div>
      </div></div><div class="plc-annan-note" id="plcMemberNote"><b>ANNAN:</b> faz uma experiência. Depois do resultado, indica o próximo passo.</div></div>
      <div class="plc-experience" id="plcExperience"></div>`;
    hub.parentNode.insertBefore(shell,hub);
    hub.classList.add('plc-community-hide');
    var modal=document.createElement('div');modal.className='plc-modal';modal.innerHTML='<div class="plc-modal-box" id="plcModalBox"></div>';document.body.appendChild(modal);
    function state(){return Access.read();}
    function openModal(html){document.getElementById('plcModalBox').innerHTML=html;modal.classList.add('is-visible');}
    function closeModal(){modal.classList.remove('is-visible');}
    function authMessage(message){var target=document.getElementById('plcAuthMessage');if(target)target.textContent=message||'';}
    function userDisplayName(user,fallback){
      var metadata=user&&user.user_metadata?user.user_metadata:{};
      var candidate=fallback||metadata.full_name||metadata.name||(user&&user.email?user.email.split('@')[0]:'Aluno');
      return String(candidate||'Aluno').trim().slice(0,80)||'Aluno';
    }
    function localLearningState(){
      try{var saved=JSON.parse(localStorage.getItem(LEARNING_KEY)||'null');return saved&&typeof saved==='object'?saved:{version:1,events:[],processedIds:[]};}
      catch(e){return {version:1,events:[],processedIds:[]};}
    }
    function syncStudentLearning(){
      if(!Persistence||!window.PlacursoAnnanLearningCore)return Promise.resolve({ok:false,reason:'adapter_unavailable'});
      var local=localLearningState();
      return Persistence.syncEvents(local.events||[]).then(function(sync){
        return Persistence.bootstrap(window.PlacursoAnnanLearningCore,local).then(function(boot){
          var ok=!!(sync&&sync.ok&&boot&&boot.ok);
          var note=document.getElementById('plcMemberNote');
          if(note)note.textContent=ok
            ?'ANNAN: sessão autenticada. Histórico sincronizado com a tua conta e disponível noutros dispositivos.'
            :'ANNAN: sessão autenticada. O histórico local continua disponível; a sincronização será repetida quando a ligação estiver disponível.';
          return {ok:ok,sync:sync,bootstrap:boot};
        });
      }).catch(function(){
        var note=document.getElementById('plcMemberNote');
        if(note)note.textContent='ANNAN: sessão autenticada. O histórico local continua disponível; não foi possível sincronizar agora.';
        return {ok:false,reason:'sync_failed'};
      });
    }
    function activateMember(user,preferredName){
      if(!user||!user.id){authMessage('Não foi possível validar a sessão. Entra novamente.');return false;}
      authenticatedUser=user;
      var name=userDisplayName(user,preferredName);
      Access.register({name:name,email:user.email||null},localStorage);
      var heading=shell.querySelector('.plc-member-head h2');
      if(heading)heading.textContent='Olá, '+name+'. Continua a tua jornada.';
      closeModal();
      showMember();
      syncStudentLearning();
      return true;
    }
    function login(){
      openModal('<h3>Entrar na Área de Aluno</h3><p>Usa o email e a palavra-passe da tua conta Placurso.</p><div class="plc-form"><input id="plcLoginEmail" placeholder="Gmail ou e-mail" type="email" autocomplete="email"><input id="plcLoginPassword" placeholder="Palavra-passe" type="password" autocomplete="current-password"><button class="plc-community-btn" id="plcLoginSubmit">Entrar</button><div class="plc-auth-message" id="plcAuthMessage" role="status" aria-live="polite"></div><button class="plc-auth-link" id="plcShowSignup">Ainda não tenho conta</button></div>');
      document.getElementById('plcLoginSubmit').onclick=function(){
        var email=document.getElementById('plcLoginEmail').value.trim(),password=document.getElementById('plcLoginPassword').value;
        if(!email||!password){authMessage('Preenche o email e a palavra-passe.');return;}
        if(!Persistence){authMessage('O serviço de autenticação não está disponível. Tenta novamente mais tarde.');return;}
        var button=document.getElementById('plcLoginSubmit');button.disabled=true;button.textContent='A validar...';
        Persistence.signIn(email,password).then(function(result){
          if(!result.ok){button.disabled=false;button.textContent='Entrar';authMessage(result.reason==='unauthenticated'?'Não foi possível validar a sessão.':(result.reason||'Credenciais inválidas.'));return;}
          activateMember(result.user);
        }).catch(function(){button.disabled=false;button.textContent='Entrar';authMessage('Não foi possível iniciar sessão. Verifica a ligação e tenta novamente.');});
      };
      document.getElementById('plcShowSignup').onclick=function(){
        closeModal();
        if(Access.hasReferralThreshold(state()))register();else invite('student',null);
      };
    }
    function gameCard(kind){return hub.querySelector('[data-p3a="'+kind+'"]')||hub.querySelector('[data-g="'+kind+'"]');}
    function launchExisting(kind){var card=gameCard(kind);if(!card)return false;card.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){card.click();},120);return true;}
    function psych(){
      var qs=Psych.questions(),i=0,answers={};
      function render(){var q=qs[i];openModal('<h3>🧠 Descobre como pensas</h3><p>São exatamente 7 perguntas. No fim, recebes uma leitura simples da tua experiência.</p><div class="plc-q"><b>'+ (i+1) +'/7 · '+q.text+'</b>'+q.options.map(function(o,n){return '<button class="plc-opt" data-a="'+n+'">'+o+'</button>';}).join('')+'</div>');document.querySelectorAll('#plcModalBox .plc-opt').forEach(function(b){b.onclick=function(){answers[q.id]=Number(b.dataset.a);if(i<6){i++;render();}else{var r=Psych.complete(answers);localStorage.setItem('placurso_psychotechnical_v1',JSON.stringify(r));if(r.completed&&window.dispatchEvent&&typeof CustomEvent==='function'){window.__placursoPsychEventNo=(window.__placursoPsychEventNo||0)+1;window.dispatchEvent(new CustomEvent('placurso:progress',{detail:{id:'psych-'+Date.now()+'-'+window.__placursoPsychEventNo,source:'psychotechnical',game:'psychotechnical',level:'entry',correct:r.correct,total:r.questions}}));}closeModal();invite('psych',r);}};});}
      render();
    }
    function invite(reason,result){
      var s=state();var sent=Number(s.referrals)||0;
      function paint(){s=state();sent=Number(s.referrals)||0;var slots='';for(var i=0;i<5;i++)slots+='<div class="plc-invite '+(i<sent?'sent':'')+'">'+(i<sent?'✓':'○')+' '+(i+1)+'</div>';
        openModal('<h3>🌱 Continua contigo</h3><p>Convida 5 pessoas para descobrirem esta experiência também. Aqui mostramos <b>convites enviados</b>, não fingimos que alguém se inscreveu.</p><div class="plc-invite-grid">'+slots+'</div><button class="plc-community-btn" id="plcShare">Convidar uma pessoa</button><button class="plc-mini" id="plcRegister" '+(sent<5?'disabled':'')+'>Continuar para inscrição</button><p class="plc-muted">'+(sent<5?'Faltam '+(5-sent)+' convite(s) enviados.':'Já podes seguir para a inscrição.')+'</p>');
        var share=document.getElementById('plcShare');share.onclick=function(){var id='invite-'+Date.now();var url=location.origin+location.pathname+'?convite='+encodeURIComponent(id);var text='Vem experimentar o Placurso comigo — um espaço para jogar, aprender e descobrir novas capacidades.';if(navigator.share){navigator.share({title:'Placurso',text:text,url:url}).catch(function(){});}else if(navigator.clipboard){navigator.clipboard.writeText(text+' '+url);}Access.addReferral(id);paint();};
        var reg=document.getElementById('plcRegister');reg.onclick=function(){if(sent>=5)register();};
      }
      paint();
    }
    function register(){
      openModal('<h3>👋 Criar conta Placurso</h3><p>Usa um email válido e cria uma palavra-passe com pelo menos 8 caracteres. A conta guarda a tua evolução entre dispositivos.</p><div class="plc-form"><input id="plcName" placeholder="Nome" autocomplete="name"><input id="plcEmail" placeholder="Gmail ou e-mail" type="email" autocomplete="email"><input id="plcPassword" placeholder="Criar palavra-passe (mínimo 8 caracteres)" type="password" minlength="8" autocomplete="new-password"><button class="plc-community-btn" id="plcFinish">Criar conta e entrar</button><div class="plc-auth-message" id="plcAuthMessage" role="status" aria-live="polite"></div><button class="plc-auth-link" id="plcOpenLogin">Já tenho conta — entrar</button></div>');
      document.getElementById('plcFinish').onclick=function(){
        var name=document.getElementById('plcName').value.trim(),email=document.getElementById('plcEmail').value.trim(),password=document.getElementById('plcPassword').value;
        if(!name||!email||password.length<8){authMessage('Preenche o nome, um email válido e uma palavra-passe com pelo menos 8 caracteres.');return;}
        if(!Persistence){authMessage('O serviço de autenticação não está disponível. Tenta novamente mais tarde.');return;}
        var button=document.getElementById('plcFinish');button.disabled=true;button.textContent='A criar conta...';
        Persistence.signUp(name,email,password).then(function(result){
          if(!result.ok){
            button.disabled=false;button.textContent='Criar conta e entrar';
            if(result.reason==='email_confirmation_required')authMessage('Conta criada. Confirma o email que enviámos e depois regressa para entrar na tua Área de Aluno.');
            else if(result.reason==='account_already_exists')authMessage('Este email já tem uma conta. Usa a opção “Já tenho conta — entrar”.');
            else authMessage(result.reason||'Não foi possível criar a conta. Verifica os dados e tenta novamente.');
            return;
          }
          activateMember(result.user,name);
        }).catch(function(){button.disabled=false;button.textContent='Criar conta e entrar';authMessage('Não foi possível criar a conta. Verifica a ligação e tenta novamente.');});
      };
      document.getElementById('plcOpenLogin').onclick=login;
    }
    function showMember(){if(!authenticatedUser)return login();shell.querySelector('.plc-public').classList.add('is-hidden');shell.querySelector('.plc-member').classList.add('is-visible');window.scrollTo({top:shell.offsetTop-8,behavior:'smooth'});}
    function showPublic(){shell.querySelector('.plc-public').classList.remove('is-hidden');shell.querySelector('.plc-member').classList.remove('is-visible');}
    function gated(kind){if(authenticatedUser){showMember();openExperience(kind);return;}invite('game',null);}
    function biblePanel(){var BIBLE_KEY='placurso_bible_progress_v1';function readBibleProgress(){try{var saved=JSON.parse(localStorage.getItem(BIBLE_KEY)||'null');return saved&&typeof saved==='object'?saved:{nextLevel:1,completed:0};}catch(e){return {nextLevel:1,completed:0};}}var bibleProgress=readBibleProgress();var level=Math.max(1,Math.min(3,Number(bibleProgress.nextLevel)||1)),m= Bible.mission(level),answers=[];function draw(){m=Bible.mission(level);answers=[];openModal('<h3>✝️ '+m.title+'</h3><p>Aprender primeiro. Jogar para compreender.</p>'+m.items.map(function(q,i){return '<div class="plc-q"><b>'+q.q+'</b>'+q.o.map(function(o,n){return '<button class="plc-opt" data-b="'+i+'" data-a="'+n+'">'+o+'</button>';}).join('')+'</div>';}).join('')+'<button class="plc-community-btn" id="plcBibleCheck">Ver resultado</button>');document.querySelectorAll('#plcModalBox .plc-opt').forEach(function(b){b.onclick=function(){answers[Number(b.dataset.b)]=Number(b.dataset.a);document.querySelectorAll('[data-b="'+b.dataset.b+'"]').forEach(function(x){x.style.fontWeight='400';});b.style.fontWeight='900';};});document.getElementById('plcBibleCheck').onclick=function(){var r=Bible.score(level,answers);bibleProgress.completed=Math.max(0,Number(bibleProgress.completed)||0)+1;bibleProgress.lastLevel=level;bibleProgress.lastScore=r.score;bibleProgress.nextLevel=r.passed?Math.min(3,level+1):level;try{localStorage.setItem(BIBLE_KEY,JSON.stringify(bibleProgress));}catch(e){}if(window.dispatchEvent&&typeof CustomEvent==='function'){window.dispatchEvent(new CustomEvent('placurso:progress',{detail:{id:'bible-'+Date.now()+'-'+bibleProgress.completed,source:'bible',game:'biblia',level:level,correct:r.correct,total:r.questions,passed:r.passed}}));}document.getElementById('plcModalBox').innerHTML='<h3>Resultado</h3><div class="plc-result">Acertaste '+r.correct+' de '+r.questions+'. '+(r.passed?'Boa base. O próximo nível aprofunda a compreensão.':'Continua a praticar; cada erro pode ensinar alguma coisa.')+'<br><small>'+m.items.map(function(x){return x.why;}).join(' ')+'</small></div><button class="plc-community-btn" id="plcBibleNext">'+(r.passed&&level<3?'Continuar nível '+(level+1):'Voltar à Área de Aluno')+'</button>';document.getElementById('plcBibleNext').onclick=function(){if(r.passed&&level<3){level++;draw();}else closeModal();};};}draw();}
    function openExperience(kind){if(kind==='biblia'){biblePanel();return;}var map={memoria:'memoria',reflexo:'reflexo',dinheiro:'dinheiro',negocio:'negocio'};var exp=document.getElementById('plcExperience');var names={memoria:['🧠 Memória em cadeia','Observa, lembra e reconstrói.'],reflexo:['🎯 Reflexo rápido','Responde ao sinal certo.'],dinheiro:['💰 Decisão financeira','Treina preço, margem e risco.'],negocio:['💼 Mini negócio','Escolhe ações e gere recursos.']};var x=names[kind]||names.memoria;exp.innerHTML='<h3>'+x[0]+'</h3><p>'+x[1]+'</p><div class="plc-result">A experiência abre no motor correspondente. No fim, o teu resultado volta para o teu percurso.</div><button class="plc-community-btn" id="plcLaunch">Começar</button>';exp.classList.add('is-visible');document.getElementById('plcLaunch').onclick=function(){launchExisting(map[kind]||'memoria');};exp.scrollIntoView({behavior:'smooth',block:'center'});}
    function evolution(){
      var p=window.PlacursoAnnanProfileCore,Learning=window.PlacursoAnnanLearningCore;
      function readStored(key){try{var value=JSON.parse(localStorage.getItem(key)||'null');return value&&typeof value==='object'?value:{};}catch(e){return {};}}
      var game=readStored(GAME_KEY),crypto=readStored(CRYPTO_KEY);
      var profile=p?p.deriveAnnanProfile(game,crypto):null;
      var rows='';
      if(profile&&profile.skills){Object.keys(profile.skills).forEach(function(k){var z=profile.skills[k];if(z.score!==null)rows+='<div class="plc-invite sent">'+z.icon+' '+z.label+': '+z.score+'%</div>';});}
      var learning=Learning?Learning.sanitizeLearningState(readStored('placurso_annan_learning_v1')):null;
      var analysis=p&&profile?p.analyseAnnanProfile(profile):null;
      var summary=Learning?Learning.summarizeLearning(learning):{totalEvents:0,averageScore:null};
      var next=Learning?Learning.recommendNextAction(profile,learning,analysis):{action:null,label:'Explorar desafios',reason:'Ainda não há resultados suficientes para sugerir um próximo passo.'};
      var stats=summary.totalEvents+' resultados guardados neste dispositivo'+(summary.averageScore===null?'':' · média geral '+summary.averageScore+'%');
      openModal('<h3>📈 A tua evolução</h3><p>Esta área mostra a prática que realmente realizaste. '+stats+'.</p><div class="plc-invite-grid" style="grid-template-columns:1fr 1fr">'+(rows||'<div class="plc-muted">Ainda não há dados suficientes.</div>')+'</div><div class="plc-annan-note"><b>ANNAN · LEITURA E PRÓXIMO PASSO</b><br>'+next.reason+'</div><button class="plc-community-btn" id="plcNextAction" '+(!next.action?'disabled':'')+'>'+next.label+'</button><button class="plc-mini" id="plcBack">Voltar</button>');
      document.getElementById('plcBack').onclick=closeModal;
      document.getElementById('plcNextAction').onclick=function(){
        if(!next.action)return;
        closeModal();
        if(next.action==='biblia'){biblePanel();return;}
        var target=next.action==='crypto'?'dinheiro':next.action;
        if(['memoria','reflexo','dinheiro','negocio'].indexOf(target)>=0){openExperience(target);return;}
        openExperience('memoria');
      };
    }
    document.getElementById('plcPsychStart').onclick=psych;
    document.getElementById('plcStudentCta').onclick=function(){if(authenticatedUser)showMember();else login();};
    document.getElementById('plcEvolutionCta').onclick=function(){if(authenticatedUser)evolution();else invite('evolution',null);};
    document.getElementById('plcEvolution').onclick=evolution;
    document.getElementById('plcSignOut').onclick=function(){
      if(!Persistence){authenticatedUser=null;showPublic();return;}
      var button=document.getElementById('plcSignOut');button.disabled=true;button.textContent='A terminar...';
      Persistence.signOut().then(function(result){
        if(!result.ok){button.disabled=false;button.textContent='Terminar sessão';var note=document.getElementById('plcMemberNote');if(note)note.textContent='Não foi possível terminar a sessão. Tenta novamente.';return;}
        authenticatedUser=null;
        var current=state();
        Access.write({status:'visitor',registered:false,profile:null,referrals:current.referrals,referralIds:current.referralIds},localStorage);
        showPublic();
      }).catch(function(){button.disabled=false;button.textContent='Terminar sessão';});
    };
    shell.querySelectorAll('[data-public-game]').forEach(function(b){b.onclick=function(){launchExisting(b.dataset.publicGame);};});shell.querySelectorAll('[data-gated]').forEach(function(b){b.onclick=function(){gated(b.dataset.gated);};});shell.querySelectorAll('[data-member-game]').forEach(function(b){b.onclick=function(){openExperience(b.dataset.memberGame);};});
    showPublic();
    if(Persistence&&typeof Persistence.getCurrentUser==='function'){
      Persistence.getCurrentUser().then(function(result){if(result&&result.ok&&result.user)activateMember(result.user);}).catch(function(){showPublic();});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* PLACURSO_PHASE4_PUBLIC_GUARD_V1 */

(function(){
  function boot(){
    if(document.querySelector('.plc-phase4-guard')) return;
    var style=document.createElement('style');
    style.className='plc-phase4-guard';
    style.textContent='.plc-legacy-student-hidden{display:none!important}.plc-external-ad-hidden{display:none!important}a[href*="maads.com"],a[href*="slise.xyz"]{display:none!important}';
    document.head.appendChild(style);
    var Access=window.PlacursoCommunityAccess;
    var legacyText=['Aprender com o ANNAN','A tua evolução fica visível','ANNAN · FASE 3A','ANNAN · FASE 3B','ANNAN · FASE 3D','Laboratório de decisão','Reflexo rápido','Decisão financeira','Mini negócio'];
    var adText=['Anuncie neste espaço publicitário','Web3-Native Marketing Hub','maads.com','slise.xyz','Obtenha uma conta Visa','Obtain a Visa account'];
    function inShell(el){return !!(el&&el.closest&&el.closest('.plc-community-shell'));}
    function isMember(){try{return !!(Access&&Access.canEnterStudent(Access.read()));}catch(e){return false;}}
    function isAAdsElement(el){
      if(!el) return false;
      var node=el.closest?el.closest('a,iframe,ins,div,aside,section'):el;
      var href=((node&&node.getAttribute&&node.getAttribute('href'))||'').toLowerCase();
      var src=((node&&node.getAttribute&&node.getAttribute('src'))||'').toLowerCase();
      var cls=((node&&node.className)||'').toString().toLowerCase();
      return /a-?ads\.com/.test(href)||/a-?ads\.com/.test(src)||/a-?ads\.com/.test(cls);
    }
    function hideLegacy(){
      if(isMember()) return;
      var hub=document.querySelector('.pch-games-hub');
      if(hub && !inShell(hub)) hub.classList.add('plc-legacy-student-hidden');
      document.querySelectorAll('section,article,[role="region"]').forEach(function(el){
        if(inShell(el)) return;
        var t=(el.innerText||'').replace(/\s+/g,' ').trim();
        if(!t || t.length>1400) return;
        if(legacyText.some(function(k){return t.indexOf(k)>=0;})) el.classList.add('plc-legacy-student-hidden');
      });
    }
    function hideAds(){
      document.querySelectorAll('iframe').forEach(function(el){
        if(isAAdsElement(el)) return;
        var src=(el.getAttribute('src')||'').toLowerCase();
        if(src.indexOf('maads.com')>=0||src.indexOf('slise.xyz')>=0||src.indexOf('advert')>=0) el.classList.add('plc-external-ad-hidden');
      });
      document.querySelectorAll('body *').forEach(function(el){
        if(isAAdsElement(el)) return;
        var t=(el.innerText||'').replace(/\s+/g,' ').trim();
        if(adText.some(function(k){return t.toLowerCase().indexOf(k.toLowerCase())>=0;}) && t.length<500){
          var target=el.closest('[style*="position: fixed"], [style*="position:fixed"], aside, [role="dialog"]')||el;
          if(!isAAdsElement(target)) target.classList.add('plc-external-ad-hidden');
        }
      });
    }
    function clean(){hideLegacy();hideAds();}
    clean();
    setTimeout(clean,300);setTimeout(clean,1200);setTimeout(clean,2500);
    new MutationObserver(function(){clean();}).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
