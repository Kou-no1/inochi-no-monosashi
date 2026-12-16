import { animalArt } from './animal-art.js';
import { babyArt, embryoArt, cellArt, fetusArt } from './specimens.js';
import { frameAt } from './time-scale.js';
import { icon } from './art.js';

const topics = [['place','育つ場所'],['food','養分'],['navel','おへそ']];
// Drawing, selected caption, and short label for each point.
const fishPhases = [
  ['medaka-egg','たまごの中に 養分','たまごの\n中に\n養分'],
  ['medaka-eye','目が はっきり','目が\nはっきり'],
  ['medaka-fry','たまごから かえる','たまご\nから\nかえる']
];
// The sliders index stages independently. No animal ages are inferred.
export function animalStages(id){
  return id==='medaka'?fishPhases:[
    ['cell','受精卵','受精卵'],
    [id+'-womb','子宮の中で 育つ','子宮の中'],
    [id,'生まれた あと','生まれた\nあと']
  ];
}
const fishConclusions = {
  place:'人は 子宮で、メダカは たまごの中で 育つよ。',
  food:'メダカは、たまごの中の 養分を 使うよ。',
  navel:'人のおへそは、へそのおが ついていた あとだよ。'
};
const mammalConclusions = {
  place:'どちらも、母親の 子宮で 育つよ。',
  food:'どちらも、へそのおを 通して 養分を もらうよ。'
};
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
     <input type="range" min="0" step="1">
     ${key==='animal'?'<div class="stageDots" aria-hidden="true"><span></span><span></span><span></span></div>':''}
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
    range.setAttribute('aria-valuetext',title);
    label(card.querySelector('.phaseLabel'),title);
    card.querySelector('.pace').hidden=!time;
    label(card.querySelector('.pace'),time);
    const subject=side==='human'?human:animal;
    range.setAttribute('aria-label',subject.name+'の育ち');
    label(card.querySelector('h3'),subject.name);
    const beforeBirth=side==='human'?stops[humanStep].id!=='birth':animal.id!=='medaka' && range.value!==range.max;
    label(card.querySelector('.pairFact'),topic==='navel' && beforeBirth
      ?'生まれた あとに おへそが 見えるよ':subject[topic]);
  }
  function paint(what='topic'){
    const fish=animal.id==='medaka';
    const stage=stops[humanStep];
    const f=frameAt(stops,[],stage.week);
    const last=frameAt(stops,[],stops.at(-1).week);
    const humanCaption=[f.weekText,stage.events[0]].filter(Boolean).join('\n');
    const phases=animalStages(animal.id);
    const step=positions.get(animal.id)??0;
    a.max=phases.length-1;
    a.value=step;
    q('.stageDots').querySelectorAll('span').forEach((mark,i)=>{
      mark.classList.toggle('current',step===i);
      label(mark,phases[i][2]);
    });
    const [drawing,caption]=phases[step];
    const duration=last.weekText?'生まれるまで '+last.weekText:'';
    showStage('human',humanDrawing(stage.id,f.figureHeight),humanCaption,duration);
    showStage('animal',otherDrawing(drawing),caption);
    const note=fish?fishConclusions[topic]:
      topic==='navel'?'おへそは、へそのおが ついていた あとだよ。':
      topic==='place' && animal.id==='beluga'?animal.note:
      mammalConclusions[topic]||animal.note;
    label(q('.insight'),note);
    root.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===animal.id));
    root.querySelectorAll('.topics button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===topic));
    say(what==='human'?'人。'+humanCaption:what==='animal'?animal.name+'。'+caption:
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
  q('#returnPlay').onclick=exit;
  return (week,forceFish)=>{
    if(forceFish)animal=animals[0];
    humanStep=stops.findLastIndex(p=>p.week<=week);
    h.value=humanStep;
    paint();
    q('#returnPlay').focus({preventScroll:true});
  };
}
