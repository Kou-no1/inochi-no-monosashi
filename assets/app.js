import { setupAtlas } from './atlas.js';
import { animalMode } from './animals.js';
import { activeStops, frameAt, snapWeek } from './time-scale.js';
import { guideHTML } from './guide.js';
import { gardenArt, icon, introArt } from './art.js';
import { places, sceneArt } from './scene.js';
import { openState } from './state.js';

// Listen before boot starts fetching the lesson data. The first claim is
// not an update, but a subsequent controller change in that same tab is.
if(!window.INLINE_DATA && 'serviceWorker' in navigator){
  const workers=navigator.serviceWorker;
  let controller=workers.controller;
  let reloading=false;
  workers.addEventListener('controllerchange',()=>{
    const previous=controller;
    controller=workers.controller;
    if(!previous || !controller || previous===controller || reloading)return;
    reloading=true;
    location.reload();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible' && controller && navigator.onLine){
      workers.getRegistration().then(reg=>reg?.update()).catch(()=>{ /* Retry on next visit. */ });
    }
  });
}

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
const state = openState(()=>localStorage);
const reading = {
  '卵':'たまご','注目':'ちゅうもく','場面目':'ばめんめ','細胞':'さいぼう','上':'うえ','黒':'くろ',
  '左':'ひだり','右':'みぎ','活発':'かっぱつ','後':'ご','外':'そと','力':'ちから','胎児':'たいじ','成長':'せいちょう','図鑑':'ずかん','受精':'じゅせい','母親':'ははおや','血液':'けつえき','身長':'しんちょう','液体':'えきたい','目':'め','教科書':'きょうかしょ','戻':'もど','守':'まも','渡':'わた','届':'とど','動':'うご','流':'なが','体':'からだ',
  '動物':'どうぶつ','場所':'ばしょ','生':'う','使':'つか','水':'みず','例':'れい','形':'かたち','顔':'かお','人':'ひと','受精卵':'じゅせいらん', '心臓':'しんぞう','養分':'ようぶん','子宮':'しきゅう',
  '羊水':'ようすい','母親':'ははおや','児':'じ','週間':'しゅうかん','週':'しゅう','手':'て','足':'あし',
  '小':'ちい','点':'てん','大':'おお','食':'た','育':'そだ','毛':'け','一人一人':'ひとりひとり',
  '間':'あいだ','見':'み','虫':'むし','通':'とお','子':'こ','中':'なか','前':'まえ',
  '回':'かい','打':'う','重':'おも','受':'う','何':'なに','約':'やく'
};
const terms = new RegExp(Object.keys(reading).sort((a,b)=>b.length-a.length).join('|'),'g');
const keys = Object.keys(places);
const naming = '子宮の中で 育つ 子どもを 「たい児」という。 たい児は 「へそのお」を 通して、 養分などを もらっている。';
let atlas, draggingDial=false;
let stops, comparisons, week=0, started=false, sound=false, current='', selected='', resume=null;
let found=new Set(), audio=null, presentation=false, spoken='';
const endWeek=()=>stops.at(-1).week;
const at=id=>stops.find(p=>p.id===id).week;
function label(node,text) {
  if(node.getAttribute('aria-label')===text && node.childNodes.length) return;
  node.setAttribute('aria-label',text);
  const safe = text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const annotate=phrase=>phrase.replace(terms,term=>{
    const kana=reading[term];
    const narrow=kana.length>term.length*2?' class="longReading"':'';
    return `<ruby${narrow}>${term}<rt aria-hidden="true">${kana}</rt></ruby>`;
  });
  // Spaces in captions and the discovery dialog mark safe wrap opportunities even without auto-phrase.
  const markup=node.matches('.caption,#naming,.pairFact')
    ?safe.split(' ').map(part=>`<span class="term">${annotate(part)}</span>`).join('<wbr>')
    :annotate(safe);
  node.innerHTML=node.matches('button,.phaseLabel')?`<span>${markup}</span>`:markup;
}
function speak(text, force=false) {
  if(!sound || !text || (!force && spoken===text)) return;
  spoken=text;
  try {
    if('speechSynthesis' in window && window.SpeechSynthesisUtterance){
      speechSynthesis.cancel();
      const s=new SpeechSynthesisUtterance(text.replace(terms,t=>reading[t])
        .replaceAll('cm','センチメートル').replaceAll('mm','ミリメートル').replaceAll('g','グラム'));
      s.lang='ja-JP'; s.rate=.92;
      speechSynthesis.speak(s);
    } else {
      audio ??= new AudioContext();
      const note=audio.createOscillator(), amp=audio.createGain();
      note.frequency.value=587;
      note.connect(amp).connect(audio.destination);
      amp.gain.setValueAtTime(.04,audio.currentTime);
      amp.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.2);
      note.start(); note.stop(audio.currentTime+.21);
    }
  } catch { $('say').textContent=text; }
}
function setSound(){
  sound=!sound;
  $('sound').setAttribute('aria-pressed',sound);
  $('sound').firstElementChild.innerHTML=icon(sound?'sound':'mute');
  if(sound) speak(current,true);
  else window.speechSynthesis?.cancel();
}

function intro(last=null) {
  started=false; resume=last; week=0; selected=''; found.clear(); spoken='';
  $('openBook').hidden=true;
  $('world').replaceChildren();
  $('start').hidden=false; $('play').hidden=true;
  $('controls').classList.remove('hint');
  const length=frameAt(stops,comparisons,0).lengthText;
  const text=last!==null?'つづきを のぞこう。':'はじまりは、'+(length||'小さな点')+'。';
  label($('catch'),text);
  $('cta').textContent=last!==null?'つづきから':'のぞいてみる';
  $('peek').setAttribute('aria-label',last!==null?'つづきから':'虫めがねで小さな点をのぞいてみる');
  $('restart').hidden=last===null;
  $('drawing').innerHTML=(last===null?introArt():`<svg viewBox="0 0 480 370" aria-hidden="true">${sceneArt(frameAt(stops,comparisons,last),last,stops,'',new Set(),true)}</svg>`);
  $('drawing').classList.toggle('preview',last!==null);
  $('start').classList.toggle('returning',last!==null);
  current=text+' '+$('peek').getAttribute('aria-label');
  syncRail('はじまり');
  $('controls').hidden=false;
}
function syncRail(valueText){
  const progress=100*week/endWeek();
  $('dial').value=progress;
  $('dial').setAttribute('aria-valuetext',valueText);
  $('rail').style.setProperty('--pos',progress+'%');
  $('back').disabled=week===0;
  $('next').disabled=week===endWeek();
}
function measure(f) {
  $('measures').hidden=!(f.lengthText||f.massRatio!==null||f.comparison);
  const prefix=['face','stretch','move','full','birth'].includes(f.stage.id)?'体をのばすと ':'大きさ ';
  $('length').textContent=f.lengthText?prefix+f.lengthText:'';
  $('compare').textContent=f.comparison?'くらべるもの　'+f.comparison.name:'';
  $('weight').hidden=f.massRatio===null;
  $('weightText').textContent=f.massRatio===null?'':(f.weightText?'重さ '+f.weightText:'重さ');
  $('weight').style.setProperty('--mass',(f.massRatio||0)*100+'%');
}
function setupPlaces() {
  for (const k of keys){
    const p=places[k];
    const b=document.createElement('button');
    b.className='lens'; b.dataset.key=k;
    b.style.left=p.x/480*100+'%'; b.style.top=p.y/370*100+'%';
    $('lenses').append(b);
    const item=document.createElement('button');
    item.className='finding'; item.dataset.key=k;
    item.addEventListener('click',()=>find(k));
    $('findings').append(item);
    b.addEventListener('click',()=>find(k));
  }
  let dragging=null;
  $('lenses').addEventListener('pointerdown',e=>{
    const b=e.target.closest('button');
    if(!b || !e.isPrimary || e.button!==0) return;
    dragging=e.pointerId;
    b.setPointerCapture(e.pointerId);
    find(b.dataset.key);
  });
  $('lenses').addEventListener('pointermove',e=>{
    if(dragging!==e.pointerId || $('understand').open) return;
    for(const b of $('lenses').children){
      const r=b.getBoundingClientRect();
      if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<=r.width/2){
        find(b.dataset.key); break;
      }
    }
  });
  $('lenses').addEventListener('lostpointercapture',()=>dragging=null);
  $('lenses').addEventListener('click',e=>{if(e.detail>0)e.stopPropagation()},true);
}
function question(){
  return found.size>=3?'へそのおを 通って 養分が とどくよ。':'なにも 食べていないのに？';
}
function showPlaces(){
  const obs=$('observation');
  if(selected){
    const p=places[selected];
    obs.removeAttribute('aria-label');
    obs.className='found';
    obs.innerHTML='<strong></strong><span></span>';
    label(obs.firstElementChild,p.name);
    label(obs.lastElementChild,p.detail);
    if(selected==='cord' || selected==='placenta'){
      const legend=document.createElement('div');
      legend.className='legend';
      legend.innerHTML='<span>← ● 養分</span>　<span>いらないもの ◆ →</span>';
      obs.append(legend);
    }
    const more=document.createElement('button');
    more.id='details';more.textContent='くわしく';
    more.onclick=()=>atlas.detail(selected,week);
    obs.append(more);
  } else {
    obs.className='question';
    obs.removeAttribute('aria-label'); obs.innerHTML='<span></span>'; label(obs.firstElementChild,question());
  }
  keys.forEach((k,i)=>{
    const done=found.has(k);
    const name=done?places[k].name:['まがったひも','右の赤いところ','水のようなところ','外がわのかべ'][i];
    const lens=$('lenses').children[i], button=$('findings').children[i];
    for(const b of [lens,button]){
      b.setAttribute('aria-label',name+'を虫めがねで調べる');
      b.setAttribute('aria-pressed',selected===k);
      b.classList.toggle('done',done);
    }
    lens.innerHTML=icon(done?'check':'search');
    button.innerHTML=done?'<span></span>':icon(k)+'？';
    if(done) label(button.firstElementChild,name);
  });
}
function find(key){
  if(selected===key || $('understand').open) return;
  const fresh=!found.has(key);
  selected=key;
  found.add(key);
  remember(key);
  paint();
  if(fresh && found.size===3){
    $('understand').showModal();
    speak('わかった！'+naming,true);
  }
}
function bridge(lines) {
  const panel=$('bridge');
  panel.hidden=!lines.length;
  panel.setAttribute('aria-label',lines.join('。'));
  panel.replaceChildren();
  for(const text of lines){
    const row=document.createElement('div');
    row.innerHTML=icon('pencil')+'<span></span>';
    label(row.lastElementChild,text);
    panel.append(row);
  }
}
function paint() {
  const f=frameAt(stops,comparisons,week);
  const end=week===endWeek(), egg=week===0;
  const inspect=week>=at('heart')&&!end;
  const message = f.point?f.point.events[0]:(week<at('heart')?'少しずつ 育つ':'大きく なっていく');
  const title = end?'たんじょう':message;
  $('play').className=egg?'egg':end?'birth':inspect?'inspect':'early';
  $('week').hidden=!f.weekText; $('week').textContent=f.weekText;
  label($('event'),title);
  $('world').innerHTML=sceneArt(f,week,stops,selected,found,reduced.matches);
  $('world').setAttribute('aria-label',egg?'虫めがねで大きく見た受精卵':end?'おくるみの赤ちゃん':('母親の体と子宮ののぞき窓。'+title+
    (inspect&&(found.has('cord')||found.has('placenta'))?'。丸い粒はたい児へ、ひし形の粒はたいばんへもどる。':'')));
  $('lenses').hidden=!inspect;
  $('discovery').hidden=!(inspect||end);
  if(inspect) showPlaces();
  if(end) {
    $('observation').className='birthline'; $('observation').replaceChildren();
    label($('observation'),'大きさは 一人一人 ちがうよ');
  }
  $('findings').hidden=!inspect;
  $('endActions').hidden=!end;
  bridge(egg?['えんぴつで 小さな点を 打ってみよう']:end?[
    f.lengthText?'ものさしで '+f.lengthText+'を はかってみよう':'ものさしで 長さを はかってみよう',
    f.weightText?'水を入れたボトルで '+f.weightText+'を 持ってみよう':'水を入れたボトルを 持ってみよう'
  ]:[]);
  measure(f);
  const details=selected&&inspect?places[selected].name+'。'+places[selected].detail:
    inspect?question():end?'大きさは 一人一人 ちがうよ。':'';
  current=[f.weekText,title,$('length').textContent,f.weightText,details,$('bridge').getAttribute('aria-label')].filter(Boolean).join('。');
  syncRail([f.weekText,title].filter(Boolean).join(' '));
  if(!draggingDial)speak(current);
}
function remember(key) {
  if(presentation)return;
  if(key)state.cards.add(key);
  const stop=stops.find(row=>row.week===week);
  if(stop)state.cards.add(stop.id);
  state.save(week);
}
function change(when, save=true) {
  if(!started){
    $('drawing').replaceChildren();
    $('start').hidden=true; $('play').hidden=false;
    if(!presentation)found=new Set(keys.filter(k=>state.cards.has(k)));
    started=true;
  }
  if(week!==when) selected='';
  week=when;
  $('controls').classList.toggle('hint',week===0 && !draggingDial);
  paint();
  $('openBook').hidden=false;
  if(save && !draggingDial)remember();
}
function begin(last=0){
  const initial=reduced.matches?stops.findLast(p=>p.week<=last).week:last;
  change(initial);
  $('dial').focus({preventScroll:true});
}
function move(to,radius=0){
  const target=snapWeek(stops,to,reduced.matches?Infinity:radius);
  if(target!==week || !started) change(target);
  else syncRail($('dial').getAttribute('aria-valuetext'));
}
function step(dir){
  const row=dir>0?stops.find(p=>p.week>week):stops.findLast(p=>p.week<week);
  if(row) change(row.week);
}
function enableDial(){
  const dial=$('dial');
  const rail=$('rail');
  let active=null, frame=null;
  $('stops').innerHTML=stops.map(p=>`<i style="left:${100*p.week/endWeek()}%"></i>`).join('');
  $('next').onclick=()=>step(1);
  $('back').onclick=()=>step(-1);
  function target(x){
    const {left,width}=rail.getBoundingClientRect();
    const fraction=Math.max(0,Math.min(1,(x-left)/width));
    return {goal:fraction*endWeek(),radius:Math.min(.75,8*endWeek()/width)};
  }
  function preview(){
    frame=null;
    const {goal}=target(active.x);
    const next=snapWeek(stops,goal,reduced.matches?Infinity:0);
    if(next!==week || !started)change(next,false);
    // Keep the handle under the finger even between the drawing's quarter-week steps.
    rail.style.setProperty('--pos',100*goal/endWeek()+'%');
  }
  dial.addEventListener('pointerdown',e=>{
    if(active || !e.isPrimary || e.button!==0)return;
    e.preventDefault();
    dial.focus({preventScroll:true});
    dial.setPointerCapture(e.pointerId);
    active={id:e.pointerId,x:e.clientX};
    draggingDial=true;
    $('controls').classList.remove('hint');
    preview();
  });
  dial.addEventListener('pointermove',e=>{
    if(active?.id!==e.pointerId)return;
    active.x=e.clientX;
    if(frame===null)frame=requestAnimationFrame(preview);
  });
  function finish(e){
    if(active?.id!==e.pointerId)return;
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    // A fast release can arrive before the next animation frame.
    const {goal,radius}=target(e.type==='pointerup'?e.clientX:active.x);
    active=null;
    move(goal,radius);
    draggingDial=false;
    $('controls').classList.toggle('hint',week===0);
    remember();
    speak(current);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    dial.addEventListener(type,finish);
  }
  dial.addEventListener('input',()=>{
    if(active===null)move(dial.value/100*endWeek());
    else dial.value=week/endWeek()*100;
  });
  dial.addEventListener('keydown',e=>{
    const dir={ArrowRight:1,ArrowUp:1,ArrowDown:-1,ArrowLeft:-1}[e.key];
    if(dir){
      e.preventDefault();
      if(reduced.matches) step(dir);
      else move(week+dir);
    } else if(['PageUp','PageDown','Home','End'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Home') change(0);
      else if(e.key==='End') change(endWeek());
      else step(e.key==='PageUp'?1:-1);
    }
  });
  reduced.addEventListener('change',()=>{
    if(started && $('animalMode').hidden)change(reduced.matches?stops.findLast(p=>p.week<=week).week:week);
  });
}
function enableLoupe() {
  const b=$('peek');
  let start=null;
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || resume!==null || !e.target.closest('#drawing'))return;
    b.setPointerCapture(e.pointerId);
    const r=$('introArt').getBoundingClientRect();
    start={x:e.clientX,y:e.clientY,scale:Math.min(r.width/620,r.height/346),id:e.pointerId};
    b.classList.add('drag');
  });
  b.addEventListener('pointermove',e=>{
    if(start?.id!==e.pointerId)return;
    const x=Math.min(50,Math.max(-235,(e.clientX-start.x)/start.scale));
    const y=Math.min(60,Math.max(-30,(e.clientY-start.y)/start.scale));
    $('glassMove').setAttribute('transform',`translate(${x} ${y})`);
    if(Math.hypot(x+152,y-32)<62){start=null; b.classList.remove('drag'); begin();}
  });
  b.addEventListener('lostpointercapture',()=>{
    start=null; b.classList.remove('drag'); $('glassMove')?.removeAttribute('transform');
  });
  b.onclick=()=>{if(!started) begin(resume??0)};
}
function togglePresent() {
  const prev=presentation;
  presentation=!prev;
  document.body.classList.toggle('project',presentation);
  $('adults').lastElementChild.textContent=presentation?'提示を終える':'先生・保護者';
  $('adults').setAttribute('aria-label',$('adults').lastElementChild.textContent);
  if(presentation){
    $('animalMode').hidden=true;
    $('guide').close();
    intro();
  } else {
    intro(state.resume);
    $('guide').showModal();
  }
}
function showGuide(){
  $('storageStatus').textContent=state.message;
  $('guide').showModal(); $('guide').scrollTop=0;
  window.speechSynthesis?.cancel();
}
async function loadData(name){
  if(window.INLINE_DATA) return window.INLINE_DATA[name];
  const response=await fetch('./data/'+name+'.json');
  if(!response.ok)throw new Error('データを取得できませんでした');
  return response.json();
}
async function boot(){
  const [growth,compare,animals]=await Promise.all([loadData('growth'),loadData('compare'),loadData('animals')]);
  stops=activeStops(growth); comparisons=compare;
  atlas=setupAtlas({stops,label,cards:state.cards,reduced,jump:(when,key,teacher)=>{
    if(teacher && !presentation)togglePresent();
    $('animalMode').hidden=true;
    $('controls').hidden=false;
    selected='';
    change(when);
    if(key){selected=key;found.add(key);paint()}
    window.scrollTo(0,0);
    $('dial').focus({preventScroll:true});
  }});
  label($('atlasTitle'),'胎児の成長図鑑');
  $('openBook').onclick=$('birthBook').onclick=()=>atlas.open(presentation);
  $('teacherBook').onclick=()=>atlas.open(true);
  $('garden').innerHTML=gardenArt();
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $('guideContent').innerHTML=guideHTML(growth,compare);
  label($('dialCaption'),'週のダイヤル');
  label($('animals').children[1],'動物とくらべる');
  $('sound').onclick=setSound;
  $('ruby').onclick=()=>{
    const off=document.body.classList.toggle('no-ruby');
    $('ruby').setAttribute('aria-pressed',!off);
  };
  $('adults').onclick=()=>presentation?togglePresent():showGuide();
  $('present').onclick=togglePresent;
  $('closeGuide').onclick=()=>$('guide').close();
  $('more').onclick=()=>$('understand').close();
  $('understand').addEventListener('close',()=>speak(current,true));
  $('restart').onclick=$('again').onclick=()=>{intro();begin()};
  $('finish').onclick=()=>{
    if(!presentation)state.save(0,false);
    intro(); $('peek').focus({preventScroll:true});
  };
  label($('naming'),naming);
  enableDial(); enableLoupe(); setupPlaces();
  let earlier='';
  const openCompare=animalMode($('animalMode'),animals,stops,label,
    text=>{current=text;speak(text,true)},()=>{
      $('animalMode').hidden=true;
      $('controls').hidden=false;
      $(started?'play':'start').hidden=false;
      current=earlier;
      $('animals').focus({preventScroll:true});
      speak(current,true);
    });
  function enterAnimals(medaka=false){
    earlier=current;
    $('start').hidden=$('controls').hidden=$('play').hidden=true;
    $('animalMode').hidden=false;
    openCompare(week,medaka);
    scrollTo(0,0);
  }
  $('animals').onclick=()=>enterAnimals();
  const stage=params.get('stage');
  intro(stage||params.get('view')==='teacher'?null:state.resume);
  if(['animals','medaka'].includes(stage))enterAnimals(true);
  if(stage==='uterus')change(at('move'),false);
  if(params.get('view')==='teacher')showGuide();
  $('offline').textContent='通信できるときに開くと、オフラインの準備をします。';
  if(window.INLINE_DATA) {
    $('offline').textContent='このファイルだけでオフラインでも使えます。';
    $('routesNote').textContent='このファイル内で場面を選べます。';
    for(const [id,fn] of [['sizeLink',()=>intro()],['uterusLink',()=>{intro();change(at('move'),false)}],['animalsLink',()=>enterAnimals(true)]]){
      $(id).onclick=e=>{e.preventDefault();$('guide').close();$('animalMode').hidden=true;fn()};
    }
  } else if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready)
    .then(()=>{$('offline').textContent='オフラインで使う準備ができました。'})
    .catch(()=>{$('offline').textContent='この環境ではオンラインでご利用ください。'});
  }
}
boot().catch(e=>{$('error').hidden=false;console.error(e)});
