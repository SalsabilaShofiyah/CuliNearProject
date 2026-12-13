const AKUN_DEMO = 'tiarasalsa@gmail.com';
const TANGGAL = ['2026-11-28 12:30:00', '2026-12-02 18:45:00'];

export function stempelDemo(email, tempat) {
  if (!email || email.toLowerCase() !== AKUN_DEMO) return {};
  return Object.fromEntries(
    (tempat || []).slice(0, TANGGAL.length).map((t, i) => [t.id, { id: `demo-${t.id}`, tempat_id: t.id, created: TANGGAL[i], demo: true }])
  );
}
