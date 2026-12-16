import { frameAt, verified } from './time-scale.js';
import { places, sceneArt } from './scene.js';

const diagramScale={face:1.12,stretch:1.32};
const paintings={
  egg:'egg',heart:'week04',limbs:'week08',
  move:'week24',full:'week36',birth:'birth'
};
// Centre of each detail in parts.webp, in percent, and its magnification.
const closeUps={
  placenta:[69,26,2.45],cord:[54,41,2.45],water:[68,57,2.4],uterus:[55,54,1.26]
};

export function cardData(stops,row) {
  if(!verified(row)) return {when:'',values:'',caption:''};
  const f=frameAt(stops,[],row.week);
  return {when:f.weekText,values:[f.lengthText,f.weightText].filter(Boolean).join('　'),caption:row.caption};
}

export function setupAtlas({stops,label,cards,jump,reduced}) {
  const book=document.getElementById('atlas'), panel=document.getElementById('cardPanel');
  const grid=book.querySelector('.shelves'), body=panel.querySelector('article');
  const parts=Object.keys(places);
  let teacher=false;
  const make=(parent,tag,cls,text)=>{
    const el=document.createElement(tag);
    el.className=cls;
    if(text)label(el,text);
    parent.append(el);
    return el;
  };
  function diagram(parent,row,key,large,week) {
    const part=places[key];
    const p=part?stops.find(r=>r.id==='move'):row;
    const when=week??p.week;
    const f=frameAt(stops,[],when);
    // Card framing only. Measurement values and ruler scales stay unchanged.
    if(Object.hasOwn(diagramScale,key))f.figureHeight*=diagramScale[key];
    const flow=large && (key==='placenta'||key==='cord');
    const scene=sceneArt({...f,tickGap:null,compact:true},when,stops,part&&!flow?key:'',new Set([key]),!large||reduced.matches);
    // Every diagram owns its SVG gradients and clip paths, even when dialogs overlap.
    const prefix=(large?'focus-':'tile-')+key+'-';
    const highlight=flow?`<circle cx="${part.x}" cy="${part.y}" r="32" fill="none" stroke="#14695f" stroke-width="4" stroke-dasharray="6 4"/>`:'';
    const art=(scene+highlight).replaceAll('id="','id="'+prefix).replaceAll('(#','(#'+prefix).replaceAll('href="#','href="#'+prefix);
    const view=p.week===0||p.id==='birth'?'62 0 356 350':part&&!large?
      [part.x-74,part.y-72,148,144].join(' '):'110 9 336 336';
    const holder=make(parent,'div','specimenArt');
    holder.innerHTML=`<svg viewBox="${view}" aria-hidden="true">${art}</svg>`;
    return holder;
  }
  function illustrated(parent,row,key,large){
    const part=places[key];
    // Use the dial's connected SVG, enlarged without changing its proportions.
    if(Object.hasOwn(diagramScale,key)){
      const frame=diagram(parent,row,key,large);
      frame.classList.add('painted');
      make(parent,'small','aiCredit').textContent='AIで作った模式図';
      return;
    }
    const file=part?'parts':paintings[key];
    const src=window.INLINE_DATA ? window.INLINE_DATA.illust?.[file] : file && './assets/illust/'+file+'.webp';
    if(!src)return diagram(parent,row,key,large);
    const frame=make(parent,'div','specimenArt painted');
    const image=new Image();
    image.alt=part ? part.name+'の想像図' : row.id==='egg'?'受精卵の想像図':
      row.id==='birth'?'生まれた赤ちゃんの想像図':'受精後 '+cardData(stops,row).when+'の たい児の想像図';
    image.loading='lazy';
    image.decoding='async';
    const credit=make(parent,'small','aiCredit');
    credit.textContent='AIで作った';
    make(credit,'span','').textContent='想像図';
    credit.hidden=true;
    if(part){
      const [x,y,scale]=closeUps[key];
      image.style.transform=`scale(${scale}) translate(${50-x}%,${50-y}%)`;
    }
    image.onload=()=>{credit.hidden=false};
    image.onerror=()=>{
      credit.remove();
      const fallback=diagram(document.createDocumentFragment(),row,key,large);
      frame.replaceWith(fallback);
    };
    frame.append(image);
    image.src=src;
  }
  function detail(key,week) {
    const row=stops.find(r=>r.id===key), part=places[key];
    const data=row && cardData(stops,row);
    body.replaceChildren();
    label(panel.querySelector('h2'),part?part.name:row.events[0]);
    if(data?.when)make(body,'p','stamp','受精後 '+data.when);
    // Keep the observation loupe and its animated paths independent of the atlas.
    if(book.open)illustrated(body,row,key,true);
    else diagram(body,row,key,true,week);
    if(data?.values)make(body,'p','measurements',data.values);
    if(part && ['placenta','cord'].includes(key)){
      const legend=make(body,'div','transport');
      const toward=make(legend,'p','toward');
      make(toward,'strong','','● 養分など');
      make(toward,'span','','母親 → たいばん → へそのお → たい児');
      const away=make(legend,'p','away');
      make(away,'strong','','◆ いらないもの');
      make(away,'span','','たい児 → へそのお → たいばん → 母親');
    }
    make(body,'p','caption',part?part.description:data.caption);
    if(part)make(body,'small','source','教科書 p.126');
    if(book.open){
      make(body,'button','primary jump',part?'この場面へ':'この週へ').onclick=()=>{
        panel.close();book.close();
        jump(row?.week??stops.find(r=>r.id==='move').week,part?key:'',teacher);
      };
    }
    panel.showModal();panel.scrollTop=0;
  }
  function open(all=false) {
    teacher=all;
    grid.replaceChildren();
    const collected=key=>all||cards.has(key);
    const count=items=>items.filter(collected).length+' / '+items.length;
    const growth=stops.map(row=>row.id);
    for(const [title,ids] of [['受精後の育ち',growth],['つくりカード',parts]]){
      const head=make(grid,'h3','shelfHead');
      make(head,'span','',title);
      make(head,'span','count',count(ids));
      const shelf=make(grid,'div','shelf');
      for(const key of ids){
        const row=stops.find(r=>r.id===key);
        if(!collected(key)){
          const locked=make(shelf,'div','tile locked','？');
          locked.setAttribute('aria-label','まだ見つけていないカード');
          continue;
        }
        const button=make(shelf,'button','tile');
        button.dataset.card=key;
        illustrated(button,row,key,false);
        if(row) make(button,'span','when',cardData(stops,row).when);
        make(button,'span','tileName',row?row.events[0]:places[key].name);
        button.onclick=()=>detail(key);
      }
    }
    if([...growth,...parts].every(collected)&&stops.every(verified))
      make(grid,'p','summary','人は、母親の子宮の中で、約38週かけて育って生まれる。');
    book.showModal();book.scrollTop=0;
  }
  for(const dialog of [book,panel])dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  return {open,detail};
}
