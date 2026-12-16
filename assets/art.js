/* オリジナルの挿絵。座標はすべて描画用。 */
const icons = {
  cord:'<path d="M3 4c8 0 1 16 10 16S14 5 21 5" stroke="#b45849" stroke-width="6"/><path d="M3 4c8 0 1 16 10 16S14 5 21 5" stroke="#ffd2a6" stroke-width="3"/>',
  placenta:'<path fill="#f18c7f" stroke="#ad535d" d="M14 2C6 2 1 15 8 21q6 4 7-4 4-3 1-6 5-7-2-9Z"/><path stroke-width="1.8" stroke="#ffefd7" d="M16 15Q9 14 13 6M12 12 9 8M12 13l-2 4"/>',
  water:'<path d="M12 2C10 7 4 11 4 15a8 7.5 0 1 0 16 0c0-4-6-8-8-13Z" fill="#88dce4" stroke="#297887"/><path d="M8 15q0 3 3 4" stroke="white"/>',
  uterus:'<circle cx="12" cy="12" r="10" fill="#ffbea2" stroke="#bc6655"/><circle cx="12" cy="12" r="6" stroke="#fff8e7" fill="#bfe9e5"/>',
  fish:'<path d="M2 12q6-11 15-3l5-4v14l-5-4Q8 23 2 12Zm15-3q-2 3 0 6M8 11h.1M10 6l2-3 4 4"/>',
  book:'<path d="M12 6C9 4 5 3.5 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6"/>',
  sound:'<path d="M11 4 5 9H2v6h3l6 5ZM15 8q3 4 0 8m3-11q6 7 0 14"/>',
  ruby:'<text x="12" y="19" text-anchor="middle" stroke="none" fill="currentColor" font-size="19" font-weight="900">あ</text>',
  left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6" stroke-width="3.4"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  check:'<path d="m4 13 5 5L21 6" stroke-width="3"/>',
  screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M6 21h12"/>',
  pencil:'<path d="M3 21l5-1L21 7q1-2-4-4L4 16Zm11-15 4 4M5 16l3 3"/>',
  shine:'<path d="M10 4q0 8 8 9-8 1-8 9-1-8-9-9 8-1 9-9ZM19 1v7m-3.5-3.5h7"/>',
  heart:'<path d="M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z"/>'
};
export const icon = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

export const spark = (x,y,s=1,c='#fabc41') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M-1-13q1-5 2 0Q3-3 11-1q5 1 0 2Q3 3 1 13q-1 5-2 0Q-3 3-11 1q-5-1 0-2Q-3-3-1-13"/>`;

// Leaf clusters sit outside the play surface.
function sprig(x,y,angle,scale,colors){
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="M0 0Q14-98-16-209M5-59l-43-40M5-85l42-47M1-123l-35-34M-3-145l29-36" fill="none" stroke="${colors[0]}" stroke-width="4" stroke-linecap="round"/>
    ${[[-16,-199,-18,1],[-26,-149,-53,.95],[14,-167,37,.82],[-32,-93,-59,1.13],[32,-118,45,1.08],[4,-38,60,1.15]].map(([a,b,r,s],i)=>`
    <g transform="translate(${a} ${b}) rotate(${r}) scale(${s})"><path d="M0 4C-26-2-27-48-10-64C0-73 23-47 18-22Q13-1 0 4" fill="${colors[1+i%3]}"/>
    <path d="M0 5Q-3-13-5-46" stroke="${colors[0]}" opacity=".6" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join('')}
  </g>`;
}
function flower(x,y,c,s){
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${Array.from({length:6},(_,i)=>`<ellipse cy="-14" rx="10" ry="15" transform="rotate(${i*60+17})" fill="${c}"/>`).join('')}
    <circle r="10" fill="#ffcd51"/><circle r="4" cx="-2" cy="-2" fill="#ffe797"/></g>`;
}
export function gardenArt(){
  const jade=['#6caa91','#a0d9b9','#78bea7','#a3cba6'], lime=['#98b574','#cfdf85','#b6d781','#e0e793'];
  return `<svg class="leaves left" viewBox="0 0 400 540">
    <path fill="#e8f4da" d="M0 82C106 146 28 253 147 303S205 481 399 540H0"/>
    <path fill="#d2ebd9" d="M0 229C33 381 149 351 164 434S295 498 338 540H0"/>
    ${sprig(-30,423,35,1.22,lime)}${sprig(50,526,1,1.16,jade)}${sprig(40,571,66,1.1,jade)}
    <path fill="none" stroke="#99b46b" stroke-width="4" d="M169 554Q218 471 184 405M183 534Q216 467 249 449"/>
    ${flower(184,405,'#fffaf1',1.12)}${flower(249,449,'#fffaf1',.75)}
    <g fill="#ffd178"><circle cx="166" cy="228" r="6"/><circle cx="191" cy="254" r="4"/><circle cx="137" cy="188" r="4"/></g>
    ${spark(72,116,.84,'#a0cbb3')}${spark(192,337,.81)}
  </svg>
  <svg class="leaves right" viewBox="0 0 400 540">
    <path fill="#f5f1cd" d="M400 45C275 100 366 253 211 299S173 485 3 540H400"/>
    <path fill="#dfefce" d="M400 226C368 369 228 377 216 436S98 498 28 540H400"/>
    ${sprig(420,394,-17,1.22,jade)}${sprig(363,554,-35,1.23,jade)}${sprig(417,525,-66,1.36,lime)}
    <path fill="none" stroke="#8db080" stroke-width="4" d="M279 557Q197 473 164 399M235 502Q211 467 121 469"/>
    ${flower(165,399,'#ff9e84',1)}${flower(121,467,'#fffaf1',.9)}
    <g fill="#f1ae87"><circle cx="227" cy="222" r="5"/><circle cx="248" cy="203" r="4"/><circle cx="206" cy="216" r="3"/></g>
    ${spark(331,92,.8)}${spark(224,291,.8,'#88cbb3')}
  </svg>`;
}
export function introArt(){
  return `<svg id="introArt" viewBox="0 0 620 346" aria-hidden="true">
    <defs>
      <radialGradient id="sun"><stop stop-color="#ffdc70" stop-opacity=".53"/><stop offset="1" stop-color="#fff2ac" stop-opacity="0"/></radialGradient>
      <linearGradient id="glass" x2=".75" y2="1"><stop stop-color="#abebe5"/><stop offset=".44" stop-color="#effdf6"/><stop offset="1" stop-color="#93d9d4"/></linearGradient>
      <linearGradient id="teal" x2=".7" y2="1"><stop stop-color="#5cceba"/><stop offset="1" stop-color="#189a90"/></linearGradient>
      <linearGradient id="wood" x2="1" y2=".2"><stop stop-color="#ffbf61"/><stop offset=".6" stop-color="#ff994e"/><stop offset="1" stop-color="#ed7549"/></linearGradient>
    </defs>
    <circle cx="302" cy="166" r="179" fill="url(#sun)"/>
    <ellipse cx="338" cy="306" rx="220" ry="13" fill="#e5b958" opacity=".09"/>
    <g fill="none" stroke="#e0b354" stroke-linecap="round">
      <circle cx="302" cy="166" r="100" stroke-dasharray="2 10" stroke-width="2.7" opacity=".43"/>
      <circle cx="302" cy="166" r="55" stroke-width="2" opacity=".4"/>
      <circle class="pulse" cx="302" cy="166" r="32" stroke="#efa848" stroke-width="3.5"/>
      <path stroke="#efad47" stroke-width="4" d="M302 114v11m0 82v11m-52-52h11m82 0h11"/>
    </g>
    <circle cx="302" cy="166" r="4.3" fill="#644833"/>
    <g fill="none" stroke="#4d9e90" stroke-linecap="round" stroke-width="4.8">
      <path d="M425 250Q349 266 328 207" stroke-dasharray="4 12"/>
      <path d="m316 224 11-21 23 8" stroke-linejoin="round"/>
    </g>
    ${spark(169,106,1.02)}${spark(138,137,.65,'#79c7b3')}${spark(221,256,.76,'#ffab86')}${spark(88,214,.58)}
    ${spark(386,46,.72,'#fcaf77')}${spark(570,100,.7)}${spark(549,215,.6,'#7dc9b7')}
    <g fill="#ffc057"><circle cx="253" cy="56" r="4"/><circle cx="127" cy="246" r="5"/><circle cx="357" cy="289" r="4"/></g>
    <g fill="#95cdb5"><circle cx="171" cy="204" r="5"/><circle cx="433" cy="230" r="4"/><circle cx="556" cy="68" r="4"/></g>
    <g id="glassMove"><g id="glassFloat">
      <g transform="translate(454 134)">
        <g transform="rotate(-39)" stroke-width="4" stroke-linejoin="round">
          <rect x="-14" y="74" width="28" height="48" rx="6" fill="#ffcf63" stroke="#b06c39"/>
          <rect x="-21" y="106" width="42" height="108" rx="20" fill="url(#wood)" stroke="#ae5733"/>
          <path d="M-10 134v54" stroke="#ffd281" stroke-width="6.5" stroke-linecap="round"/>
          <rect x="-22" y="105" width="44" height="18" rx="6" fill="#ffcd69" stroke="#ad6034"/>
        </g>
        <circle cy="6" r="89" fill="#117d78" stroke="#22625f" stroke-width="5"/>
        <circle r="89" fill="url(#teal)" stroke="#22625f" stroke-width="4"/>
        <path d="M-78-22A81 81 0 0 1 9-80" fill="none" stroke="#a3efda" stroke-width="5" stroke-linecap="round"/>
        <circle r="73" stroke="#216761" stroke-width="4" fill="url(#glass)"/>
        <path d="M-57-18Q-50-41-24-54" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
        <circle cx="-58" cy="5" r="6" fill="#fff"/>
        <path d="M49 30Q43 42 22 53" fill="none" stroke="white" opacity=".67" stroke-width="7" stroke-linecap="round"/>
        ${spark(28,-19,1,'white')}${spark(11,4,.53,'white')}
        <path d="M68-86l13-20m6 37 25-12m-13 32 23-3" stroke="#efac31" stroke-width="7" fill="none" stroke-linecap="round"/>
      </g>
      <g class="pointerHand" transform="translate(524 256) rotate(-19)">
        <path d="M-9 58c-6-7-13-13-21-24-7-10 4-16 11-10l8 7V-3c0-11 15-11 15 0v19c3-7 13-7 15 1 5-5 13-3 14 3 9-3 14 4 13 12l-2 14q-1 7-7 12l-2 7h-39Z" fill="#fffdf2" stroke="#345b55" stroke-width="4" stroke-linejoin="round"/>
        <path d="M4 16v8m15-7v8m14-5v7" fill="none" stroke="#345b55" stroke-width="3" stroke-linecap="round"/>
        <rect x="-8" y="59" width="47" height="17" rx="6" fill="#70d1b6" stroke="#345b55" stroke-width="4"/>
      </g>
    </g></g>
  </svg>`;
}
