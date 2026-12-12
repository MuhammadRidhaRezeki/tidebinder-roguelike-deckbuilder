// art.js — every character is hand-drawn inline SVG: the lantern-keeper hero
// and eighteen drowned-tower foes, each with its own silhouette. No images.

const eye = (x, y, r = 5, c = '#ffe9a8') =>
  `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#0a1622"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

export function heroArt(h = 238) {
  return `<svg viewBox="0 0 220 260" height="${h}" role="img" aria-label="The Tidebinder, lantern in hand">
  <defs>
    <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff3c4"/><stop offset="45%" stop-color="#ffb648" stop-opacity=".85"/>
      <stop offset="100%" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
    <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1d6a7c"/><stop offset="100%" stop-color="#0b2e44"/></linearGradient>
  </defs>
  <circle cx="164" cy="128" r="54" fill="url(#lampGlow)"/>
  <path d="M62 252 L78 128 Q80 92 110 88 Q140 92 142 128 L158 252 Q110 266 62 252Z" fill="url(#coat)" stroke="#7fd4c4" stroke-width="2.5"/>
  <path d="M78 128 Q110 146 142 128 L146 168 Q110 184 74 168Z" fill="#0e4258" opacity=".8"/>
  <path d="M110 96 L110 252" stroke="#ffb648" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
  <circle cx="110" cy="66" r="27" fill="#f2c79b" stroke="#8a5a34" stroke-width="2"/>
  <path d="M78 62 Q82 30 110 28 Q138 30 142 62 L152 66 Q110 52 68 66Z" fill="#123c56" stroke="#7fd4c4" stroke-width="2.5"/>
  <rect x="102" y="14" width="16" height="18" rx="4" fill="#ffb648" stroke="#8a5a10" stroke-width="2"/>
  ${eye(100, 66, 3.4, '#2c1a08')}${eye(121, 66, 3.4, '#2c1a08')}
  <path d="M101 80 Q110 86 120 80" stroke="#8a5a34" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M140 118 Q162 112 166 96" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
  <path d="M166 96 L168 106" stroke="#5a3a14" stroke-width="4"/>
  <g><rect x="150" y="106" width="37" height="46" rx="8" fill="#2c1a08" stroke="#ffb648" stroke-width="3"/>
  <rect x="157" y="113" width="23" height="32" rx="5" fill="#ffd76a"/>
  <path d="M168 120 Q176 132 168 142 Q160 132 168 120Z" fill="#ff8a3d"/></g>
  <path d="M80 120 Q58 138 56 166" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
  <g transform="rotate(-14 52 182)"><rect x="34" y="158" width="36" height="50" rx="6" fill="#f6e7c8" stroke="#8a6428" stroke-width="2.5"/>
  <path d="M42 172 Q52 162 62 172 Q52 182 42 172Z" fill="#2fd4c4"/><path d="M42 190h20M42 198h14" stroke="#8a6428" stroke-width="2.5"/></g>
  <path d="M84 252 q6-14 14 0 M122 252 q6-14 14 0" stroke="#ffb648" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function body(hue, inner, viewBox = '0 0 240 240') {
  return `<svg viewBox="${viewBox}" height="238" role="img" aria-label="enemy">
  <defs><linearGradient id="g${hue}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="hsl(${hue} 55% 46%)"/><stop offset="100%" stop-color="hsl(${hue} 65% 20%)"/>
  </linearGradient></defs>${inner}</svg>`;
}
const F = hue => `fill="url(#g${hue})" stroke="hsl(${hue} 70% 68%)" stroke-width="2.5"`;

const ART = {
  crab: h => `
    <path d="M40 190 Q14 150 34 112 Q58 140 66 168Z" ${F(h)}/><path d="M200 190 Q226 150 206 112 Q182 140 174 168Z" ${F(h)}/>
    <circle cx="42" cy="104" r="26" ${F(h)}/><circle cx="198" cy="104" r="26" ${F(h)}/>
    <path d="M42 84 L58 62 L66 90Z" fill="hsl(${h} 70% 60%)"/><path d="M198 84 L182 62 L174 90Z" fill="hsl(${h} 70% 60%)"/>
    <ellipse cx="120" cy="158" rx="76" ry="54" ${F(h)}/>
    <path d="M58 148 Q120 118 182 148 M66 176 Q120 152 174 176" stroke="hsl(${h} 70% 70%)" stroke-width="3" fill="none" opacity=".7"/>
    <path d="M92 112 L86 84 M148 112 L154 84" stroke="hsl(${h} 60% 40%)" stroke-width="7" stroke-linecap="round"/>
    ${eye(86, 78, 7)}${eye(154, 78, 7)}
    <path d="M96 182 Q120 196 144 182" stroke="#2c1408" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 206 l-22 16 M76 214 l-14 18 M188 206 l22 16 M164 214 l14 18" stroke="hsl(${h} 60% 36%)" stroke-width="8" stroke-linecap="round"/>`,
  eel: h => `
    <path d="M40 226 Q30 160 84 150 Q150 138 132 92 Q120 58 162 44" fill="none" stroke="hsl(${h} 60% 34%)" stroke-width="34" stroke-linecap="round"/>
    <path d="M40 226 Q30 160 84 150 Q150 138 132 92 Q120 58 162 44" fill="none" stroke="hsl(${h} 75% 58%)" stroke-width="7" stroke-linecap="round" stroke-dasharray="3 17"/>
    <ellipse cx="176" cy="44" rx="34" ry="25" ${F(h)} transform="rotate(-14 176 44)"/>
    <path d="M196 56 L226 66 L198 76Z" fill="#eaf7ff"/>${eye(182, 38, 6)}
    <circle cx="162" cy="16" r="13" fill="#ffd76a"/><circle cx="162" cy="16" r="24" fill="#ffb648" opacity=".28"/>
    <path d="M150 26 Q158 20 162 28" stroke="hsl(${h} 60% 34%)" stroke-width="5" fill="none"/>`,
  bell: h => `
    <path d="M120 26 Q126 8 140 12" stroke="#8a6428" stroke-width="7" fill="none"/>
    <path d="M120 30 Q66 44 62 118 L52 176 Q120 196 188 176 L178 118 Q174 44 120 30Z" ${F(h)}/>
    <path d="M62 140 Q120 160 178 140" stroke="hsl(${h} 80% 72%)" stroke-width="5" fill="none"/>
    <ellipse cx="120" cy="182" rx="68" ry="15" fill="hsl(${h} 60% 26%)" stroke="hsl(${h} 80% 72%)" stroke-width="3"/>
    <circle cx="120" cy="204" r="17" fill="hsl(${h} 75% 55%)" stroke="#5a3a10" stroke-width="3"/>
    ${eye(96, 104, 7)}${eye(144, 104, 7)}
    <path d="M98 132 Q120 120 142 132" stroke="#3a2408" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 70 q-8 34 2 62 M164 70 q8 34-2 62" stroke="rgba(255,255,255,.35)" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  kelp: h => `
    ${[52, 88, 120, 152, 188].map((x, i) => `<path d="M${x} 232 Q${x + (i % 2 ? 26 : -26)} 160 ${x} 96 Q${x + (i % 2 ? -18 : 18)} 52 ${x + (i % 2 ? 8 : -8)} ${26 + i * 7}" fill="none" stroke="hsl(${h + i * 8} 55% ${30 + i * 5}%)" stroke-width="${17 - i}" stroke-linecap="round"/>`).join('')}
    <ellipse cx="120" cy="150" rx="46" ry="56" ${F(h)}/>
    ${eye(102, 132, 7, '#b9ffc4')}${eye(138, 132, 7, '#b9ffc4')}
    <path d="M92 172 Q120 196 148 172 L140 188 L128 176 L116 190 L104 176Z" fill="#eaf7e0"/>`,
  gull: h => `
    <path d="M104 128 Q30 84 12 30 Q74 44 112 92Z" ${F(h)}/><path d="M140 124 Q206 66 232 84 Q196 140 150 150Z" ${F(h)}/>
    <ellipse cx="122" cy="152" rx="44" ry="58" ${F(h)} transform="rotate(-8 122 152)"/>
    <circle cx="138" cy="92" r="30" ${F(h)}/>
    <path d="M164 92 L214 104 L162 116Z" fill="#ffb648" stroke="#8a5a10" stroke-width="2.5"/>
    ${eye(142, 86, 6, '#ff8a7a')}
    <path d="M104 204 l-8 26 M134 206 l2 26" stroke="#ffb648" stroke-width="6" stroke-linecap="round"/>
    <path d="M88 150 q30 18 62 4" stroke="rgba(255,255,255,.4)" stroke-width="6" fill="none"/>`,
  brute: h => `
    <ellipse cx="120" cy="148" rx="82" ry="76" ${F(h)}/>
    ${[[70,96,17],[112,78,21],[158,94,15],[86,140,13],[150,142,17],[120,116,11]].map(([x,y,r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${h} 45% 62%)" stroke="hsl(${h} 60% 30%)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="hsl(${h} 55% 34%)"/>`).join('')}
    ${eye(94, 158, 6)}${eye(146, 158, 6)}
    <path d="M88 192 Q120 178 152 192" stroke="#0c2418" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M44 168 Q18 190 26 222 M196 168 Q222 190 214 222" stroke="hsl(${h} 55% 32%)" stroke-width="20" fill="none" stroke-linecap="round"/>`,
  wraith: h => `
    <path d="M120 22 Q176 40 172 118 L186 224 L152 196 L128 228 L104 196 L72 226 L70 118 Q66 40 120 22Z" ${F(h)} opacity=".94"/>
    <ellipse cx="120" cy="92" rx="42" ry="50" fill="hsl(${h} 60% 82%)" opacity=".9"/>
    ${eye(104, 88, 6, '#3a1c6e')}${eye(136, 88, 6, '#3a1c6e')}
    <ellipse cx="120" cy="122" rx="10" ry="16" fill="#2c1450"/>
    <path d="M72 140 Q38 158 30 196 M168 140 Q202 158 210 196" stroke="hsl(${h} 55% 44%)" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  hermit: h => `
    <path d="M52 208 Q30 110 104 66 Q186 22 206 104 Q218 168 158 196 Q104 220 82 176 Q64 140 104 124 Q136 112 142 142" fill="none" stroke="hsl(${h} 62% 44%)" stroke-width="30" stroke-linecap="round"/>
    <path d="M52 208 Q30 110 104 66 Q186 22 206 104" fill="none" stroke="hsl(${h} 80% 68%)" stroke-width="5" stroke-dasharray="4 20"/>
    <rect x="128" y="58" width="92" height="34" rx="15" fill="#24303c" stroke="#9fb8c8" stroke-width="3" transform="rotate(-16 174 75)"/>
    <circle cx="216" cy="50" r="19" fill="#101a24" stroke="#9fb8c8" stroke-width="3"/>
    ${eye(96, 196, 6)}${eye(128, 202, 6)}
    <path d="M70 226 l-24 8 M160 224 l22 10" stroke="hsl(${h} 60% 36%)" stroke-width="9" stroke-linecap="round"/>`,
  choir: h => `
    ${[64, 120, 176].map((x, i) => `
      <path d="M${x} 30 L${x} 128 Q${x} 168 ${x - 26} 162 Q${x - 46} 156 ${x - 40} 132" fill="none" stroke="hsl(${h} 55% ${40 + i * 7}%)" stroke-width="13" stroke-linecap="round"/>
      <circle cx="${x}" cy="${86 + (i === 1 ? -22 : 0)}" r="${i === 1 ? 34 : 27}" ${F(h)}/>
      ${eye(x - 10, 80 + (i === 1 ? -22 : 0), 4.5)}${eye(x + 10, 80 + (i === 1 ? -22 : 0), 4.5)}
      <ellipse cx="${x}" cy="${100 + (i === 1 ? -22 : 0)}" rx="7" ry="11" fill="#2c0c18"/>`).join('')}
    <path d="M34 224 Q120 198 206 224" stroke="hsl(${h} 50% 34%)" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  jelly: h => `
    <path d="M42 128 Q42 36 120 32 Q198 36 198 128 Q164 108 138 128 Q120 108 100 128 Q72 108 42 128Z" ${F(h)} opacity=".92"/>
    <ellipse cx="120" cy="82" rx="46" ry="34" fill="hsl(${h} 80% 78%)" opacity=".55"/>
    ${eye(98, 92, 6, '#fff0fa')}${eye(142, 92, 6, '#fff0fa')}
    ${[62, 92, 120, 148, 178].map((x, i) => `<path d="M${x} 126 Q${x + (i % 2 ? 20 : -20)} 172 ${x} 226" fill="none" stroke="hsl(${h} 75% ${58 + i * 4}%)" stroke-width="8" stroke-linecap="round"/>`).join('')}`,
  priest: h => `
    <path d="M70 232 L86 104 Q88 66 120 62 Q152 66 154 104 L170 232 Q120 246 70 232Z" ${F(h)}/>
    <circle cx="120" cy="52" r="30" fill="hsl(${h} 45% 74%)" stroke="hsl(${h} 60% 40%)" stroke-width="2.5"/>
    <path d="M92 44 Q120 8 148 44 L158 30 Q120 -4 82 30Z" fill="hsl(${h} 60% 30%)"/>
    ${eye(108, 52, 4.5, '#0c2c44')}${eye(132, 52, 4.5, '#0c2c44')}
    <path d="M120 84 L120 220" stroke="#ffd76a" stroke-width="4" stroke-dasharray="3 10"/>
    <path d="M152 116 Q188 104 192 72" stroke="hsl(${h} 45% 74%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M192 72 l0-34 M178 50 h28" stroke="#ffd76a" stroke-width="6" stroke-linecap="round"/>`,
  golem: h => `
    <path d="M52 232 L60 118 L92 84 L150 84 L182 118 L190 232Z" ${F(h)}/>
    <path d="M92 84 L104 44 L142 44 L150 84Z" ${F(h)}/>
    ${eye(112, 64, 5, '#b9ffc4')}${eye(134, 64, 5, '#b9ffc4')}
    <path d="M60 118 L18 176 L44 196 L66 156 M182 118 L224 176 L198 196 L176 156" ${F(h)}/>
    <path d="M84 128 h74 M92 168 h58" stroke="hsl(${h} 50% 26%)" stroke-width="7"/>
    <circle cx="121" cy="148" r="15" fill="#ffd76a"/><circle cx="121" cy="148" r="26" fill="#ffb648" opacity=".3"/>
    <path d="M96 84 L84 40 M150 84 L168 46" stroke="hsl(${h} 45% 36%)" stroke-width="8" stroke-linecap="round"/>`,
  tollkeeper: h => `
    <path d="M66 234 L82 112 Q86 72 120 68 Q154 72 158 112 L174 234 Q120 248 66 234Z" ${F(h)}/>
    <circle cx="120" cy="56" r="31" fill="hsl(${h} 50% 76%)" stroke="#8a5a10" stroke-width="2.5"/>
    <path d="M84 48 Q120 16 156 48 L164 58 Q120 40 76 58Z" fill="#2c1a08"/>
    ${eye(108, 56, 4.5, '#2c1a08')}${eye(132, 56, 4.5, '#2c1a08')}
    <circle cx="120" cy="140" r="30" fill="#ffd76a" stroke="#8a5a10" stroke-width="4"/>
    <text x="120" y="152" text-anchor="middle" font-family="Georgia" font-size="30" font-weight="bold" fill="#8a5a10">¢</text>
    <path d="M158 122 Q196 128 204 162" stroke="hsl(${h} 50% 76%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M204 162 l14 44" stroke="#8a6428" stroke-width="7" stroke-linecap="round"/>`,
  nets: h => `
    <ellipse cx="120" cy="132" rx="72" ry="82" ${F(h)}/>
    ${[-52, -26, 0, 26, 52].map(dx => `<path d="M${120 + dx} 56 Q${120 + dx * 1.25} 132 ${120 + dx} 208" stroke="rgba(230,255,240,.45)" stroke-width="3" fill="none"/>`).join('')}
    ${[84, 116, 148, 180].map(y => `<path d="M52 ${y} Q120 ${y + 22} 188 ${y}" stroke="rgba(230,255,240,.45)" stroke-width="3" fill="none"/>`).join('')}
    ${eye(96, 116, 7, '#d8ffe8')}${eye(144, 116, 7, '#d8ffe8')}
    <path d="M92 158 Q120 140 148 158 L138 176 L124 162 L110 178 L100 162Z" fill="#eaf7e0"/>
    <path d="M52 190 Q16 214 22 234 M188 190 Q224 214 218 234" stroke="hsl(${h} 55% 36%)" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  leviathan: h => `
    <path d="M16 196 Q60 110 128 104 Q206 98 222 52 Q232 118 190 158 Q120 222 16 196Z" ${F(h)} opacity=".95"/>
    <path d="M60 128 Q120 96 188 108" stroke="rgba(255,255,255,.55)" stroke-width="6" fill="none"/>
    ${eye(186, 92, 7, '#dff6ff')}
    <path d="M196 122 Q214 132 206 148 L188 136 L176 150 L168 130Z" fill="#eaf7ff"/>
    <path d="M84 104 L64 52 L112 84Z" fill="hsl(${h} 70% 62%)" opacity=".85"/>
    <path d="M40 210 Q110 190 196 204" stroke="hsl(${h} 75% 66%)" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  warden: h => `
    <path d="M120 14 Q130 -2 146 4" stroke="#8a6428" stroke-width="8" fill="none"/>
    <path d="M120 22 Q52 40 46 128 L34 196 Q120 220 206 196 L194 128 Q188 40 120 22Z" ${F(h)}/>
    <path d="M46 152 Q120 176 194 152" stroke="#ffd76a" stroke-width="6" fill="none"/>
    <ellipse cx="120" cy="202" rx="84" ry="17" fill="hsl(${h} 60% 24%)" stroke="#ffd76a" stroke-width="3"/>
    ${eye(92, 108, 8)}${eye(148, 108, 8)}
    <path d="M88 146 Q120 128 152 146" stroke="#3a2408" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M52 128 Q16 150 14 196 M188 128 Q224 150 226 196" stroke="hsl(${h} 60% 38%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="228" r="13" fill="#ffd76a" stroke="#8a5a10" stroke-width="3"/>`,
  cartographer: h => `
    <path d="M62 234 L78 108 Q82 66 120 62 Q158 66 162 108 L178 234 Q120 248 62 234Z" ${F(h)}/>
    <circle cx="120" cy="50" r="30" fill="hsl(${h} 40% 78%)" stroke="hsl(${h} 55% 42%)" stroke-width="2.5"/>
    <path d="M88 42 Q120 6 152 42 L146 58 Q120 38 94 58Z" fill="hsl(${h} 55% 28%)"/>
    ${eye(108, 50, 4.5, '#0c2440')}${eye(132, 50, 4.5, '#0c2440')}
    <rect x="66" y="118" width="108" height="76" rx="8" fill="#f0dfb2" stroke="#8a6428" stroke-width="3" transform="rotate(-4 120 156)"/>
    <path d="M80 176 Q104 132 126 156 T162 128" stroke="#b84a3a" stroke-width="3.5" fill="none" stroke-dasharray="6 5"/>
    <path d="M152 124 l14 14 M166 124 l-14 14" stroke="#b84a3a" stroke-width="4"/>
    <circle cx="92" cy="140" r="9" fill="none" stroke="#2c6e8a" stroke-width="3"/>`,
  mother: h => `
    <path d="M120 30 Q196 52 190 140 L206 234 L164 202 L138 238 L112 202 L80 236 L62 198 L34 230 L50 140 Q44 52 120 30Z" ${F(h)}/>
    <path d="M76 52 L92 14 L112 44 L128 8 L144 44 L162 16 L166 54 Q120 36 76 52Z" fill="#ffd76a" stroke="#8a5a10" stroke-width="3"/>
    <ellipse cx="120" cy="108" rx="48" ry="56" fill="hsl(${h} 55% 80%)"/>
    ${eye(100, 100, 7, '#341a5c')}${eye(140, 100, 7, '#341a5c')}
    <path d="M94 140 Q120 162 146 140 L136 158 L122 146 L108 160Z" fill="#341a5c"/>
    <path d="M54 150 Q12 176 16 226 M186 150 Q228 176 224 226" stroke="hsl(${h} 55% 44%)" stroke-width="18" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="196" r="17" fill="#ff6b9e"/><circle cx="120" cy="196" r="30" fill="#ff6b9e" opacity=".28"/>`,
  shark: h => `
    <path d="M14 140 Q70 78 150 84 Q214 90 228 128 Q200 176 128 182 Q52 186 14 140Z" ${F(h)}/>
    <path d="M104 84 L128 34 L150 86Z" ${F(h)}/>
    <path d="M18 140 L-2 104 L34 118 L30 160 L4 178Z" fill="hsl(${h} 60% 36%)"/>
    <path d="M60 168 Q130 190 204 142 Q170 186 104 184 Q70 182 60 168Z" fill="hsl(${h} 45% 78%)" opacity=".85"/>
    ${eye(192, 116, 6, '#ffb3a8')}
    <path d="M168 150 Q196 158 222 138 L212 158 L198 146 L186 162 L176 148Z" fill="#f4fbff"/>
    <path d="M70 110 q26-14 54-12 M64 128 q30-12 60-8" stroke="rgba(255,255,255,.4)" stroke-width="5" fill="none"/>
    <circle cx="96" cy="140" r="9" fill="hsl(${h} 70% 30%)" opacity=".7"/><circle cx="130" cy="122" r="6" fill="hsl(${h} 70% 30%)" opacity=".7"/>`,
  scribe: h => `
    <path d="M68 234 L84 112 Q88 70 120 66 Q152 70 156 112 L172 234 Q120 248 68 234Z" ${F(h)}/>
    <circle cx="120" cy="54" r="30" fill="hsl(${h} 38% 78%)" stroke="hsl(${h} 55% 42%)" stroke-width="2.5"/>
    <path d="M90 48 Q120 20 150 48 L144 62 Q120 44 96 62Z" fill="hsl(${h} 55% 30%)"/>
    ${eye(108, 54, 4.5, '#10243e')}${eye(132, 54, 4.5, '#10243e')}
    <rect x="76" y="122" width="88" height="66" rx="6" fill="#f0dfb2" stroke="#8a6428" stroke-width="3" transform="rotate(-3 120 155)"/>
    <path d="M88 140 h64 M88 154 h52 M88 168 h58" stroke="#5a4a28" stroke-width="3.5"/>
    <path d="M164 108 Q196 92 202 58" stroke="hsl(${h} 38% 78%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M202 58 Q222 30 214 12 Q196 30 198 54Z" fill="#eaf7ff" stroke="#9fc4d8" stroke-width="2"/>`,
  keg: h => `
    <path d="M64 84 Q120 62 176 84 L186 196 Q120 220 54 196Z" ${F(h)}/>
    <path d="M58 118 Q120 100 182 118 M56 162 Q120 146 184 162" stroke="#3a2a18" stroke-width="9" fill="none"/>
    <ellipse cx="120" cy="82" rx="57" ry="15" fill="hsl(${h} 55% 30%)" stroke="hsl(${h} 70% 62%)" stroke-width="3"/>
    ${eye(98, 138, 7, '#ffe2a8')}${eye(142, 138, 7, '#ffe2a8')}
    <path d="M96 176 Q120 164 144 176" stroke="#2c1408" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M120 68 Q116 44 134 36" stroke="#8a6428" stroke-width="5" fill="none"/>
    <path d="M134 36 l6-14 M134 36 l14-8 M134 36 l-2-16" stroke="#ffd76a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="134" cy="34" r="7" fill="#ffb648"/><circle cx="134" cy="34" r="15" fill="#ffb648" opacity=".35"/>`,
  angler: h => `
    <path d="M28 168 Q36 92 112 76 Q196 62 216 124 Q226 180 160 204 Q72 228 28 168Z" ${F(h)}/>
    <path d="M112 76 Q108 36 146 26" stroke="hsl(${h} 55% 40%)" stroke-width="7" fill="none"/>
    <circle cx="152" cy="26" r="14" fill="#a8f0ff"/><circle cx="152" cy="26" r="27" fill="#7fd4ff" opacity=".32"/>
    ${eye(172, 112, 7, '#cfe9ff')}
    <path d="M120 168 Q168 196 214 140 L200 178 L182 152 L166 184 L150 154 L134 182Z" fill="#eaf7ff"/>
    <path d="M44 130 Q20 110 12 82 Q44 92 58 116Z" fill="hsl(${h} 60% 44%)"/>
    <path d="M70 196 l-12 30 M112 206 l-4 30" stroke="hsl(${h} 55% 36%)" stroke-width="9" stroke-linecap="round"/>`,
  witch: h => `
    <path d="M66 234 L84 116 Q88 74 120 70 Q152 74 156 116 L174 234 Q120 248 66 234Z" ${F(h)}/>
    <circle cx="120" cy="60" r="29" fill="hsl(${h} 42% 76%)" stroke="hsl(${h} 55% 38%)" stroke-width="2.5"/>
    <path d="M74 56 Q120 30 166 56 L120 -6Z" fill="hsl(${h} 58% 26%)"/>
    <ellipse cx="120" cy="58" rx="52" ry="11" fill="hsl(${h} 58% 32%)"/>
    ${eye(109, 62, 4.5, '#0c2c20')}${eye(131, 62, 4.5, '#0c2c20')}
    <path d="M108 80 Q120 88 132 80" stroke="#0c2c20" stroke-width="3" fill="none"/>
    <path d="M156 122 Q194 116 204 84" stroke="hsl(${h} 42% 76%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M204 84 l10-34" stroke="#5a3a14" stroke-width="6" stroke-linecap="round"/>
    <circle cx="216" cy="44" r="10" fill="#8ff0c8"/><circle cx="216" cy="44" r="19" fill="#8ff0c8" opacity=".3"/>
    <path d="M120 104 L120 220" stroke="#8ff0c8" stroke-width="4" stroke-dasharray="3 10"/>`,
  harbormaster: h => `
    <path d="M62 234 L80 110 Q84 68 120 64 Q156 68 160 110 L178 234 Q120 248 62 234Z" ${F(h)}/>
    <circle cx="120" cy="52" r="30" fill="hsl(${h} 40% 78%)" stroke="hsl(${h} 55% 40%)" stroke-width="2.5"/>
    <path d="M86 44 Q120 14 154 44 L162 56 Q120 38 78 56Z" fill="#0e2c44"/>
    <rect x="104" y="20" width="32" height="10" rx="4" fill="#ffd76a"/>
    ${eye(108, 52, 4.5, '#0c2440')}${eye(132, 52, 4.5, '#0c2440')}
    <path d="M100 74 Q120 88 140 74 L136 96 Q120 104 104 96Z" fill="#d8e4ea"/>
    <circle cx="120" cy="150" r="26" fill="none" stroke="#ffd76a" stroke-width="7"/>
    <path d="M120 124 L120 196 M96 176 Q120 196 144 176" stroke="#ffd76a" stroke-width="7" fill="none"/>
    <path d="M160 120 Q198 108 206 74" stroke="hsl(${h} 40% 78%)" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  siren: h => `
    <path d="M84 234 Q70 168 96 128 Q78 96 96 66 Q112 38 140 48 Q172 60 166 104 Q162 136 146 156 Q168 196 156 234 Q120 222 84 234Z" ${F(h)}/>
    <circle cx="124" cy="72" r="27" fill="hsl(${h} 55% 82%)" stroke="hsl(${h} 60% 48%)" stroke-width="2.5"/>
    <path d="M96 66 Q92 28 126 22 Q162 28 156 70 Q146 44 124 44 Q104 44 96 66Z" fill="hsl(${h} 65% 42%)"/>
    ${eye(114, 72, 4.5, '#3c1030')}${eye(136, 72, 4.5, '#3c1030')}
    <ellipse cx="125" cy="90" rx="6" ry="9" fill="#8a2c5c"/>
    <path d="M96 140 Q60 150 44 186 M152 142 Q190 150 204 184" stroke="hsl(${h} 55% 66%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M92 196 Q120 182 148 196 M96 216 Q120 204 144 216" stroke="rgba(255,255,255,.5)" stroke-width="4" fill="none"/>
    <circle cx="66" cy="110" r="5" fill="#ffd6ec"/><circle cx="186" cy="96" r="4" fill="#ffd6ec"/><circle cx="176" cy="140" r="5" fill="#ffd6ec"/>`,
};

export function foeArt(kind, hue) {
  const draw = ART[kind] || ART.crab;
  return body(hue, draw(hue));
}
