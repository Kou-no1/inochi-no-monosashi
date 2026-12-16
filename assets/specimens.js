// Original schematic drawings. Local coordinates are 200 × 240. The egg has
// a diameter of 200; the other drawings span 240 from crown to lower edge.
const grad = (id, light, mid, shade, cx = 0.37, cy = 0.32, r = 0.76) => `
  <radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">
    <stop stop-color="${light}"/><stop offset=".65" stop-color="${mid}"/>
    <stop offset="1" stop-color="${shade}"/>
  </radialGradient>`;

const skin = id => `
  ${grad(id + '-peach', '#ffe6c7', '#ffccaa', '#f29e8e')}
  ${grad(id + '-cheek', '#f88179', '#fb9c88', '#ffcca8')}
  ${grad(id + '-limb', '#ffe1be', '#ffc9a4', '#f3a390', 0.48, 0.24, 0.86)}
  ${grad(id + '-shade', '#ffd0a6', '#f4a288', '#e88a7a', 0.28, 0.45, 0.8)}`;

export function cellArt() {
  // Irregularly spaced granules are decorative, not a count of organelles.
  const grains = [[72,67,4],[102,94,2],[53,81,2],[126,129,3],[146,83,4],
    [75,159,2],[114,179,5],[98,57,2],[146,152,5],[52,148,5],[77,184,4],
    [63,124,3],[155,123,3],[67,102,1.5],[141,168,2],[42,109,4],
    [32,132,2],[103,158,3],[126,61,6],[91,78,3],[161,99,2],[130,149,2],
    [133,98,2],[132,185,2],[57,167,2],[84,64,2],[117,84,4],[165,137,1.5]];
  return `
    <defs>
      ${grad('ov-shell', '#fffdf2', '#fff9da', '#ffdcad')}
      ${grad('ov-body', '#fff4cd', '#ffcf99', '#f9a28c')}
      ${grad('ov-core', '#ffc495', '#f89184', '#e57672')}
      ${grad('ov-speck', '#fff6d7', '#ffdd9e', '#f3a470')}
    </defs>
    <circle cx="100" cy="120" r="98.5" fill="url(#ov-shell)" fill-opacity=".92" stroke="#de8a66" stroke-width="3"/>
    <circle cx="100" cy="120" r="92" fill="none" stroke="#fffdf2" stroke-width="3"/>
    <circle cx="100" cy="120" r="81" fill="url(#ov-body)" stroke="#ec946d" stroke-width="2.6"/>
    <circle cx="100" cy="120" r="77" fill="none" stroke="#ffecbc" stroke-width="1.6"/>
    <g fill="url(#ov-speck)" stroke="#e89b69" stroke-width=".75" opacity=".86">
      ${grains.map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}
    </g>
    <circle cx="94" cy="122" r="27.5" fill="#ffedc0" stroke="#ed9676" stroke-width="1.5"/>
    <circle cx="94" cy="122" r="24" fill="url(#ov-core)"/>
    <circle cx="101" cy="123" r="8.5" fill="#d06569" opacity=".7"/>
    <g stroke="#fff" stroke-linecap="round" fill="none">
      <path d="M77 114Q80 107 88 105" stroke-width="4" opacity=".7"/>
      <path d="M29 84Q43 54 73 47" stroke-width="6" opacity=".87"/>
      <path d="M16 93Q25 63 53 46" stroke-width="4"/>
      <path d="M149 194Q176 175 183 151" stroke-width="3" opacity=".82"/>
    </g>
    <g fill="#fff" opacity=".82">
      <ellipse cx="61" cy="70" rx="11" ry="5" transform="rotate(-37 61 70)"/>
      <circle cx="46" cy="87" r="4"/><circle cx="136" cy="104" r="3"/>
      <circle cx="81" cy="46" r="3"/><circle cx="118" cy="155" r="2.6"/>
    </g>`;
}

export function embryoArt() {
  return `<g class="head-down" transform="rotate(180 100 120)">
    <defs>
      ${skin('em')}
      <radialGradient id="em-glow">
        <stop stop-color="#ff3f52"/><stop offset="1" stop-color="#ff5965" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g fill="url(#em-peach)" stroke="#cb7869" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M98 1.5C51 1.5 20 30 20 73C20 98 32 113 54 111
        C62 110 69 108 75 105C76 117 85 132 99 137Q110 145 106 154
        C106 168 114 173 108 187C100 202 80 204 65 199
        Q45 191 42 178C40 171 32 171 31 180
        C28 213 61 238.5 97 238.5C152 238.5 183 194 183 133
        C183 65 162 1.5 98 1.5Z"/>
      <path fill="#ed9781" opacity=".42" stroke="none" d="M32 180C31 216 72 229 104 218
        C164 197 171 109 147 57Q139 34 115 17
        C159 35 182 83 181 135Q179 233 96 237Q38 238 32 180"/>
      <path d="M30 72Q30 38 61 23M72 18L79 16" stroke="#fff0d4" stroke-width="6" fill="none"/>
      <path d="M77 104Q93 94 95 79M81 96Q72 97 67 94M85 89Q76 88 72 85"
        stroke="#df856f" stroke-width="2.3" fill="none"/>
      <g fill="none" stroke="#db816d" stroke-width="4" opacity=".68">
        <path d="M133 68L146 63M139 78L151 73M142 88L155 84M145 99L158 95
          M147 111L160 108M148 123L161 121M148 135L162 134M148 147L161 149
          M146 159L159 162M143 171L156 175M139 181L151 187M134 191L145 198
          M126 200L136 208M117 208L125 217M106 214L112 224M95 218L98 227"/>
      </g>
      <ellipse cx="56" cy="75" rx="11" ry="12" fill="#d17b69" stroke="#ed9f80"/>
      <ellipse cx="53" cy="72" rx="4" ry="3" fill="#ffd4a8" stroke="none"/>
      <g id="early-limbs" fill="url(#em-limb)" stroke-width="2.4">
        <path d="M132 139Q123 129 113 135C99 147 110 161 122 153Q130 147 134 148"/>
        <path d="M124 177Q116 173 106 180C97 189 107 198 114 192L123 187"/>
      </g>
      <g id="tiny-heart" transform="translate(-1 -8)" stroke="none">
        <circle cx="103" cy="114" r="31" fill="url(#em-glow)" opacity=".72"/>
        <circle cx="103" cy="114" r="10" fill="#ea4858" stroke="#ffdfb4" stroke-width="2.4"/>
        <circle cx="100" cy="111" r="3" fill="#fff2c8"/>
      </g>
    </g></g>`;
}

export function fetusArt() {
  return `<g class="head-down" transform="rotate(180 100 120)">
    <defs>${skin('ft')}</defs>
    <g stroke="#be7061" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
      <g fill="url(#ft-shade)">
        <path d="M123 134Q99 113 72 125L49 115Q47 104 40 102
          Q37 100 35 104Q29 100 27 105Q21 105 23 112Q19 116 24 122
          Q28 130 39 130Q58 153 81 150L114 148Z"/>
        <path d="M146 191Q123 176 79 168Q39 154 35 175
          Q32 186 48 204L56 213Q50 222 41 222Q34 223 35 229Q36 235 50 235
          Q65 234 77 227Q87 221 82 210L71 187Q104 210 135 221Z"/>
      </g>
      <path d="M112 87C127 79 155 93 168 114Q192 148 192 185
        C194 214 179 231 156 231Q124 230 106 203
        C90 182 82 167 87 150Q94 133 104 126Z" fill="url(#ft-peach)"/>
      <path d="M156 104C173 124 188 159 182 190Q176 224 145 228
        C177 235 196 211 190 176Q185 131 156 104" stroke="none" fill="#dc8774" opacity=".46"/>
      <path d="M36 104Q38 107 37 110M27 106Q30 106 31 110M24 112Q26 112 27 114
        M40 223Q45 224 44 227M37 229Q41 229 41 231"
        stroke="#c57463" stroke-width="1.9" fill="none"/>
      <path d="M90 157Q91 161 95 161" fill="none" stroke-width="2"/>
      <path d="M99 124Q126 135 149 108L155 95L110 97Z" fill="#e38e79" stroke="none" opacity=".62"/>
      <g fill="url(#ft-peach)">
        <path d="M138 109Q157 101 166 77C179 35 149 1.4 107 1.4
          C70 1.4 43 24 44 58Q44 65 48 71L44 78Q42 84 52 85
          Q52 91 56 94Q60 97 63 103Q67 116 82 117
          C98 117 110 111 119 107"/>
        <path d="M129 10C175 43 153 99 116 107Q146 114 164 75Q177 28 129 10Z"
          stroke="none" fill="#e69580" opacity=".3"/>
        <path d="M113 77C118 62 140 67 134 83Q131 95 119 92"/>
      </g>
      <path d="M120 79Q124 73 128 78Q129 81 125 84" stroke="#d98570" stroke-width="2.2" fill="none"/>
      <path d="M57 40Q65 19 92 14M101 13L106 13" fill="none" stroke="#fff1d9" stroke-width="5.5" opacity=".86"/>
      <g id="fetal-hair" stroke="#8c5b4d" stroke-width="3.3" fill="none">
        <path d="M112 7Q93 5 82 16Q78 21 82 24Q88 29 93 22"/>
        <path d="M97 6Q82 6 74 15M120 9Q111 8 104 13"/>
      </g>
      <ellipse cx="84" cy="89" rx="17" ry="12" fill="url(#ft-cheek)" opacity=".84" stroke="none"/>
      <path d="M61 66Q69 74 80 67" fill="none" stroke="#744636" stroke-width="3.6"/>
      <path d="M63 55Q67 52 74 54" stroke="#ac6c55" stroke-width="2.6" fill="none"/>
      <path d="M57 95Q62 97 66 93" fill="none" stroke="#a35f50" stroke-width="2.4"/>
      <path d="M140 122C138 137 126 150 109 152Q90 154 66 135
        Q53 134 50 128Q45 125 48 119Q45 113 51 110
        Q53 104 59 107Q62 102 68 107Q79 112 79 122
        Q93 128 101 126Q115 115 119 114" fill="url(#ft-limb)"/>
      <path d="M52 111Q58 110 63 115M49 119Q55 117 59 122M51 127Q54 125 57 128
        M78 123Q74 126 74 131M102 128Q107 128 110 131"
        stroke="#cf806d" stroke-width="2" fill="none"/>
      <g id="fetal-leg">
        <path d="M163 189C148 181 124 181 104 174
          Q84 166 76 178C68 191 86 205 103 217
          Q99 222 87 223C71 223 72 233 80 236Q85 238.6 94 238.6
          Q110 238.6 124 231Q134 226 129 217L119 205
          Q138 220 158 219Q176 217 177 201Q177 198 175 196" fill="url(#ft-limb)"/>
        <path d="M119 205Q115 200 109 199M103 217Q107 216 110 218
          M82 225Q86 227 84 230M79 231Q82 232 82 234" fill="none" stroke="#cf806d" stroke-width="2"/>
        <path d="M82 184Q83 176 94 178" fill="none" stroke="#ffead1" stroke-width="4.5"/>
      </g>
    </g></g>`;
}

export function babyArt() {
  return `
    <defs>
      ${skin('nb')}
      ${grad('nb-wrap', '#eefff3', '#a3e3ce', '#6abda9', 0.38, 0.35, 0.8)}
      ${grad('nb-fold', '#efffef', '#b3ecd3', '#84cebe', 0.6, 0.27, 0.88)}
      <g id="nb-petal">
        <path d="M0 -8Q0 0 7 0Q0 0 0 8Q0 0 -7 0Q0 0 0 -8" fill="#fffcef"/>
      </g>
    </defs>
    <g stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
      <path fill="url(#nb-wrap)" stroke="#478d84" d="M100 1.5C46 1.5 14 34 17 84
        Q18 109 27 136Q26 187 53 217Q73 238.5 101 238.5
        Q139 238.5 158 200Q180 160 177 124Q184 98 183 77
        C182 33 150 1.5 100 1.5Z"/>
      <path d="M23 89C14 39 54 11 99 11C145 11 182 38 176 87
        Q169 149 101 151Q40 147 23 89" fill="#6fb8a8" stroke="#fffef0" stroke-width="6"/>
      <g stroke="#bc725e">
        <path fill="url(#nb-limb)" d="M46 80C34 72 24 91 43 98L55 97L145 97
          L157 98C176 91 166 72 154 80Z"/>
        <path fill="url(#nb-peach)" d="M100 21C64 21 42 46 42 76C42 107 66 123 100 123
          C134 123 158 107 158 76C158 46 136 21 100 21Z"/>
      </g>
      <g fill="url(#nb-cheek)" stroke="none" opacity=".86">
        <ellipse cx="66" cy="90" rx="13" ry="9"/>
        <ellipse cx="134" cy="90" rx="13" ry="9"/>
      </g>
      <path d="M64 77Q72 85 83 77M117 77Q127 85 136 77" fill="none" stroke="#73493c" stroke-width="3.8"/>
      <path d="M65 65Q72 61 78 64M122 64Q128 61 135 65" fill="none" stroke="#aa6e58" stroke-width="2.6"/>
      <path d="M97 86Q100 89 103 86" stroke="#d38d73" stroke-width="2.4" fill="none"/>
      <path d="M92 96Q100 104 108 96" fill="none" stroke="#975545"/>
      <path d="M78 29Q100 16 110 33C117 47 93 51 95 39Q96 35 101 36M110 23Q125 26 123 37"
        stroke="#875744" fill="none" stroke-width="3.8"/>
      <g stroke="#478d84">
        <path d="M26 107Q73 133 123 135L170 143Q174 178 148 211Q116 193 72 174Q24 159 26 107Z" fill="url(#nb-fold)"/>
        <path d="M29 144Q64 168 107 181Q138 194 149 211Q128 238.5 101 238.5Q38 237 29 144Z" fill="url(#nb-wrap)"/>
        <path d="M175 103Q131 124 103 147Q64 178 53 217Q73 238.5 101 238.5
          Q151 238.5 171 171Q182 136 175 103Z" fill="url(#nb-fold)"/>
      </g>
      <path d="M33 119Q51 129 93 137M169 115Q100 142 63 215" fill="none" stroke="#fffef1" stroke-width="5"/>
      <g stroke="none">
        <use href="#nb-petal" x="146" y="149"/><use href="#nb-petal" x="105" y="188"/>
        <use href="#nb-petal" x="54" y="149"/><use href="#nb-petal" x="131" y="209"/>
        <g fill="#ffffed">
          <circle cx="144" cy="180" r="3.5"/><circle cx="90" cy="215" r="3.5"/>
          <circle cx="123" cy="167" r="2.5"/><circle cx="71" cy="154" r="2.5"/>
        </g>
      </g>
    </g>`;
}
