export const PERSONA = [
  { value: 'umum', label: 'Umum', icon: 'account-outline' },
  { value: 'balita', label: 'Anak', icon: 'baby-face-outline' },
  { value: 'lansia', label: 'Lansia', icon: 'human-cane' },
  { value: 'disabilitas', label: 'Disabilitas', icon: 'wheelchair-accessibility' },
];
export const PERSONA_KHUSUS = PERSONA.filter((p) => p.value !== 'umum');

export const JENIS = ['Tradisional', 'Legendaris', 'Viral'];

export const FASILITAS_UMUM = [
  { value: 'musala', label: 'Musala' },
  { value: 'parkir', label: 'Parkir' },
  { value: 'toilet', label: 'Toilet' },
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'ac', label: 'AC' },
  { value: 'outdoor', label: 'Area outdoor' },
];

export const FASILITAS_KHUSUS = {
  balita: [
    { value: 'kursi_bayi', label: 'Kursi bayi' },
    { value: 'ruang_menyusui', label: 'Ruang menyusui' },
    { value: 'area_bermain', label: 'Area bermain' },
  ],
  lansia: [
    { value: 'kursi_bersandaran', label: 'Kursi bersandaran' },
    { value: 'meja_rendah', label: 'Meja rendah' },
    { value: 'pegangan_tangan', label: 'Pegangan tangan' },
  ],
  disabilitas: [
    { value: 'akses_kursi_roda', label: 'Akses kursi roda' },
    { value: 'toilet_luas', label: 'Toilet luas' },
    { value: 'lift', label: 'Lift' },
    { value: 'ramp', label: 'Ramp' },
  ],
};

export const STATUS_LABEL = { menunggu: 'Menunggu', disetujui: 'Disetujui' };

export const personaLabel = (v) => (PERSONA.find((p) => p.value === v) || { label: v }).label;
export const personaIcon = (v) => (PERSONA.find((p) => p.value === v) || PERSONA[0]).icon;
export const labelOf = (list, v) => (list.find((x) => x.value === v) || { label: v }).label;

export function formatRupiah(n) {
  const s = String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${s}`;
}

export const jamLabel = (buka, tutup) => {
  const f = (v) => String(v || '').replace(':', '.');
  return buka && tutup ? `${f(buka)}-${f(tutup)}` : '';
};

const TEBAK = [
  [/es krim|ice cream/i, 'eskrim'], [/waffle|wafel/i, 'wafel'], [/soto|sop|rawon/i, 'soto'], [/sate|satay/i, 'sate'],
  [/mie|bakmi|kwetiau|bihun|pasta/i, 'mie'], [/kopi|latte|espresso/i, 'kopi'], [/teh|wedang|jahe/i, 'teh'],
  [/^es |juice|jus|float|cendol|boba/i, 'es'], [/ayam|bebek|lele/i, 'ayam'], [/gudeg/i, 'gudeg'],
  [/roti|toast|bakar/i, 'roti'], [/sayur|lodeh|asem|gado|pecel/i, 'sayur'], [/goreng|tempe|tahu|pisang|bakwan/i, 'gorengan'],
];

export const tebakGambar = (nama) => {
  const hit = TEBAK.find(([re]) => re.test(nama || ''));
  return hit ? hit[1] : 'nasi';
};
