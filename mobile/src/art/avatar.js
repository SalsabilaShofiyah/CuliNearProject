const O = '#4A2A24';
const st = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

export const AVATAR_OPTIONS = {
  kulit: ['#F8D9BC', '#EBB98F', '#C98B5E', '#8D5A3B'],
  rambutWarna: ['#3B2420', '#7A4A2A', '#D4A24E', '#C2452D', '#5B5B8A'],
  rambut: ['pendek', 'panjang', 'keriting', 'kuncir', 'botak'],
  topi: ['tanpa', 'koki', 'bucket', 'kupluk', 'baret', 'jerami'],
  syal: ['tanpa', '#D14C18', '#F4D68C', '#6BAA5B', '#5B8ACB'],
  kacamata: ['tanpa', 'bulat', 'kotak'],
  wajah: ['senyum', 'nyengir', 'tenang'],
  latar: ['#F4D68C', '#F9D7DE', '#CFEBE0', '#CFE0F6', '#E9D9AE'],
  baju: ['#D14C18', '#673C33', '#5B8ACB', '#6BAA5B', '#C86BA0'],
};

export const DEFAULT_AVATAR = {
  kulit: '#EBB98F', rambutWarna: '#3B2420', rambut: 'pendek', topi: 'tanpa', syal: 'tanpa',
  kacamata: 'tanpa', wajah: 'senyum', latar: '#F4D68C', baju: '#D14C18',
};

const hairBack = (c, style) => ({
  panjang: `<path d="M38 70 Q36 126 50 134 L110 134 Q124 126 122 70 Z" fill="${c}" ${st}/>`,
  kuncir: `<circle cx="116" cy="92" r="12" fill="${c}" ${st}/>`,
  keriting: `<circle cx="42" cy="66" r="14" fill="${c}" ${st}/><circle cx="118" cy="66" r="14" fill="${c}" ${st}/>`,
}[style] || '');

const hairFront = (c, style) => ({
  pendek: `<path d="M40 70 Q38 30 80 30 Q122 30 120 70 Q108 52 80 52 Q52 52 40 70Z" fill="${c}" ${st}/>`,
  panjang: `<path d="M40 74 Q36 28 80 28 Q124 28 120 74 Q104 50 82 54 Q60 50 40 74Z" fill="${c}" ${st}/>`,
  keriting: `<path d="M40 70 Q34 30 80 28 Q126 30 120 70 Q104 54 80 54 Q56 54 40 70Z" fill="${c}" ${st}/><circle cx="52" cy="42" r="12" fill="${c}" ${st}/><circle cx="80" cy="34" r="13" fill="${c}" ${st}/><circle cx="108" cy="42" r="12" fill="${c}" ${st}/>`,
  kuncir: `<path d="M40 70 Q38 30 80 30 Q122 30 120 70 Q108 52 80 52 Q52 52 40 70Z" fill="${c}" ${st}/>`,
  botak: '',
}[style] || '');

const faces = {
  senyum: `<path d="M68 96 Q80 108 92 96" fill="none" ${st}/>`,
  nyengir: `<path d="M66 94 Q80 114 94 94 Z" fill="#7A2A20" ${st}/><path d="M72 102 Q80 98 88 102 Q80 108 72 102Z" fill="#F08A6C"/>`,
  tenang: `<path d="M72 98 H88" fill="none" ${st}/>`,
};

const glasses = {
  tanpa: '',
  bulat: `<circle cx="66" cy="82" r="11" fill="#fff" fill-opacity="0.25" ${st}/><circle cx="94" cy="82" r="11" fill="#fff" fill-opacity="0.25" ${st}/><path d="M77 82 H83" ${st}/>`,
  kotak: `<rect x="54" y="72" width="22" height="20" rx="5" fill="#fff" fill-opacity="0.25" ${st}/><rect x="84" y="72" width="22" height="20" rx="5" fill="#fff" fill-opacity="0.25" ${st}/><path d="M76 80 H84" ${st}/>`,
};

const hats = {
  tanpa: '',
  koki: `<g ${st}><circle cx="62" cy="30" r="16" fill="#fff"/><circle cx="98" cy="30" r="16" fill="#fff"/><circle cx="80" cy="22" r="19" fill="#fff"/></g><g fill="#fff"><circle cx="62" cy="30" r="13.5"/><circle cx="98" cy="30" r="13.5"/><circle cx="80" cy="22" r="16.5"/><rect x="58" y="32" width="44" height="14"/></g><rect x="52" y="42" width="56" height="16" rx="6" fill="#fff" ${st}/><rect x="52" y="50" width="56" height="4" fill="#D14C18"/>`,
  bucket: `<path d="M40 58 Q80 76 120 58 L114 52 Q80 62 46 52Z" fill="#F4D68C" ${st}/><path d="M48 54 Q46 24 80 24 Q114 24 112 54 Q80 64 48 54Z" fill="#F4D68C" ${st}/><path d="M48 46 Q80 56 112 46" fill="none" stroke="#6BAA5B" stroke-width="6"/>`,
  kupluk: `<path d="M42 62 Q40 24 80 24 Q120 24 118 62 Q80 54 42 62Z" fill="#D14C18" ${st}/><rect x="40" y="54" width="80" height="14" rx="6" fill="#B33A10" ${st}/><circle cx="80" cy="20" r="8" fill="#F4D68C" ${st}/>`,
  baret: `<path d="M38 56 Q34 28 70 24 Q112 22 124 44 Q128 56 112 58 Q74 52 38 56Z" fill="#5B5B8A" ${st}/><path d="M84 24 Q90 16 98 20" fill="none" ${st}/>`,
  jerami: `<ellipse cx="80" cy="56" rx="54" ry="12" fill="#E9C66A" ${st}/><path d="M50 54 Q50 24 80 24 Q110 24 110 54 Q80 62 50 54Z" fill="#F2D68A" ${st}/><path d="M50 48 Q80 58 110 48" fill="none" stroke="#D14C18" stroke-width="6"/>`,
};

export function avatarSvg(cfg) {
  const c = { ...DEFAULT_AVATAR, ...(cfg || {}) };
  const scarf = c.syal !== 'tanpa'
    ? `<path d="M50 124 Q80 140 110 124 L112 142 Q80 156 48 142Z" fill="${c.syal}" ${st}/><path d="M96 136 L104 158 L116 154 L108 134Z" fill="${c.syal}" ${st}/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><clipPath id="av"><circle cx="80" cy="80" r="78"/></clipPath></defs><circle cx="80" cy="80" r="78" fill="${c.latar}"/><g clip-path="url(#av)">
  ${hairBack(c.rambutWarna, c.rambut)}
  <path d="M22 170 Q24 128 80 124 Q136 128 138 170Z" fill="${c.baju}" ${st}/>
  <rect x="68" y="108" width="24" height="22" fill="${c.kulit}" ${st}/>
  ${scarf}
  <ellipse cx="38" cy="86" rx="7" ry="10" fill="${c.kulit}" ${st}/><ellipse cx="122" cy="86" rx="7" ry="10" fill="${c.kulit}" ${st}/>
  <ellipse cx="80" cy="84" rx="42" ry="44" fill="${c.kulit}" ${st}/>
  ${hairFront(c.rambutWarna, c.rambut)}
  <ellipse cx="66" cy="82" rx="4.5" ry="6" fill="${O}"/><ellipse cx="94" cy="82" rx="4.5" ry="6" fill="${O}"/>
  <circle cx="67.5" cy="80" r="1.8" fill="#fff"/><circle cx="95.5" cy="80" r="1.8" fill="#fff"/>
  <ellipse cx="54" cy="98" rx="7" ry="4.5" fill="#EF7B5B" opacity="0.6"/><ellipse cx="106" cy="98" rx="7" ry="4.5" fill="#EF7B5B" opacity="0.6"/>
  ${faces[c.wajah] || faces.senyum}
  ${glasses[c.kacamata] || ''}
  ${hats[c.topi] || ''}
  </g><circle cx="80" cy="80" r="78" fill="none" stroke="${O}" stroke-width="4"/></svg>`;
}
