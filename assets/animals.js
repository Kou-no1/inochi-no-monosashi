import { animalArt } from './animal-art.js';
import { babyArt, embryoArt, cellArt, fetusArt } from './specimens.js';
import { frameAt } from './time-scale.js';
import { icon } from './art.js';

const topics = [['place','育つ場所'],['food','養分'],['navel','おへそ']];
// Each number is an observation, not an age or a fraction of gestation.
const fishPhases = [
  ['medaka-egg','たまごの中に 養分'],
  ['medaka-two','上の 細胞が ふたつに'],
  ['medaka-many','上の 細胞が ふえる'],
  ['medaka-body','体の形が 見える'],
  ['medaka-eye-form','目の形が 見える'],
  ['medaka-eye','目が 黒くなる'],
  ['medaka-fry','たまごから かえる']
];
const features={mouse:'しっぽに 注目',beluga:'ひれに 注目',orangutan:'手や 足に 注目'};
export function animalStages(id){
  return id==='medaka'?fishPhases:[
    ['cell','受精卵'],
    ['two','細胞が ふたつに'],
    ['many','細胞が ふえる'],
    ['hollow','中に すきまが できる'],
    [id+'-shape',features[id]],
    [id+'-womb','子宮の中で 大きくなる'],
    [id,'生まれた あと']
  ];
}
const afterBirth={place:'母親の 子宮で 育った',food:'生まれる前は へそのおを 通して'};
const afterHatching={place:'たまごから かえった',food:'おなかの ふくろの 養分'};
function conclusion(topic,id,born,finished){
  if(id==='medaka'){
    if(topic==='navel')return '人のおへそは、へそのおが ついていた あとだよ。';
    if(topic==='food')return finished?'かえった あとは、おなかの ふくろの 養分を 使うよ。':'メダカは、たまごの中の 養分を 使うよ。';
    if(born && finished)return '人は 子宮で、メダカは たまごの中で 育ったよ。';
    if(born)return '人は 子宮で 育ったよ。メダカは たまごの中で 育つよ。';
    if(finished)return '人は 子宮で 育つよ。メダカは たまごの中で 育ったよ。';
    return '人は 子宮で、メダカは たまごの中で 育つよ。';
  }
  if(topic==='navel')return 'おへそは、へそのおが ついていた あとだよ。';
  if(topic==='food')return born&&finished?'どちらも、へそのおで 養分を もらったよ。':'生まれる前は、へそのおで 養分を もらうよ。';
  if(id==='beluga'&&!born&&!finished)return '水の中で くらすイルカも、子宮で 育つよ。';
  return born&&finished?'どちらも、母親の 子宮で 育ったよ。':'どちらも、生まれる前は 母親の 子宮で 育つよ。';
}
const human={name:'人',place:'母親の 子宮',food:'へそのおを 通して 母親から',navel:'おへそが ある'};
function otherDrawing(id){
  if(id==='cell')return `<svg viewBox="-30 -10 260 260" aria-hidden="true">${cellArt().replaceAll('ov-','animal-ov-')}</svg>`;
  return `<svg viewBox="0 0 240 190" aria-hidden="true">${animalArt(id)}</svg>`;
}
function humanDrawing(id, height){
  const body=id==='egg'?cellArt():id==='heart'?embryoArt():id==='birth'?babyArt():fetusArt();
  // 誕生までの模式図。メインの図とは異なる id にし、参照先の混線を避ける。
  const scale = height/210;
  return `<svg viewBox="-5 -5 210 250" aria-hidden="true"><g transform="translate(100 120) scale(${scale}) translate(-100 -120)">${body.replaceAll('id="','id="pair-').replaceAll('(#','(#pair-')}</g></svg>`;
}
function side(key){
  return `<div class="pairCard" id="${key}Side">
   <h3></h3><div class="pairArt"></div>
   <div class="phaseLabel"></div>
   <div class="stageControl">
     ${key==='animal'?'<button class="stepBack" aria-label="前の場面">‹</button>':''}
     <div class="stageTrack">
       <input type="range" min="0" step="1">
       ${key==='animal'?`<div class="stageDots" aria-hidden="true">${fishPhases.map((_,i)=>'<span>'+(i+1)+'</span>').join('')}</div>`:''}
     </div>
     ${key==='animal'?'<span class="stepCount" aria-hidden="true"></span><button class="stepNext" aria-label="次の場面">›</button>':''}
   </div>
   <p class="pace"></p><div class="pairFact"></div>
  </div>`;
}
export function animalMode(root,animals,stops,label,say,exit){
  let animal=animals[0], topic='place', humanStep=0;
  const positions=new Map();
  root.innerHTML=`
   <div class="compareHead">
     <button class="secondary" id="returnPlay">${icon('left')}もどる</button>
     <h2 id="compareHeading">動物とくらべる</h2>
   </div>
   <div class="choices" role="group" aria-label="人とくらべる動物"></div>
   <div class="topics" role="group" aria-label="何をくらべる？"></div>
   <div class="pair">${side('human')}${side('animal')}</div>
   <p class="independent"></p>
   <p class="insight" aria-live="polite"></p>`;
  const q=s=>root.querySelector(s);
  const h=q('#humanSide input'), a=q('#animalSide input');
  const title=q('#compareHeading');
  label(title,'動物とくらべる');
  label(q('.independent'),'左と右は べつべつに うごくよ');
  h.max=stops.length-1;
  function showStage(side, image, title, time='') {
    const card=q('#'+side+'Side');
    card.querySelector('.pairArt').innerHTML=image;
    const range=card.querySelector('input');
    range.setAttribute('aria-valuetext',side==='animal'?(Number(range.value)+1)+'場面目、'+title:title);
    label(card.querySelector('.phaseLabel'),title);
    card.querySelector('.pace').hidden=!time;
    label(card.querySelector('.pace'),time);
    const subject=side==='human'?human:animal;
    range.setAttribute('aria-label',subject.name+'の育ち');
    label(card.querySelector('h3'),subject.name);
    const finished=range.value===range.max;
    let fact=subject[topic];
    const mammal=side==='human'||animal.id!=='medaka';
    if(finished)fact=(mammal?afterBirth:afterHatching)[topic]??fact;
    else if(mammal && topic==='navel')fact='生まれた あとに おへそが 見えるよ';
    else if(mammal && (side==='human'?humanStep===0:+range.value<4)){
      if(topic==='place')fact='このあと 子宮で 育つ';
      if(topic==='food')fact='このあと へそのおで 養分を もらう';
    }
    label(card.querySelector('.pairFact'),fact);
  }
  function paint(what='topic'){
    const stage=stops[humanStep];
    const f=frameAt(stops,[],stage.week);
    const last=frameAt(stops,[],stops.at(-1).week);
    const humanCaption=[f.weekText,stage.events[0]].filter(Boolean).join('\n');
    const phases=animalStages(animal.id);
    const step=positions.get(animal.id)??0;
    a.max=phases.length-1;
    a.value=step;
    q('.stepBack').disabled=step===0;
    q('.stepNext').disabled=step===phases.length-1;
    q('.stepCount').textContent=(step+1)+' / '+phases.length;
    q('.stageDots').querySelectorAll('span').forEach((mark,i)=>{
      mark.classList.toggle('current',step===i);
      mark.setAttribute('aria-label',phases[i][1]);
    });
    const [drawing,caption]=phases[step];
    const duration=last.weekText?'生まれるまで '+last.weekText:'';
    showStage('human',humanDrawing(stage.id,f.figureHeight),humanCaption,duration);
    showStage('animal',otherDrawing(drawing),caption);
    const note=conclusion(topic,animal.id,stage.id==='birth',a.value===a.max);
    label(q('.insight'),note);
    root.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===animal.id));
    root.querySelectorAll('.topics button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===topic));
    say(what==='human'?'人。'+humanCaption:what==='animal'?animal.name+'。'+a.getAttribute('aria-valuetext'):
      ['人と'+animal.name,topics.find(x=>x[0]===topic)[1],note,duration].filter(Boolean).join('。'));
  }
  for(const row of animals){
    const btn=document.createElement('button');
    btn.dataset.id=row.id;
    btn.innerHTML=otherDrawing(row.id)+'<span></span>';
    btn.querySelector('span').textContent=row.name;
    btn.onclick=()=>{animal=row;paint()};
    q('.choices').append(btn);
  }
  for(const [id,text] of topics){
    const b=document.createElement('button');
    b.dataset.topic=id;label(b,text);
    b.onclick=()=>{topic=id;paint()};
    q('.topics').append(b);
  }
  h.oninput=()=>{humanStep=Number(h.value);paint('human')};
  a.oninput=()=>{positions.set(animal.id,Number(a.value));paint('animal')};
  q('.stepBack').onclick=()=>{a.stepDown();a.oninput()};
  q('.stepNext').onclick=()=>{a.stepUp();a.oninput()};
  q('#returnPlay').onclick=exit;
  return (week,forceFish)=>{
    if(forceFish)animal=animals[0];
    humanStep=stops.findLastIndex(p=>p.week<=week);
    h.value=humanStep;
    paint();
    q('#returnPlay').focus({preventScroll:true});
  };
}
