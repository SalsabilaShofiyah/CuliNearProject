const OUT = '#4A2A24';
const BODY = '#F4D68C';
const RED = '#D14C18';
const SW = 5;

const glove = (x, y, flip = 1) =>
  `<g transform="translate(${x} ${y}) scale(${flip} 1)">
    <circle cx="0" cy="0" r="17" fill="#fff" stroke="${OUT}" stroke-width="${SW}"/>
    <path d="M-14 -8 Q-24 -16 -18 -22 Q-10 -22 -6 -14" fill="#fff" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M-2 -17 L-2 -4 M6 -16 L6 -4" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const arm = (x1, y1, x2, y2) =>
  `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 10} ${x2} ${y2}" fill="none" stroke="${OUT}" stroke-width="${SW + 4}" stroke-linecap="round"/>
   <path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 10} ${x2} ${y2}" fill="none" stroke="${BODY}" stroke-width="${SW - 1}" stroke-linecap="round"/>`;

const POSES = {
  hello: { l: [46, 172], r: [174, 172], mouth: 'smile', extra: '' },
  wave: { l: [46, 176], r: [180, 98], mouth: 'smile', extra: '' },
  cheer: { l: [38, 98], r: [182, 98], mouth: 'open', extra: '<path d="M26 60 l6 -10 M194 60 l-6 -10 M110 14 l0 -10" stroke="#D14C18" stroke-width="5" stroke-linecap="round"/>' },
  think: { l: [46, 176], r: [134, 170], mouth: 'flat', extra: '<circle cx="176" cy="68" r="6" fill="#fff" stroke="#4A2A24" stroke-width="4"/><circle cx="192" cy="44" r="9" fill="#fff" stroke="#4A2A24" stroke-width="4"/>' },
};

const MOUTHS = {
  smile: `<path d="M94 150 Q110 168 126 150" fill="none" stroke="${OUT}" stroke-width="${SW}" stroke-linecap="round"/>`,
  open: `<path d="M92 148 Q110 180 128 148 Z" fill="#7A2A20" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M100 164 Q110 156 120 164 Q110 172 100 164Z" fill="#F08A6C"/>`,
  flat: `<path d="M100 154 Q110 158 120 154" fill="none" stroke="${OUT}" stroke-width="${SW}" stroke-linecap="round"/>`,
};

export function nearaSvg(pose = 'hello') {
  const p = POSES[pose] || POSES.hello;
  const eyeY = pose === 'think' ? 122 : 128;
  const eyeDx = pose === 'think' ? 3 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 240">
  <ellipse cx="110" cy="230" rx="56" ry="8" fill="#673C33" opacity="0.12"/>
  <rect x="86" y="196" width="12" height="16" fill="${OUT}"/>
  <rect x="122" y="196" width="12" height="16" fill="${OUT}"/>
  <path d="M68 224 Q70 206 92 208 Q112 208 112 224 Z" fill="${RED}" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
  <path d="M108 224 Q108 208 128 208 Q150 206 152 224 Z" fill="${RED}" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
  ${arm(60, 150, p.l[0] + 12, p.l[1] - 6)}
  ${arm(160, 150, p.r[0] - 12, p.r[1] - 6)}
  <circle cx="110" cy="136" r="74" fill="${BODY}" stroke="${OUT}" stroke-width="${SW}"/>
  <ellipse cx="88" cy="104" rx="20" ry="10" fill="#fff" opacity="0.35" transform="rotate(-25 88 104)"/>
  <path d="M70 182 Q110 206 150 182 L142 196 Q110 214 78 196 Z" fill="${RED}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="${92 + eyeDx}" cy="${eyeY}" rx="7" ry="10" fill="${OUT}"/>
  <ellipse cx="${128 + eyeDx}" cy="${eyeY}" rx="7" ry="10" fill="${OUT}"/>
  <circle cx="${94 + eyeDx}" cy="${eyeY - 4}" r="3" fill="#fff"/>
  <circle cx="${130 + eyeDx}" cy="${eyeY - 4}" r="3" fill="#fff"/>
  <path d="M82 110 Q92 102 102 108 M118 108 Q128 102 138 110" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="76" cy="148" rx="11" ry="7" fill="#EF7B5B" opacity="0.75"/>
  <ellipse cx="144" cy="148" rx="11" ry="7" fill="#EF7B5B" opacity="0.75"/>
  ${MOUTHS[p.mouth]}
  <g stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round">
    <circle cx="84" cy="46" r="22" fill="#fff"/>
    <circle cx="136" cy="46" r="22" fill="#fff"/>
    <circle cx="110" cy="36" r="26" fill="#fff"/>
  </g>
  <g fill="#fff">
    <circle cx="84" cy="46" r="19.5"/>
    <circle cx="136" cy="46" r="19.5"/>
    <circle cx="110" cy="36" r="23.5"/>
    <rect x="76" y="50" width="68" height="20"/>
  </g>
  <rect x="70" y="62" width="80" height="22" rx="8" fill="#fff" stroke="${OUT}" stroke-width="${SW}"/>
  <rect x="70" y="72" width="80" height="6" fill="${RED}" opacity="0.9"/>
  <rect x="70" y="62" width="80" height="22" rx="8" fill="none" stroke="${OUT}" stroke-width="${SW}"/>
  ${glove(p.l[0], p.l[1], -1)}
  ${glove(p.r[0], p.r[1], 1)}
  ${p.extra}
</svg>`;
}
