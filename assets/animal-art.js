// Original diagrams, local coordinates 0 0 240 190. Each subject is framed
// independently for identification. These are not relative body lengths.
function gradient(name, a, b, c, x = .4, y = .24) {
  return `<radialGradient id="@${name}" cx="${x}" cy="${y}" r=".82">
    <stop stop-color="${a}"/><stop offset=".62" stop-color="${b}"/>
    <stop offset="1" stop-color="${c}"/></radialGradient>`;
}

function eye(x, y, r, color = '#43332f') {
  return `<g stroke="none"><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>
    <circle cx="${x - .28*r}" cy="${y - .35*r}" r="${r*.31}" fill="#fff"/>
    <circle cx="${x + .34*r}" cy="${y + .34*r}" r="${r*.14}" fill="#fff" opacity=".7"/></g>`;
}

function dots(points, fill) {
  return `<g stroke="none" fill="${fill}">${points.map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
}

function medaka() {
  return `
    <defs>
      ${gradient('fish', '#fff3bc', '#ffca70', '#e98e55', .41, .74)}
      ${gradient('fin', '#fff2bd', '#ffda94', '#ffb772')}
      ${gradient('roe', '#fffde2', '#ffe3a2', '#f6ae55')}
    </defs>
    <g stroke="#a86132" stroke-width="2.5" transform="rotate(6 116 89)">
      <g fill="url(#@fin)" stroke="#cc8545">
        <path d="M135 65Q150 39 173 46L167 72Z"/>
        <path d="M113 100L119 129Q138 127 170 93Z"/>
        <path d="M76 103Q89 124 103 121L98 103Z"/>
        <path d="M178 74Q198 70 220 56Q230 68 230 84Q230 100 221 112
          Q199 93 176 92Z"/>
      </g>
      <g fill="none" stroke="#de9955" stroke-width="1.55">
        <path d="M144 66L155 51M153 69L164 50M161 72L169 54
          M124 101L126 122M134 101L134 117M145 99L144 110M154 97L153 103
          M185 78L219 64M185 81L224 74M185 84L225 84M185 87L224 94M185 90L219 103"/>
      </g>
      <path fill="url(#@fish)" d="M12 72Q35 53 85 53Q113 53 155 66
        Q173 72 186 73L186 93Q167 93 142 100Q91 116 61 107Q32 100 11 80
        L16 76Z"/>
      <path d="M20 81Q46 101 77 98Q108 95 152 92Q117 105 85 108Q47 110 20 81"
        fill="#fff8d9" stroke="none"/>
      <path d="M63 68Q71 82 57 96M16 76Q25 81 31 78" fill="none"/>
      <path d="M63 84Q78 73 94 81Q93 91 84 94Q72 91 63 84Z"
        fill="url(#@fin)" stroke="#c77a3f" stroke-width="2"/>
      <path d="M68 84L88 83M69 85L85 89" fill="none" stroke="#e59b50" stroke-width="1.45"/>
      <path d="M68 60Q94 56 132 67M141 69L151 72" fill="none" stroke="#fff4c4" stroke-width="4"/>
      <path d="M105 81Q137 78 178 83" fill="none" stroke="#d4803d" stroke-width="2" stroke-dasharray="2 5"/>
      ${dots([[80,69,2],[96,72,2.4],[89,66,1.6],[107,66,1.5],[115,72,2.5],[126,71,1.5],[132,75,1.6],[142,76,1.3],[103,88,2.7],[121,86,1.6],[148,88,2],[159,78,1.5]], '#fff7d6')}
      <circle cx="42" cy="73" r="13" fill="#fff6cc" stroke="#b5743d" stroke-width="2"/>
      ${eye(41,73,9.5)}
      <path d="M110 107Q110 116 100 124M110 107L112 124M110 108Q114 113 123 120
        M109 110L106 138M111 111L117 131" fill="none" stroke="#b58c55" stroke-width="1.5"/>
      ${[[100,123],[123,122],[107,135],[118,133],[111,122]].map(([x,y]) =>
        `<circle cx="${x}" cy="${y}" r="7.6" fill="url(#@roe)" stroke="#c18546" stroke-width="1.7"/>
          <circle cx="${x-2}" cy="${y-3}" r="2.1" fill="#fff" stroke="none"/>`).join('')}
    </g>`;
}

function mouse() {
  return `
    <defs>
      ${gradient('coat', '#dfded7', '#acaeaf', '#858893')}
      ${gradient('cheek', '#f5f2e9', '#d4d2cb', '#afaeb0', .27, .38)}
      ${gradient('ear', '#ffded1', '#ffa9a4', '#e48685')}
    </defs>
    <g stroke="#655d60" stroke-width="2.9">
      <path d="M156 151C199 171 238 136 217 108C209 96 193 105 199 116"
        fill="none" stroke="#c17b75" stroke-width="8"/>
      <path d="M156 150C199 170 238 136 217 108C209 96 193 105 199 116"
        fill="none" stroke="#ffb9ad" stroke-width="4"/>
      <path d="M87 142Q79 152 68 156Q59 156 57 163Q59 169 86 165L112 151"
        fill="#ffb7a3"/>
      <path d="M59 86C76 50 116 47 150 65Q177 79 187 113Q198 146 175 157
        Q158 167 117 163Q82 161 73 139Z" fill="url(#@coat)"/>
      <path d="M77 112Q107 92 129 113Q142 141 123 162Q90 163 76 139Z" fill="#fff1d9" stroke="none"/>
      <path d="M119 111Q151 90 163 123Q171 146 144 157Q119 164 117 149Q125 144 116 133Q107 121 119 111Z"
        fill="url(#@coat)" stroke-width="2.5"/>
      <path d="M140 155Q127 163 112 161C97 160 96 168 101 170Q104 176 113 174
        Q129 176 148 169Q160 164 157 157" fill="#ffb7a3"/>
      <path d="M102 170Q105 167 110 168M114 174Q114 170 119 169M62 164L68 160"
        fill="none" stroke="#a56861" stroke-width="2"/>
      <path d="M45 72C20 61 28 26 52 28Q75 30 75 57" fill="url(#@coat)"/>
      <path d="M43 63Q29 44 47 36Q62 31 66 57Z" fill="url(#@ear)" stroke="none"/>
      <path d="M25 107C45 85 36 54 82 50C106 48 134 64 121 96
        Q110 124 74 125Q43 126 25 107Z" fill="url(#@cheek)"/>
      <path d="M85 59C76 35 90 13 115 14C143 14 154 45 139 64
        Q129 79 112 79" fill="url(#@coat)"/>
      <path d="M96 59C87 41 98 24 115 25C139 25 144 56 122 66Q112 69 108 64"
        fill="url(#@ear)" stroke="#bc8281" stroke-width="2"/>
      <path d="M126 36Q114 26 103 38" fill="none" stroke="#ffddd1" stroke-width="4"/>
      <path d="M33 103Q51 95 66 104Q81 115 96 114Q80 127 60 122Q43 120 33 103" fill="#fff1d9" stroke="none"/>
      <ellipse cx="84" cy="101" rx="10" ry="6" fill="#eea49b" stroke="none" opacity=".78"/>
      ${eye(68,85,9)}
      <path d="M34 109Q39 116 48 109" fill="none" stroke-width="2"/>
      <path d="M20 105Q17 99 26 99Q35 99 32 106Q28 115 20 105Z" fill="#e9958b" stroke-width="2.4"/>
      <path d="M42 104L11 94M43 108L8 115M48 112L19 124" fill="none" stroke-width="1.9"/>
      <path d="M84 124Q74 132 63 123Q55 123 57 132Q61 143 84 141"
        fill="#ffb7a3" stroke-width="2.6"/>
      <path d="M111 118Q112 139 89 144L79 127Q87 127 90 121" fill="url(#@coat)" stroke-width="2.6"/>
      <path d="M83 129Q77 124 69 124Q64 126 67 132Q63 137 71 142L90 144"
        fill="#ffbdab" stroke-width="2.3"/>
      <path d="M67 132L76 135M70 141L78 141" stroke="#ba736a" stroke-width="1.9" fill="none"/>
      <path d="M128 108Q145 101 155 114M146 75Q158 81 161 88" stroke="#e4e2dc" stroke-width="4" fill="none"/>
    </g>`;
}

function beluga() {
  return `
    <defs>
      ${gradient('snow', '#ffffff', '#f7fcff', '#b6d9ea', .32, .14)}
      ${gradient('fluke', '#fcffff', '#e3f1f9', '#9ec8df', .61, .25)}
    </defs>
    <g stroke="#56839a" stroke-width="3">
      <path d="M75 114Q62 133 47 139C41 143 48 151 61 150Q89 146 102 120"
        fill="#bfdfed"/>
      <path d="M21 70C17 39 43 21 72 32Q84 37 95 51
        C112 54 134 59 152 76Q183 101 201 75
        Q181 68 176 40Q198 41 211 56Q224 50 233 57
        Q228 72 217 80C212 120 179 139 147 142Q104 147 69 125Q55 117 42 115
        Q14 110 13 94Q5 84 21 70Z" fill="url(#@snow)"/>
      <path d="M20 98Q33 110 56 104Q70 101 89 110Q155 149 203 98
        Q185 136 155 138Q114 147 72 125Q57 114 38 112Q23 108 20 98Z"
        fill="#d7edf8" stroke="none"/>
      <path d="M93 108C96 138 127 173 144 162Q150 158 139 145Q121 114 115 108"
        fill="url(#@fluke)"/>
      <path d="M14 94Q27 97 38 88M21 70Q26 73 37 70" stroke-width="2.8" fill="none"/>
      <path d="M35 53Q47 34 69 43M99 61Q123 64 137 77" fill="none" stroke="#fff" stroke-width="6"/>
      <ellipse cx="62" cy="96" rx="10.5" ry="5.5" fill="#ffbec0" opacity=".67" stroke="none"/>
      ${eye(57,79,6.5,'#344b5d')}
      <path d="M78 42Q82 41 87 45" fill="none" stroke-width="2.6"/>
    </g>`;
}

function orangutan() {
  return `
    <defs>
      ${gradient('fur', '#ffbb60', '#e57a36', '#ad472b')}
      ${gradient('fur2', '#ffad45', '#cd5928', '#a33c26', .32, .48)}
      ${gradient('face', '#ad7b5b', '#81513d', '#633c30')}
      ${gradient('snout', '#f2b484', '#d89368', '#bd744f')}
    </defs>
    <g stroke="#753d29" stroke-width="2.8">
      <path d="M83 83C45 84 29 109 21 128L28 125L21 148L30 144L29 156L53 161
        Q72 135 86 119" fill="url(#@fur2)"/>
      <path d="M30 149C21 149 7 161 17 166Q17 174 30 173Q40 178 49 170Q55 166 53 156Z"
        fill="url(#@face)"/>
      <path d="M18 167L25 160M30 173L36 162M42 173L46 164" fill="none" stroke-width="2"/>
      <path d="M81 78Q44 111 63 149L56 150Q73 170 103 165L110 171L120 165
        L131 169Q179 158 184 124Q177 87 145 81Z" fill="url(#@fur)"/>
      <path d="M100 106Q78 118 96 148Q108 160 138 148Q154 137 143 114Q131 95 100 106"
        fill="url(#@fur2)" stroke="none"/>
      <path d="M91 142Q75 109 54 125C38 139 58 165 80 165L89 161L98 166"
        fill="url(#@fur)"/>
      <path d="M74 158Q59 169 64 175Q68 183 81 180Q94 184 100 176Q111 164 102 157
        Q99 152 90 155Q84 150 74 158Z" fill="url(#@face)"/>
      <path d="M71 178Q70 172 75 167M81 180Q79 173 84 168M91 180L93 170
        M91 155Q87 165 98 162" stroke-width="2" fill="none"/>
      <path d="M135 147C149 111 181 120 183 138Q185 163 159 167L155 163L139 168"
        fill="url(#@fur2)"/>
      <path d="M159 160Q149 150 138 155Q132 151 126 157Q120 163 125 174
        Q130 181 143 180Q154 184 162 174Q165 167 159 160Z" fill="url(#@face)"/>
      <path d="M154 178L151 168M144 180L141 168M133 179L132 169
        M137 155Q140 165 128 162" stroke-width="2" fill="none"/>
      <path d="M150 80C188 77 208 98 215 125L207 121L216 140L206 136L207 148
        Q190 164 154 154L156 145L145 145L150 132Q174 133 173 115L168 119L166 110"
        fill="url(#@fur)"/>
      <path d="M155 134Q136 126 126 132Q116 130 115 138Q108 143 113 149
        Q110 155 120 157Q133 163 156 151Q158 145 155 134"
        fill="url(#@face)"/>
      <path d="M116 137L130 141M113 149L127 150M127 132Q125 143 141 143"
        fill="none" stroke-width="2"/>
      <path d="M83 56Q71 49 66 61Q63 75 78 79M155 52Q172 48 172 63Q172 74 161 76"
        fill="url(#@snout)"/>
      <path d="M74 57Q70 27 99 21L93 15Q106 13 114 18L117 8Q133 9 138 22
        Q162 28 164 56L169 71L162 70L162 88L155 84Q147 104 121 110
        L114 105L106 111Q85 104 77 89L71 94L72 76L66 79Z" fill="url(#@fur)"/>
      <path d="M78 64Q79 40 94 39Q102 37 112 44Q126 32 142 39Q155 45 151 65
        Q147 100 114 102Q82 102 78 64Z" fill="url(#@face)" stroke="#854225" stroke-width="2.4"/>
      <path d="M86 59Q90 50 101 54M123 52Q134 45 143 55" stroke="#da9a68" stroke-width="3.2" fill="none"/>
      ${eye(97,63,6.3,'#281e1b')}${eye(132,61,6.3,'#281e1b')}
      <path d="M88 83Q89 73 104 71Q108 66 114 66Q121 66 126 70
        Q139 70 141 82Q144 101 116 103Q89 104 88 83Z" fill="url(#@snout)" stroke-width="2"/>
      <path d="M104 87Q116 95 128 85" stroke-width="2.8" fill="none"/>
      <path d="M106 77L110 75M118 75L122 76" stroke-width="3.6" fill="none" stroke="#6b3b2f"/>
      <path d="M83 39Q89 28 103 26M121 20L126 26M144 31L151 38M47 108L37 123
        M58 109L47 130M184 102Q199 111 201 123M188 119L193 129M176 141L188 137
        M61 133L69 129" fill="none" stroke="#ffc466" stroke-width="3.3"/>
    </g>`;
}

function fishColors() {
  return `<defs>
    ${gradient('sac','#fff8b9','#ffd267','#efa443')}
    ${gradient('drop','#fffdf4','#fff3bb','#fabb6f')}
    ${gradient('skin','#fffdf3','#f5dfaa','#d2b26f')}
    ${gradient('egg','#fffff5','#f1faf3','#bfdfe5')}
  </defs>`;
}

// The egg envelope stays the same size during early cleavage.
function cells(points){
  return points.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#@blast)" stroke="#9e623f" stroke-width="1.6"/>
    <circle cx="${x}" cy="${y}" r="${r*.32}" fill="#b75b51"/>`).join('');
}
function ring(n,r,size){
  return Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n;
    return [120+r*Math.cos(a),95+r*Math.sin(a),size];
  });
}
function dividingEgg(stage){
  const points=stage==='two'?[[88,95,33],[152,95,33]]:
    stage==='many'?[...ring(9,47,17),...ring(4,19,15)]:
    [...ring(15,55,12),[88,81,11],[86,99,11],[101,70,10],[104,88,10],[99,105,10]];
  return `<circle cx="120" cy="95" r="79" fill="#fff6da" stroke="#dca969" stroke-width="3"/>
    <circle cx="120" cy="95" r="71" fill="#dbf3ef" stroke="#eecc91" stroke-width="2"/>${cells(points)}`;
}
function fishEgg(stage) {
  const developed=stage==='eye'||stage==='eye-form';
  const dark=stage==='eye';
  const drops = developed ? [[134,126,12]] :
    [[96,129,10],[116,136,6],[119,119,9],[140,133,11],[131,109,4],[150,114,5],[84,112,5]];
  return `${fishColors()}
    <g stroke-linecap="round" stroke-width="2.6">
      <path d="M64 42Q27 27 34 8M61 52Q25 47 14 18M61 48Q24 19 16 43"
        stroke="#8aafb3" fill="none" stroke-width="1.8"/>
      <circle cx="120" cy="95" r="80" stroke="#5f98a9" fill="url(#@egg)" fill-opacity=".82"/>
      <circle cx="120" cy="95" r="74" stroke="#fff" stroke-width="3" fill="none"/>
      <circle cx="120" cy="${developed ? 100 : 96}" r="${developed ? 49 : 60}"
        stroke="#cc8836" fill="url(#@sac)"/>
      ${drops.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#@drop)" stroke="#d89641" stroke-width="1.5"/>
        <circle cx="${x-.3*r}" cy="${y-.33*r}" r="${r*.28}" fill="#fff" stroke="none"/>`).join('')}
      ${developed ? `
        <path d="M74 106C61 108 50 93 56 75Q67 45 98 34
          C145 16 194 58 187 106Q184 148 139 160Q99 172 75 135
          Q73 131 78 132C118 171 174 141 168 96
          Q163 58 123 59C108 60 102 70 99 81Q98 102 74 106Z"
          stroke="#a47747" fill="url(#@skin)"/>
        <path d="M121 44C179 40 210 133 142 153" fill="none" stroke="#c69450" stroke-width="2"/>
        <path d="M117 38L118 53M128 37L128 53M140 39L137 54M151 45L145 57M162 52L152 62
          M170 62L159 69M176 73L165 79M180 86L170 88M182 98L172 98M180 110L171 108
          M176 122L169 119M170 132L165 128M161 140L156 136" fill="none" stroke="#c89e5c" stroke-width="1.8"/>
        <path d="M96 74Q119 72 118 101Q120 112 121 119M117 97Q143 85 155 104"
          fill="none" stroke="#df8c63" stroke-width="1.8"/>
        <circle cx="76" cy="80" r="17" fill="#fff9dc" stroke="#a97c3e"/>
        ${dark?eye(75,80,13):'<circle cx="76" cy="80" r="9" fill="#ebc889"/>'}
        ${dark && dots([[81,53,2.2],[91,48,2.4],[105,42,2],[99,52,1.6],[64,64,1.5],[139,48,1.5],[162,60,2],[175,87,1.8],[175,113,1.5]], '#855431') || ''}
      ` : `
        ${stage==='two'?cells([[108,39,12],[132,39,12]]):
          stage==='many'?cells([[90,43,7],[103,39,7],[116,37,7],[129,37,7],[142,40,7],[153,47,7],[110,29,6],[123,28,6],[136,30,6]]):
          stage==='body'?'<path d="M65 76Q61 61 79 49Q124 9 170 53Q186 71 186 96Q171 62 140 56Q110 50 90 75Q76 90 65 76Z" stroke="#ad7141" fill="url(#@skin)"/>':
          '<path d="M85 49Q104 22 131 31Q146 33 158 51Q118 36 85 49" stroke="#d3a561" stroke-width="2" fill="#ffefbc"/>'}
        <path d="M76 82Q83 62 104 58" stroke="#fff9d9" stroke-width="6" fill="none"/>
        ${dots([[78,94,3],[112,57,2.2],[160,74,3],[95,91,2],[137,80,2.2],[147,95,3]], '#fff4bf')}
      `}
      <path d="M54 68Q65 37 95 29M104 26L112 25M165 152Q175 146 180 136"
        fill="none" stroke="#fff" stroke-width="4.8"/>
    </g>`;
}

function fry() {
  return `${fishColors()}
    <g stroke="#9c723d" stroke-width="2.4" transform="rotate(-5 120 95)">
      <path d="M60 79Q107 54 174 69Q204 77 222 72Q232 82 227 99
        Q215 112 172 105Q129 97 95 109L68 111Z"
        stroke="#7da9ba" stroke-width="2.2" fill="url(#@egg)" fill-opacity=".78"/>
      <path d="M41 95C46 145 97 144 109 98Q76 74 41 95Z"
        stroke="#c98935" fill="url(#@sac)"/>
      <circle cx="75" cy="119" r="8.5" stroke="#d7943f" stroke-width="1.6" fill="url(#@drop)"/>
      <path d="M14 89Q28 63 61 70Q78 72 99 76C154 76 167 88 213 85
        Q217 87 213 90C157 94 143 90 108 97Q83 105 65 100
        Q43 113 20 100Z" fill="url(#@skin)"/>
      <path d="M16 92L24 92M61 88Q66 90 74 86Q88 81 90 89L73 97L63 94" fill="#ffe4a7" stroke-width="1.8"/>
      <path d="M100 80Q133 81 155 86L210 88M99 81L94 95M109 82L104 94M119 82L115 93M129 83L125 92
        M139 84L136 91M149 85L146 91M159 86L156 91M169 86L167 90" fill="none" stroke="#bd945f" stroke-width="1.6"/>
      <circle cx="40" cy="86" r="15" fill="#fff8df" stroke="#b78750" stroke-width="2"/>
      ${eye(39,86,12)}
      ${dots([[61,75,2.3],[69,77,1.5],[80,79,2],[90,81,1.2],[119,78,1.6],[129,80,1.5],[137,82,1.5],[160,83,1.4],[180,85,1.2],[52,101,1.7],[86,102,1.8],[92,98,1.5]],'#76512e')}
      <path d="M75 116L73 118M53 112L59 118" stroke="#fff8cd" stroke-width="3" fill="none"/>
    </g>`;
}

// Diagram of the shared connection described on p.130. Each cord starts on
// the placental disc and ends at the underside of the species-specific body.
function inWomb(id,small=false){
  const subjects={
    mouse:[115,104,`
      <path d="M87 126C116 161 180 150 173 120Q172 115 165 119" fill="none" stroke="#626778" stroke-width="6"/>
      <path d="M87 126C116 161 180 150 173 120Q172 115 165 119" fill="none" stroke="#c4c6ce" stroke-width="3"/>
      <path d="M86 83C53 95 72 146 105 132Q124 126 114 103L118 82Z"/>
      <path d="M96 55C62 52 62 101 98 98Q121 99 138 83L126 72Q118 53 96 55Z"/>
      <path d="M99 92C91 79 78 90 82 99Q88 108 97 99" fill="#f4a18f"/>
      <path d="M109 77Q114 82 120 76" fill="none" stroke="#7f4944"/>
      <circle cx="138" cy="82" r="3" fill="#b75a57"/>
      <path d="M96 108Q113 109 123 95Q128 91 129 98Q125 112 106 116M91 124Q100 110 116 119L132 123Q135 129 124 129L109 126Q101 135 94 130"/>`],
    beluga:[116,107,`
      <path d="M86 87Q90 58 114 57Q134 56 137 77L145 81Q149 92 128 95L116 107Q104 126 134 133Q147 136 158 122Q152 112 161 105L166 116L176 115Q177 127 162 129Q145 154 108 144Q68 130 86 87Z" fill="url(#@calf)" stroke="#588597"/>
      <path d="M102 94Q87 98 86 114Q101 113 107 99" fill="#bbd8e4" stroke="#588597"/>
      <path d="M136 88Q140 89 144 86M119 81Q124 85 127 80" fill="none" stroke="#36586c"/>`],
    orangutan:[115,105,`
      <path d="M85 70Q59 98 82 131Q106 149 121 121L112 101L117 76Z"/>
      <path d="M91 97Q92 114 109 112L130 88Q137 76 130 79L116 89Z" fill="#e59f7f"/>
      <circle cx="106" cy="67" r="27" fill="#c57449"/>
      <path d="M105 64Q110 54 123 62Q134 65 132 74Q146 83 131 91Q105 98 100 79Z" fill="#ffce9f"/>
      <circle cx="98" cy="77" r="7"/>
      <path d="M117 71Q122 76 126 71M127 86L134 85" fill="none" stroke="#6c473b"/>
      <path d="M82 91Q74 109 95 107Q107 106 115 91Q116 84 121 88Q129 93 117 100Q97 127 82 111"/>
      <path d="M91 121Q103 111 127 113Q140 117 126 128L112 137Q107 143 101 137Q100 131 110 129L116 124Q105 131 95 131"/>`]
  };
  const [x,y,body]=subjects[id];
  const [fx,fy]= {mouse:[166,128],beluga:[96,104],orangutan:[117,109]}[id];
  const focus=small?`<circle cx="${x+(fx-x)*.74}" cy="${y+(fy-y)*.74}" r="${id==='orangutan'?23:17}" fill="none" stroke="#09665c" stroke-width="3" stroke-dasharray="5 4"/>`:'';
  const cord=`M171 60C193 102 153 79 151 106Q150 118 ${x} ${y}`;
  return `<defs>
      ${gradient('fluid','#fffdf4','#d1eee7','#9ad6d0')}
      ${gradient('skin','#ffedce','#ffc09e','#ec9386')}
      ${gradient('calf','#f1f9ff','#c5dfe9','#97bbcd')}
    </defs>
    <circle cx="120" cy="95" r="85" fill="#ffc6b1" stroke="#df958b" stroke-width="2"/>
    <circle cx="120" cy="95" r="74" fill="url(#@fluid)" stroke="#fff4da" stroke-width="3"/>
    <path d="M66 62Q76 42 96 37" stroke="white" stroke-width="4" fill="none"/>
    <path d="M127 22Q169 22 189 70Q188 81 172 74Q149 57 134 54Q114 47 127 22" fill="#e9837f" stroke="#b65a55" stroke-width="2"/>
    <path d="M171 63Q158 43 135 32M154 44L138 44M164 53L161 39M169 60L177 57" fill="none" stroke="#ffd0ac" stroke-width="3"/>
    <g stroke="#a75e50" stroke-width="2.2" fill="url(#@skin)" transform="translate(${x} ${y}) scale(${small ? .74 : 1}) translate(-${x} -${y})">${body}</g>
    <g fill="none"><path d="${cord}" stroke="#b95e60" stroke-width="8"/>
      <path d="${cord}" stroke="#ffcca9" stroke-width="5"/>
      <path d="${cord}" stroke="#fff0c7" stroke-width="3" stroke-dasharray="3 6"/>
    </g>${focus}`;
}

// Unique paint-server IDs allow several illustrated buttons on the same page.
let instance = 0;
export function animalArt(id) {
  const draw = {medaka, mouse, beluga, orangutan, two:()=>dividingEgg('two'),many:()=>dividingEgg('many'),hollow:()=>dividingEgg('hollow'),
    ...Object.fromEntries(['egg','two','many','body','eye-form','eye'].map(stage=>['medaka-'+stage,()=>fishEgg(stage)])),
    'mouse-shape':()=>inWomb('mouse',true),'beluga-shape':()=>inWomb('beluga',true),
    'orangutan-shape':()=>inWomb('orangutan',true), 'medaka-fry': fry,
    'mouse-womb':()=>inWomb('mouse'), 'beluga-womb':()=>inWomb('beluga'),
    'orangutan-womb':()=>inWomb('orangutan')};
  if (!Object.hasOwn(draw, id)) return '';
  const prefix = 'animal-' + (++instance) + '-';
  const art=draw[id]();
  const paint=art.includes('#@blast')?`<defs>${gradient('blast','#fff9e7','#ffcca1','#f39e79')}</defs>`:'';
  return `<g stroke-linecap="round" stroke-linejoin="round">${(paint+art).replaceAll('@',prefix)}</g>`;
}
