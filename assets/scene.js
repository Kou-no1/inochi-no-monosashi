import { cellArt, embryoArt, fetusArt, babyArt } from './specimens.js';
import { spark } from './art.js';

export const places = {
  cord: { x:329,y:126, name:'へそのお', detail:'養分などが通る道。', description:'たい児と たいばんを つなぎます。 養分などが 届き、 いらなくなったものが 母親に 戻ります。' },
  placenta: { x:394,y:178, name:'たいばん', detail:'養分などをやりとりするところ。', description:'子宮のかべに あります。 母親から 養分などを 受けとり、 いらなくなったものを 母親に 渡します。' },
  water: { x:164,y:151, name:'羊水', detail:'たい児のまわりの液体。', description:'たい児は 羊水に うかんでいます。 外からの力を やわらげ、 たい児を 守ります。' },
  uterus: { x:177,y:285, name:'子宮', detail:'たい児が育つところ。', description:'母親の体の中に あり、 たい児は ここで 育ちます。 中には 羊水が あります。' }
};

const mother = `<g id="mother">
 <g stroke="#8db8a4" stroke-width="2.5" stroke-dasharray="5 7" fill="none">
   <path d="M91 199 175 58M91 223l89 75"/>
 </g>
 <g fill="#619b8e">
   <circle cx="35" cy="64" r="16"/>
   <path d="M67 113 66 96Q77 96 78 83l6-2-7-13C75 32 31 38 29 69Q28 86 46 94L44 110Q12 119 18 165L7 274Q27 281 39 278L37 323 31 340H61Q65 337 51 328L58 278H68L74 331 69 340H100Q103 336 87 329L88 274H107L98 223Q120 202 96 174L83 161Q101 146 67 113"/>
   <path fill="#9acabb" d="M44 106Q54 115 68 107Q85 123 95 143L87 156Q120 181 110 216L121 278Q47 299 4 275L22 169 11 163Q12 116 44 106"/>
   <path d="M24 141Q26 116 43 120C66 125 39 160 49 172Q60 188 93 181Q105 182 98 191Q45 211 26 182Q16 168 24 141"/>
 </g>
 <circle cx="89" cy="212" r="21" fill="#fffbf2" opacity=".8"/>
 <circle cx="89" cy="212" r="16" stroke="#f48d79" stroke-width="3" fill="#ffdecd"/>
 <circle cx="89" cy="212" r="7" fill="#c96b54"/>
</g>`;
const windowArt = `
 <defs>
   <radialGradient id="water" cx=".6" cy=".4" r=".65"><stop stop-color="#f3fffb"/><stop offset="1" stop-color="#9bdcd8"/></radialGradient>
   <radialGradient id="wall"><stop offset=".76" stop-color="#fcbaa4"/><stop offset=".93" stop-color="#ffd0b1"/><stop offset="1" stop-color="#f9a791"/></radialGradient>
   <linearGradient id="pl"><stop stop-color="#cd6572"/><stop offset="1" stop-color="#f69487"/></linearGradient>
 </defs>
 <circle cx="278" cy="177" r="159" fill="url(#wall)" stroke="#da8776" stroke-width="3"/>
 <circle cx="278" cy="177" r="136" fill="url(#water)" stroke="#fff4df" stroke-width="6"/>
 <path d="M168 102Q236 6 346 57" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>
 <g fill="#f2ffff" opacity=".8" stroke="#9edacf" stroke-width="1.5">
   <circle cx="216" cy="134" r="6"/><circle cx="228" cy="120" r="3"/><circle cx="233" cy="87" r="5"/>
   <circle cx="307" cy="286" r="5"/><circle cx="317" cy="277" r="2.5"/><circle cx="370" cy="234" r="7"/><circle cx="379" cy="219" r="4"/>
 </g>
 <g id="placenta" transform="translate(556 0) scale(-1 1)">
   <path d="M178 82C156 94 130 150 140 200Q147 230 164 235Q181 237 181 215Q197 206 188 190Q205 163 191 145Q201 120 185 111Q199 88 178 82Z" fill="url(#pl)" stroke="#ba5f64" stroke-width="2.4"/>
   <path d="M184 178Q148 157 175 111M168 127L168 112M166 146Q151 135 157 128M183 178Q158 178 162 206M162 197L176 189M172 166L183 138M164 174L151 166" fill="none" stroke="#ffc3a7" stroke-width="4" stroke-linecap="round"/>
 </g>`;

function arrows(d, kind, reduced) {
  const reverse = kind === 'return';
  const fill = reverse ? '#43589b' : '#ffc126';
  const stroke = reverse ? '#fff' : '#a75213';
  const shape = reverse ? '<path d="M-5 0 0-5 5 0 0 5Z"/>' : '<circle r="5"/>';
  const particles = reduced ? '' : [0,1,2,3].map(i => `
    <g class="particle">${shape}<animateMotion dur="3.6s" begin="-${i*.9}s" path="${d}" rotate="auto" repeatCount="indefinite"/></g>`).join('');
  return `<g class="flow" fill="${fill}" stroke="${stroke}" stroke-width="1.4">
    <path d="${d}" stroke="${reverse?'#726d86':'#d79437'}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${particles}
    <path class="direction" transform="translate(329 ${reverse?119:133}) rotate(${reverse?0:180})" d="M-7 -6L6 0 -7 6Z"/>
    </g>`;
}

// The source drawings rotate around (100,120). Use the same rotation for the navel.
export function attachment(early,h) {
  const [u,v]=early?[106,159]:[86,158];
  return {x:248+(100-u)*h/240,y:177+(120-v)*h/240};
}
function cordArt(x,y,flow,reduced) {
  // Two cubic segments meet at the lens. Reverse their controls for the return trip.
  const forward=offset=>`M376 176C357 ${175+offset} 375 ${126+offset} 329 ${126+offset}C300 ${126+offset} 300 ${y+offset} ${x} ${y}`;
  const back=`M${x} ${y}C300 ${y-7} 300 119 329 119C375 119 357 168 376 176`;
  const middle=forward(0);
  return `<g fill="none" stroke-linecap="round">
      <path id="cordLine" d="${middle}" stroke="#c56e66" stroke-width="23"/>
      <path d="${middle}" stroke="#ffbaa0" stroke-width="19"/>
      <path d="${middle}" stroke="#ffe4c3" stroke-width="13"/>
    </g>
    ${flow ? arrows(forward(7),'nutrient',reduced)+arrows(back,'return',reduced) : ''}`;
}
function figure(content, x, y, height, base=240) {
  return `<g transform="translate(${x} ${y}) scale(${height/base}) translate(-100 -120)">${content}</g>`;
}

function compareArt(id,h) {
  const w = Math.min(h*.36,30);
  if (id === 'dot') return `<circle cx="0" cy="${h/2}" r="${h/2}" fill="#534c47"/>`;
  if (id === 'rice') return `<ellipse cy="${h/2}" rx="${w/2}" ry="${h/2}" fill="#f5db99"/>`;
  if (id === 'eraser') return `<rect x="-15" width="30" height="${h}" rx="5" fill="#b5d5ce"/><rect x="-15" y="${h*.3}" width="30" height="${h*.55}" fill="#407b99"/>`;
  if (id === 'pencil') return `<path d="M0 0L8 ${h*.13}V${h}H-8V${h*.13}Z" fill="#ffc150"/><path d="M0 0l3 ${h*.05}h-6Z" fill="#345456"/>`;
  return `<rect x="-6" width="12" height="${h}" fill="#469c86"/>`;
}
function rulerArt(f,base) {
  if (f.tickGap === null) return '';
  const distance = f.tickGap;
  let lines = '';
  const extent = Math.min(225,base-28);
  for (let i=0; i*distance<=extent; i++) {
    lines += `<line x1="0" x2="20" y1="${-i*distance}" y2="${-i*distance}"/>`;
  }
  const item = f.comparison;
  const unit = f.lengthText ? `<text fill="#285f58" x="9" y="22" font-size="15" text-anchor="middle">一目もり<tspan x="9" dy="18">${f.unitMM>=10?f.unitMM/10+"cm":f.unitMM+"mm"}</tspan></text>` : '';
  return `<g id="ruler" transform="translate(439 ${base})">
    <path d="M-69 0H0 M-69 ${-f.figureHeight}H0" stroke="#386961" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path d="M-3 ${-f.figureHeight}h27M-3 0h27" stroke="#386961" stroke-width="4"/>
    <rect y="${-extent-2}" x="-2" width="24" height="${extent+4}" rx="3" fill="#ffdd8c"/>
    <g stroke="#765324" stroke-width="3">${lines}</g>${unit}
    ${item ? `<g id="comparisonArt" transform="translate(-388 ${-f.comparisonHeight})">${compareArt(item.id,f.comparisonHeight)}</g>` : ''}
    </g>`;
}

const oval = `<circle cx="240" cy="173" r="155" fill="#ffefc9"/><circle cx="240" cy="173" r="142" fill="#fff9ec" stroke="#ffda7a" stroke-width="3" stroke-dasharray="4 8"/>`;
const sprinkles = spark(102,73,1.2)+spark(67,146,.72,'#64b7a1')+spark(354,62,.92,'#ec886d')+
  spark(402,139,.9)+spark(355,292,1.1,'#72c4a7')+spark(110,266,.9,'#ec886d');

export function sceneArt(f,week,stops,selected,found,reduced) {
  const h = f.figureHeight;
  if (week === 0 || f.stage.id === 'birth') {
    const egg = week === 0;
    const background = egg ? `<path d="M335 275l62 63" stroke="#b66941" stroke-width="32" stroke-linecap="round"/><path d="M335 275l62 63" stroke="#ffb05c" stroke-width="24" stroke-linecap="round"/>
         <circle cx="240" cy="173" r="141" fill="#46b6a5" stroke="#28665f" stroke-width="4"/>
         <circle cx="240" cy="173" r="126" fill="#e3f8ef" stroke="#26847b" stroke-width="4"/>
         <path d="M132 94Q167 42 229 40" stroke="#a5ecdc" stroke-width="6" fill="none" stroke-linecap="round"/>` :
      `<path d="M135 54l-9-19m63 7-5-23m102 20 7-23m91 68 18-11M81 195l-18 3m321 21 25 6" stroke="#f7b83b" stroke-width="7" stroke-linecap="round"/>`;
    return oval+sprinkles+background+`<g id="specimen">${figure(egg?cellArt():babyArt(),240,173,h,egg?200:240)}</g>`+rulerArt(f,173+h/2);
  }

  const first = stops.find(p => p.id==='heart').week;
  const limbs = stops.find(p => p.id==='limbs').week;
  const moving = week >= stops.find(p => p.id==='move').week && f.stage.id!=='full';
  const late = stops.some(p=>p.id==='hair' && week>=p.week);
  const inspect = week>=first;
  const isEarly = week<limbs;
  const cx=248, cy=177, s=h/240;
  const {x,y}=attachment(isEarly,h);
  const fetus = `<g id="specimen" class="${moving?'kicks':''} ${inspect?'beat':''} ${late?'hair':''}">
    ${figure(isEarly?embryoArt():fetusArt(),cx,cy,h)}
    </g>`;
  const flow = found.has('cord') || found.has('placenta');
  const path = cordArt(x,y,flow,reduced);
  const mark = inspect && !found.size ? `<g transform="translate(${cx+s*49+26} ${cy+s*38+16})">
    <path d="M-11 -11l-9 -7 1 15" fill="#fff"/><circle r="18" fill="#fff" stroke="#e4a34a" stroke-width="2.2"/>
    <text y="10" text-anchor="middle" font-size="27" font-weight="bold" fill="#9f5524">?</text></g>` : '';
  const focus = places[selected];
  const zoom = !focus ? '' : `
     <defs><clipPath id="glassClip"><circle cx="${focus.x}" cy="${focus.y}" r="36"/></clipPath></defs>
     <g clip-path="url(#glassClip)"><use href="#inside" transform="translate(${focus.x} ${focus.y}) scale(1.42) translate(${-focus.x} ${-focus.y})"/></g>
     <g stroke="#206e64" stroke-width="7" stroke-linecap="round">
       <path d="M${focus.x-25} ${focus.y+25}l-21 21" stroke-width="13"/><circle fill="none" cx="${focus.x}" cy="${focus.y}" r="37"/>
     </g>`;
  return `${f.compact || f.comparison ? '' : mother}
    <g id="inside" class="${selected==='water'?'walk':''}">
      <g class="shell">${windowArt}</g>${fetus}${path}${mark}
    </g>${zoom}
    ${f.compact?'':'<text x="271" y="362" font-size="17" text-anchor="middle" fill="#547570">イメージ</text>'}
    ${rulerArt(f,cy+h/2)}`;
}
