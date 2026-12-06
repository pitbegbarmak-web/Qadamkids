/* Qadamkids: additional independent game. Does not replace existing memory game. */
(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const ASSETS='/static/assets/';
  // Each spot is expressed as [x,y] in relative picture coordinates (0...1).
  // Clicks are accepted on either image half. Adjust spot pairs after a final manual review.
  const puzzles=[
    {id:1,level:'easy',rects:[[65,65,675,405],[65,495,675,838]],size:[736,906],points:[[.17,.12],[.29,.52],[.50,.43],[.84,.51],[.94,.88],[.22,.82],[.63,.74]]},
    {id:2,level:'medium',rects:[[30,202,708,570],[30,582,708,950]],size:[735,1041],points:[[.27,.14],[.50,.11],[.07,.39],[.23,.55],[.39,.41],[.43,.64],[.52,.56],[.63,.63],[.66,.43],[.83,.18],[.81,.48],[.95,.72]]},
    {id:3,level:'easy',rects:[[36,142,701,462],[36,503,701,823]],size:[736,952],points:[[.07,.52],[.19,.17],[.39,.36],[.75,.61],[.89,.40]]},
    {id:4,level:'easy',rects:[[47,207,687,579],[47,611,687,983]],size:[736,1104],points:[[.16,.29],[.68,.18],[.82,.29],[.81,.54],[.47,.72],[.12,.82],[.86,.83]]},
    {id:5,level:'easy',rects:[[39,73,452,267],[39,317,452,511]],size:[490,604],points:[[.24,.13],[.11,.55],[.78,.10],[.85,.56],[.63,.71],[.16,.88]]},
    {id:6,level:'easy',rects:[[65,75,669,446],[65,513,669,853]],size:[736,915],points:[[.14,.35],[.35,.28],[.55,.42],[.80,.18],[.84,.59],[.15,.72],[.90,.91]]},
    // Image 7 contains 23 original differences. This starter pack uses 12 marked
    // check-points; additional exact points can be supplied after visual review.
    {id:7,level:'hard',rects:[[0,0,735,443],[0,538,735,981]],size:[735,1010],points:[[.05,.18],[.22,.04],[.36,.11],[.47,.06],[.64,.11],[.85,.08],[.92,.22],[.80,.37],[.74,.70],[.61,.88],[.40,.56],[.27,.73]]},
    {id:8,level:'easy',rects:[[0,1,486,330],[0,349,486,679]],size:[486,688],points:[[.30,.23],[.66,.37],[.41,.80],[.26,.81],[.77,.19]]}
  ];
  const timeLimit=70;
  const seen=[];
  let game=null,found=new Set(),revealed=false,finished=false,seconds=timeLimit;
  let interval=null,mode='memory';
  const language=()=>document.documentElement.lang==='kk'?'kk':'ru';
  const tr=(ru,kk)=>language()==='kk'?kk:ru;
  const imageUrl=n=>`${ASSETS}spot_${n}.webp`;
  function showTab(which){
    mode=which;
    byId('qgMemoryPanel').hidden=which!=='memory';
    byId('qgSpotPanel').hidden=which!=='spot';
    byId('qgMemoryTab').classList.toggle('is-active',which==='memory');
    byId('qgSpotTab').classList.toggle('is-active',which==='spot');
    byId('qgMemoryTab').setAttribute('aria-pressed',String(which==='memory'));
    byId('qgSpotTab').setAttribute('aria-pressed',String(which==='spot'));
    if(which==='spot'&&!game)startPuzzle();
  }
  function chooseRandom(){
    if(seen.length>=puzzles.length){const previous=game?.id;seen.length=0;if(previous)seen.push(previous);}
    const choices=puzzles.filter(p=>!seen.includes(p.id));
    const choice=choices[Math.floor(Math.random()*choices.length)];
    seen.push(choice.id);return choice;
  }
  function update(){
    if(!game)return;
    byId('qgTimer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    byId('qgTimer').classList.toggle('qg-hurry',seconds<=15);
    byId('qgScore').textContent=`${found.size} / ${game.points.length}`;
    byId('qgDifficulty').textContent=game.level==='medium'?tr('Средняя','Орташа'):game.level==='hard'?tr('Сложная','Күрделі'):tr('Простая','Оңай');
    const container=byId('qgMarks');container.replaceChildren();
    game.points.forEach(([x,y],i)=>{
      if(!found.has(i)&&!revealed)return;
      for(const r of game.rects){
        const xx=(r[0]+(r[2]-r[0])*x)/game.size[0]*100;
        const yy=(r[1]+(r[3]-r[1])*y)/game.size[1]*100;
        const mark=document.createElement('span');mark.className='qg-mark'+(!found.has(i)?' qg-revealed':'');
        mark.style.left=xx+'%';mark.style.top=yy+'%';container.appendChild(mark);
      }
    });
  }
  function setMessage(s){byId('qgMessage').textContent=s;}
  function stopTimer(){if(interval){clearInterval(interval);interval=null;}}
  function startPuzzle(specific=null){
    stopTimer();game=specific||chooseRandom();found=new Set();revealed=false;finished=false;seconds=timeLimit;
    byId('qgPicture').src=imageUrl(game.id);
    byId('qgReveal').disabled=false;
    setMessage(game.id===7?tr('Сложный уровень: найдите 12 отмеченных отличий из 23 на рисунке.','Күрделі деңгей: суреттегі 23 айырмашылықтың белгіленген 12-сін тап.'):
      tr('Нажимай случайно: отмечай реальные отличия!','Айырмашылықтарды мұқият іздеп тап!'));
    update();
    interval=setInterval(()=>{
      if(!game||finished||revealed||mode!=='spot'||document.hidden||!byId('page-games').classList.contains('active'))return;
      seconds=Math.max(0,seconds-1);update();
      if(seconds===0){finished=true;stopTimer();setMessage(tr('Время вышло! Можно посмотреть отличия или попробовать ещё раз.','Уақыт бітті! Айырмашылықтарды көруге немесе қайта көруге болады.'))}
    },1000);
  }
  function reveal(){if(!game)return;revealed=true;finished=true;stopTimer();byId('qgReveal').disabled=true;update();setMessage(tr('Вот отмеченные отличия. Выбирай следующую картинку!','Міне, белгіленген айырмашылықтар. Келесі суретті таңда!'))}
  function hit(event){
    if(!game||finished||revealed)return;
    const image=byId('qgPicture');const bounds=image.getBoundingClientRect();
    if(bounds.width===0||bounds.height===0)return;
    const mx=(event.clientX-bounds.left)/bounds.width*game.size[0];
    const my=(event.clientY-bounds.top)/bounds.height*game.size[1];
    const matchRect=game.rects.find(r=>mx>=r[0]&&mx<=r[2]&&my>=r[1]&&my<=r[3]);
    if(!matchRect)return;
    const u=(mx-matchRect[0])/(matchRect[2]-matchRect[0]);
    const v=(my-matchRect[1])/(matchRect[3]-matchRect[1]);
    const radius=Math.max(.065,22/bounds.width);
    let best=-1,dist=Infinity;
    for(let i=0;i<game.points.length;i++){
      if(found.has(i))continue;
      const [x,y]=game.points[i];const d=Math.hypot((u-x)*1.05,(v-y)*1.05);
      if(d<dist){dist=d;best=i}
    }
    if(best<0||dist>radius){setMessage(tr('Попробуй поискать ещё!', 'Тағы іздеп көр!'));return}
    found.add(best);update();
    if(found.size===game.points.length){finished=true;stopTimer();setMessage(tr('Отлично! Все отмеченные отличия найдены. Можно перейти к следующей картинке!', 'Жарайсың! Барлық белгіленген айырмашылық табылды. Келесі суретке өт!'))}
    else setMessage(tr('Верно! Найдено: ','Дұрыс! Табылды: ')+`${found.size}/${game.points.length}`);
  }
  function init(){
    if(!byId('qgSpotPanel'))return;
    byId('qgMemoryTab').addEventListener('click',()=>showTab('memory'));
    byId('qgSpotTab').addEventListener('click',()=>showTab('spot'));
    byId('qgNext').addEventListener('click',()=>startPuzzle());
    byId('qgAgain').addEventListener('click',()=>startPuzzle(game));
    byId('qgReveal').addEventListener('click',reveal);
    byId('qgFigure').addEventListener('click',hit);
    // Preload game images on demand, to avoid delaying main site and stories.
    showTab('memory');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
