const O = '#4A2A24';
const S = 3.5;
const st = `stroke="${O}" stroke-width="${S}" stroke-linejoin="round" stroke-linecap="round"`;

const plate = (cx = 60, cy = 82, rx = 42, ry = 13) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${st}/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 10}" ry="${ry - 4}" fill="#FBF3DD"/>`;
const bowl = (fill) =>
  `<path d="M16 62 H104 Q104 100 60 100 Q16 100 16 62 Z" fill="${fill}" ${st}/><path d="M38 102 H82" ${st}/>`;
const steam = (x = 60, y = 30) =>
  `<path d="M${x - 12} ${y} q-5 -8 0 -16 q5 -8 0 -16 M${x + 4} ${y} q-5 -8 0 -16 q5 -8 0 -16 M${x + 20} ${y} q-5 -8 0 -16" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`;
const straw = (x, y, h = 36) => `<path d="M${x} ${y} L${x + 8} ${y - h}" stroke="#D14C18" stroke-width="5" stroke-linecap="round"/>`;
const glass = (fill, top) =>
  `<path d="M34 34 H86 L80 100 Q60 106 40 100 Z" fill="${fill}" ${st}/><path d="M36 ${top} H84" stroke="${O}" stroke-width="2.5" opacity="0.4"/>`;
const ice = (pts) => pts.map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="16" rx="4" fill="#fff" opacity="0.85" stroke="${O}" stroke-width="2.5" transform="rotate(${(x * 7) % 25} ${x + 8} ${y + 8})"/>`).join('');

const DISH = {
  nasi: `${plate()}<path d="M26 74 Q26 38 62 38 Q94 38 94 74 Q60 84 26 74 Z" fill="#fff" ${st}/><circle cx="48" cy="52" r="3" fill="#EDE2C6"/><circle cx="66" cy="48" r="3" fill="#EDE2C6"/><circle cx="76" cy="62" r="3" fill="#EDE2C6"/><circle cx="96" cy="76" r="7" fill="#D14C18" ${st}/><circle cx="22" cy="78" r="6" fill="#8DC26F" ${st}/>`,
  sayur: `${bowl('#B5683F')}<path d="M18 62 Q60 76 102 62 Q60 50 18 62Z" fill="#9CCB6A" ${st}/><circle cx="44" cy="62" r="7" fill="#F08A3C" ${st}/><circle cx="70" cy="60" r="6" fill="#E9C46A" ${st}/><path d="M80 64 q8 -12 14 -4" fill="none" stroke="#3E7D32" stroke-width="5" stroke-linecap="round"/>${steam(60, 44)}`,
  ayam: `${plate()}<path d="M30 70 Q28 40 60 40 Q86 42 84 66 Q70 84 40 80 Z" fill="#C8802E" ${st}/><path d="M44 52 q10 -6 22 0 M40 64 q16 -6 32 2" fill="none" stroke="#F4D68C" stroke-width="3" stroke-linecap="round"/><path d="M82 66 L100 82" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M82 66 L100 82" stroke="${O}" stroke-width="3" stroke-linecap="round" opacity="0.5"/><circle cx="104" cy="84" r="6" fill="#fff" ${st}/>`,
  gudeg: `${plate()}<path d="M22 72 Q24 40 56 40 Q84 40 90 68 Q56 86 22 72Z" fill="#8B4A2B" ${st}/><ellipse cx="78" cy="52" rx="14" ry="11" fill="#fff" ${st}/><ellipse cx="78" cy="54" rx="6" ry="5" fill="#F4B63C"/><path d="M34 56 q6 -4 10 2 M44 68 q6 -4 12 2" fill="none" stroke="#D49A5C" stroke-width="4" stroke-linecap="round"/><path d="M92 76 q6 -10 12 -2" fill="none" stroke="#D14C18" stroke-width="5" stroke-linecap="round"/>`,
  gorengan: `${plate()}<rect x="22" y="48" width="38" height="20" rx="9" fill="#E9A93C" ${st} transform="rotate(-18 41 58)"/><rect x="48" y="40" width="40" height="20" rx="9" fill="#F4C25A" ${st} transform="rotate(12 68 50)"/><rect x="40" y="62" width="40" height="18" rx="9" fill="#E3A03A" ${st} transform="rotate(-6 60 71)"/><circle cx="98" cy="70" r="6" fill="#8DC26F" ${st}/>`,
  soto: `${bowl('#fff')}<ellipse cx="60" cy="62" rx="43" ry="9" fill="#F2C94C" ${st}/><ellipse cx="46" cy="60" rx="10" ry="6" fill="#fff" ${st}/><circle cx="46" cy="60" r="3.5" fill="#F4B63C"/><path d="M68 58 l8 -4 l6 6 l-8 4 Z" fill="#9CCB6A" ${st}/><circle cx="84" cy="62" r="4" fill="#8DC26F"/>${steam(60, 46)}<path d="M96 40 q10 6 6 18 q-12 -2 -6 -18Z" fill="#B7D86B" ${st}/>`,
  sate: `${plate(60, 86, 46, 13)}<g ${st}><path d="M16 42 L100 66" fill="none"/><path d="M14 58 L102 76" fill="none"/><path d="M20 30 L96 52" fill="none"/></g><g ${st} fill="#A8552B"><rect x="38" y="42" width="14" height="14" rx="4" transform="rotate(16 45 49)"/><rect x="58" y="48" width="14" height="14" rx="4" transform="rotate(16 65 55)"/><rect x="42" y="58" width="14" height="14" rx="4" transform="rotate(10 49 65)"/><rect x="64" y="62" width="14" height="14" rx="4" transform="rotate(10 71 69)"/><rect x="34" y="30" width="14" height="14" rx="4" transform="rotate(16 41 37)"/><rect x="54" y="35" width="14" height="14" rx="4" transform="rotate(16 61 42)"/></g>`,
  mie: `${bowl('#fff')}<path d="M16 62 Q60 40 104 62 Q60 74 16 62Z" fill="#F2C94C" ${st}/><path d="M28 60 q8 -10 16 0 q8 10 16 0 q8 -10 16 0 q8 10 16 0" fill="none" stroke="#C99A2E" stroke-width="3.5" stroke-linecap="round"/><circle cx="52" cy="56" r="5" fill="#A8552B" ${st}/><circle cx="72" cy="58" r="4" fill="#8DC26F"/><path d="M82 24 L64 62 M92 28 L72 62" stroke="#C8802E" stroke-width="4" stroke-linecap="round"/>`,
  kopi: `<ellipse cx="60" cy="92" rx="44" ry="10" fill="#fff" ${st}/><path d="M26 48 H88 Q88 86 58 90 Q26 86 26 48Z" fill="#fff" ${st}/><path d="M88 54 Q108 54 104 68 Q100 78 84 78" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><ellipse cx="57" cy="48" rx="31" ry="7" fill="#6B3E2E" ${st}/><ellipse cx="57" cy="47" rx="14" ry="3" fill="#A9714F"/>${steam(57, 34)}`,
  teh: `${glass('#E9A03C', 50)}${ice([[40, 48], [60, 56], [48, 72]])}${straw(66, 40)}<path d="M38 60 q-2 14 4 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.5"/>`,
  es: `${glass('#BFE3D0', 54)}<path d="M36 74 H84 L80 100 Q60 106 40 100Z" fill="#E88FA0" opacity="0.9"/><circle cx="50" cy="82" r="4" fill="#5FA04A"/><circle cx="64" cy="88" r="4" fill="#5FA04A"/><circle cx="72" cy="80" r="4" fill="#5FA04A"/>${ice([[42, 46], [62, 50]])}${straw(70, 44)}`,
  eskrim: `<path d="M40 64 L60 112 L80 64 Z" fill="#E9B872" ${st}/><path d="M48 76 L72 76 M52 88 L68 88" stroke="${O}" stroke-width="2.5" opacity="0.4"/><circle cx="60" cy="52" r="26" fill="#9CCB6A" ${st}/><circle cx="46" cy="42" r="20" fill="#F2A8B8" ${st}/><circle cx="76" cy="40" r="17" fill="#F7E6B0" ${st}/><circle cx="60" cy="20" r="6" fill="#D14C18" ${st}/>`,
  wafel: `<rect x="18" y="38" width="84" height="56" rx="10" fill="#E9B872" ${st}/><path d="M46 38 V94 M74 38 V94 M18 56 H102 M18 76 H102" stroke="#B9803E" stroke-width="3"/><ellipse cx="42" cy="50" rx="10" ry="8" fill="#F7E08A" ${st}/><ellipse cx="66" cy="62" rx="10" ry="8" fill="#F7E08A" ${st}/><ellipse cx="86" cy="48" rx="9" ry="7" fill="#F7E08A" ${st}/><rect x="48" y="72" width="14" height="14" rx="3" fill="#F2B632" ${st}/><path d="M24 90 q10 -8 20 0 t20 0 t20 0" fill="none" stroke="#6B3E2E" stroke-width="4" stroke-linecap="round"/>`,
  roti: `<rect x="16" y="56" width="52" height="44" rx="12" fill="#E3A257" ${st} transform="rotate(-8 42 78)"/><rect x="44" y="40" width="52" height="46" rx="12" fill="#EDB36A" ${st} transform="rotate(8 70 63)"/><path d="M52 52 q8 -4 12 4 t12 2 t10 -2" fill="none" stroke="#6B3E2E" stroke-width="5" stroke-linecap="round"/><path d="M52 66 q8 -4 12 4 t12 2 t10 -2" fill="none" stroke="#6B3E2E" stroke-width="5" stroke-linecap="round"/>`,
};

const TINT = {
  nasi: '#FCE9B8', sayur: '#DDEFC6', ayam: '#FBD9B8', gudeg: '#F3D1B5', gorengan: '#FCE3A8', soto: '#FBE6A0', sate: '#F8D1BC',
  mie: '#FCEBB0', kopi: '#EBCFB8', teh: '#FBE0B0', es: '#CFEBE0', eskrim: '#F9D7DE', wafel: '#FBE3B8', roti: '#F6DBB8',
};

export const DISH_KEYS = Object.keys(DISH);

export function hidanganSvg(key) {
  const k = DISH[key] ? key : 'nasi';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${TINT[k]}"/><circle cx="104" cy="18" r="22" fill="#fff" opacity="0.35"/><circle cx="12" cy="108" r="26" fill="#fff" opacity="0.25"/>${DISH[k]}</svg>`;
}

const awning = (x, y, w, c1, c2, n = 8) => {
  const sw = w / n;
  let out = '';
  for (let i = 0; i < n; i++) {
    out += `<path d="M${x + i * sw} ${y} h${sw} v26 q${-sw / 2} 12 ${-sw} 0 Z" fill="${i % 2 ? c2 : c1}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  return out;
};
const door = (x, y) => `<rect x="${x}" y="${y}" width="40" height="68" rx="6" fill="#8B4A2B" stroke="${O}" stroke-width="3.5"/><circle cx="${x + 30}" cy="${y + 36}" r="3" fill="#F4D68C"/>`;
const win = (x, y, w = 56, h = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#CFE8EE" stroke="${O}" stroke-width="3.5"/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="2.5"/>`;
const sign = (x, y, w, fill, glyph) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="8" fill="${fill}" stroke="${O}" stroke-width="3.5"/>${glyph}`;
const potSign = (cx, cy) => `<path d="M${cx - 12} ${cy - 2} h24 v8 q0 6 -12 6 q-12 0 -12 -6Z" fill="#4A2A24"/><path d="M${cx - 6} ${cy - 6} q-3 -5 0 -9 M${cx + 4} ${cy - 6} q-3 -5 0 -9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
const cupSign = (cx, cy) => `<path d="M${cx - 10} ${cy - 6} h18 v8 q0 8 -9 8 q-9 0 -9 -8Z" fill="#fff"/><path d="M${cx + 8} ${cy - 3} q6 0 4 5 q-2 3 -6 3" fill="none" stroke="#fff" stroke-width="2.5"/>`;
const noodleSign = (cx, cy) => `<path d="M${cx - 12} ${cy - 2} q6 -8 12 0 t12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${cx - 12} ${cy + 5} q6 -8 12 0 t12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const coneSign = (cx, cy) => `<path d="M${cx - 6} ${cy - 2} L${cx} ${cy + 10} L${cx + 6} ${cy - 2}Z" fill="#fff"/><circle cx="${cx}" cy="${cy - 5}" r="7" fill="#fff"/>`;
const bowlSign = (cx, cy) => `<path d="M${cx - 12} ${cy - 3} h24 q0 12 -12 12 q-12 0 -12 -12Z" fill="#fff"/>`;

const SCENES = {
  warung: (c) => `${awning(70, 62, 180, '#D14C18', '#FBF3DD')}<rect x="76" y="88" width="168" height="76" fill="#F4D68C" stroke="${O}" stroke-width="3.5"/>${door(92, 96)}${win(148, 104, 80, 40)}${sign(112, 36, 96, '#673C33', bowlSign(160, 49))}`,
  dapur: (c) => `${awning(60, 66, 200, '#3E7D32', '#F4D68C', 10)}<rect x="66" y="92" width="188" height="72" fill="#F7E6B0" stroke="${O}" stroke-width="3.5"/>${door(82, 96)}${win(134, 108, 60, 36)}${win(204, 108, 40, 36)}${sign(108, 38, 104, '#8B4A2B', potSign(160, 52))}<circle cx="262" cy="150" r="10" fill="#8DC26F" stroke="${O}" stroke-width="3"/><circle cx="50" cy="150" r="10" fill="#8DC26F" stroke="${O}" stroke-width="3"/>`,
  kedai_soto: (c) => `${awning(70, 62, 180, '#F4D68C', '#D14C18')}<rect x="76" y="88" width="168" height="76" fill="#fff" stroke="${O}" stroke-width="3.5"/>${door(200, 96)}${win(92, 104, 90, 40)}${sign(112, 36, 96, '#D14C18', bowlSign(160, 49))}<path d="M120 26 q-4 -8 0 -14 M160 26 q-4 -8 0 -14 M200 26 q-4 -8 0 -14" stroke="${O}" stroke-width="3" fill="none" opacity="0.4" stroke-linecap="round"/>`,
  kedai_bakmi: (c) => `${awning(70, 62, 180, '#B3261E', '#F4D68C', 6)}<rect x="76" y="88" width="168" height="76" fill="#FBE3B8" stroke="${O}" stroke-width="3.5"/>${win(92, 104, 70, 40)}${door(176, 96)}<circle cx="240" cy="110" r="14" fill="#D14C18" stroke="${O}" stroke-width="3.5"/><path d="M240 96 v-10" stroke="${O}" stroke-width="3"/>${sign(112, 36, 96, '#4A2A24', noodleSign(160, 49))}`,
  warung_kopi: (c) => `${awning(80, 70, 160, '#673C33', '#F4D68C', 8)}<rect x="86" y="96" width="148" height="68" fill="#E9CFA8" stroke="${O}" stroke-width="3.5"/>${win(98, 110, 60, 36)}${door(176, 100)}${sign(120, 42, 80, '#D14C18', cupSign(160, 56))}<rect x="24" y="130" width="40" height="34" rx="6" fill="#8B4A2B" stroke="${O}" stroke-width="3.5"/><rect x="256" y="130" width="40" height="34" rx="6" fill="#8B4A2B" stroke="${O}" stroke-width="3.5"/>`,
  rooftop: (c) => `<rect x="60" y="76" width="200" height="88" fill="#F9D7DE" stroke="${O}" stroke-width="3.5"/><rect x="52" y="68" width="216" height="14" rx="5" fill="#fff" stroke="${O}" stroke-width="3.5"/>${win(78, 100, 52, 50)}${win(146, 100, 52, 50)}${door(216, 96)}${sign(116, 28, 88, '#F2A8B8', coneSign(160, 43))}<path d="M60 56 Q110 80 160 56 T260 56" fill="none" stroke="${O}" stroke-width="2.5"/><circle cx="88" cy="68" r="5" fill="#F4D68C" stroke="${O}" stroke-width="2"/><circle cx="130" cy="72" r="5" fill="#F4D68C" stroke="${O}" stroke-width="2"/><circle cx="190" cy="72" r="5" fill="#F4D68C" stroke="${O}" stroke-width="2"/><circle cx="232" cy="68" r="5" fill="#F4D68C" stroke="${O}" stroke-width="2"/>`,
};

const SKY = {
  warung: ['#FFE9A8', '#FBF3DD'], dapur: ['#D8EFC5', '#FBF3DD'], kedai_soto: ['#FFD9B8', '#FBF3DD'],
  kedai_bakmi: ['#FBD0C4', '#FBF3DD'], warung_kopi: ['#EAD2B8', '#FBF3DD'], rooftop: ['#FAD0DA', '#FFF1DC'],
};

export const SCENE_KEYS = Object.keys(SCENES);

export function tempatSvg(key) {
  const k = SCENES[key] ? key : 'warung';
  const [a, b] = SKY[k];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><circle cx="276" cy="30" r="20" fill="#fff" opacity="0.55"/><ellipse cx="50" cy="40" rx="30" ry="10" fill="#fff" opacity="0.6"/><ellipse cx="70" cy="34" rx="22" ry="9" fill="#fff" opacity="0.6"/><rect y="162" width="320" height="18" fill="#E9D9AE"/><path d="M0 162 H320" stroke="${O}" stroke-width="3.5"/>${SCENES[k]()}</svg>`;
}

export const sceneForJenis = (jenis) => ({ Tradisional: 'warung', Legendaris: 'kedai_bakmi', Viral: 'rooftop' }[jenis] || 'warung');
