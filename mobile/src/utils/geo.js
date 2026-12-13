const R = 6371;
const toRad = (d) => (d * Math.PI) / 180;

export function jarakKm(a, b) {
  if (!a || !b || [a.lat, a.lng, b.lat, b.lng].some((v) => typeof v !== 'number')) return null;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const menitDariKm = (km) => (km === null || km === undefined ? null : Math.max(1, Math.round((km * 1.3 / 25) * 60)));

export function labelMenit(menit) {
  if (menit === null || menit === undefined) return '';
  if (menit < 60) return `${menit} menit`;
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  return sisa ? `${jam} jam ${sisa} menit` : `${jam} jam`;
}

export function menitKeTempat(posisi, tempat) {
  if (!posisi || !tempat) return null;
  return menitDariKm(jarakKm(posisi, { lat: tempat.lat, lng: tempat.lng }));
}
