import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Card, Chips, SectionTitle } from '../components/UI';
import { getRencana } from '../services/ApiService';
import { jarakKm, labelMenit } from '../utils/geo';
import { personaLabel } from '../utils/constants';
import { useLokasi } from '../context/LokasiContext';
import { useRombonganAktif } from '../context/RombonganAktifContext';
import { MODE, rencanaTiba, tibaJikaBerangkat, modeOtomatis, tingkatJalan, catatanKondisi, jamDariIso, personaTampil, urlMaps, buatCache } from '../utils/kunjungi';

const cacheRencana = buatCache(10 * 60000);
const ATRIBUSI = 'Rute: OSRM, © OpenStreetMap contributors. Cuaca dan udara: Open-Meteo. Kondisi jalan: StepSafe. Waktu tempuh: BerangkatPas.';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  big: { fontFamily: fonts.headingBold, fontSize: fs(34), color: colors.text },
  label: { fontFamily: fonts.bodyBold, fontSize: fs(14), color: colors.muted, marginBottom: 6 },
  body: { fontFamily: fonts.body, fontSize: fs(16), color: colors.text, lineHeight: fs(23) },
  muted: { fontFamily: fonts.body, fontSize: fs(14), color: colors.muted, lineHeight: fs(20) },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 8 },
  rowText: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.text, marginLeft: 8, flex: 1, lineHeight: fs(21) },
});

const warnaTingkat = (tingkat, colors) => (tingkat === 'baik' ? '#2E7D32' : tingkat === 'cukup' ? '#C98A00' : colors.danger);

export default function KunjungiScreen({ route }) {
  const st = useStyles(styles);
  const { colors, fonts } = useTheme();
  const { tempat } = route.params;
  const { posisi, ditolak, minta } = useLokasi();
  const { aktif } = useRombonganAktif();
  const personas = useMemo(() => [...new Set(((aktif && aktif.anggota) || []).map((a) => a.persona).filter(Boolean))], [aktif]);
  const menonjol = personas.includes('lansia') || personas.includes('disabilitas');

  const km = posisi ? jarakKm(posisi, { lat: tempat.lat, lng: tempat.lng }) : null;
  const [mode, setMode] = useState(null);
  const modeAktif = mode || modeOtomatis(km);
  const [hasil, setHasil] = useState({ s: 'muat' });

  useEffect(() => { if (!posisi) minta(); }, [posisi, minta]);

  const muat = useCallback(async () => {
    if (!posisi) { setHasil({ s: 'tanpa-gps' }); return; }
    const k = [tempat.id, modeAktif, posisi.lat.toFixed(3), posisi.lng.toFixed(3), personas.join('+')].join('|');
    const c = cacheRencana.get(k);
    if (c) { setHasil({ s: 'ok', d: c }); return; }
    setHasil({ s: 'muat' });
    try {
      const tiba = rencanaTiba();
      const d = await getRencana({ tempatId: tempat.id, origin: posisi, tanggal: tiba.tanggal, jam: tiba.jam, mode: modeAktif, persona: personas });
      cacheRencana.set(k, d);
      setHasil({ s: 'ok', d });
    } catch (e) {
      setHasil({ s: 'gagal' });
    }
  }, [posisi, modeAktif, personas, tempat.id]);

  useEffect(() => { muat(); }, [muat]);

  const Pesan = ({ judul, teks, aksi }) => (
    <Card>
      <Text style={st.label}>{judul}</Text>
      <Text style={st.body}>{teks}</Text>
      {aksi}
    </Card>
  );

  const KartuKecocokan = (d) => {
    const kc = d.kecocokan_rombongan;
    if (!kc) return null;
    const tingkat = tingkatJalan(kc.skor);
    const warna = warnaTingkat(tingkat, colors);
    const rentan = kc.anggota_paling_rentan ? personaLabel(personaTampil(kc.anggota_paling_rentan)) : null;
    return (
      <Card>
        <Text style={st.label}>KECOCOKAN UNTUK ROMBONGANMU</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={[st.big, { color: warna }]}>{kc.skor}</Text>
          <Text style={[st.body, { marginLeft: 8, fontFamily: fonts.bodyBold }]}>{kc.label}</Text>
        </View>
        {rentan && personas.length ? <Text style={st.muted}>Skor mengikuti anggota yang paling rentan: {rentan}.</Text> : null}
        {(kc.per_persona || []).filter((p) => p.alasan && p.alasan.length).map((p) => (
          <View key={p.persona} style={{ marginTop: 10 }}>
            <Text style={[st.body, { fontFamily: fonts.bodyBold }]}>{personaLabel(personaTampil(p.persona))}: {p.skor}</Text>
            {p.alasan.map((a) => (
              <View key={a} style={st.row}>
                <MaterialCommunityIcons name="minus-circle-outline" size={18} color={colors.accent} />
                <Text style={st.rowText}>{a.replace(/^-\d+:\s*/, '')}</Text>
              </View>
            ))}
          </View>
        ))}
      </Card>
    );
  };

  const KartuRute = (d) => {
    const b = d.keberangkatan;
    if (!b) return <Pesan judul="PERJALANAN" teks="Estimasi waktu tempuh belum tersedia saat ini." aksi={<Button title="Coba lagi" icon="refresh" variant="ghost" onPress={muat} style={{ marginTop: 12 }} />} />;
    const perjalanan = b.rute_menit + b.tambahan_hujan_menit;
    const tiba = tibaJikaBerangkat(perjalanan);
    const berangkat = jamDariIso(b.berangkat_pukul);
    const tujuan = jamDariIso(b.tiba_pukul);
    return (
      <Card>
        <Text style={st.label}>PERJALANAN</Text>
        <Text style={st.big}>{labelMenit(perjalanan)}</Text>
        <Text style={st.body}>Kalau berangkat sekarang, kamu tiba sekitar {tiba.jam}.</Text>
        {berangkat && tujuan ? (
          <View style={st.row}>
            <MaterialCommunityIcons name="clock-outline" size={20} color={colors.accent} />
            <Text style={st.rowText}>Supaya tiba pukul {tujuan}, berangkat paling lambat pukul {berangkat}.</Text>
          </View>
        ) : null}
        {b.tambahan_hujan_menit > 0 ? (
          <View style={st.row}>
            <MaterialCommunityIcons name="weather-rainy" size={20} color={colors.accent} />
            <Text style={st.rowText}>Termasuk tambahan {b.tambahan_hujan_menit} menit karena kemungkinan hujan.</Text>
          </View>
        ) : null}
        <View style={st.row}>
          <MaterialCommunityIcons name="timer-sand" size={20} color={colors.accent} />
          <Text style={st.rowText}>Sisihkan cadangan {b.cadangan_menit} menit supaya tidak terburu-buru.</Text>
        </View>
        {d.tempat && d.tempat.buka_saat_tiba === false ? (
          <View style={st.row}>
            <MaterialCommunityIcons name="alert-outline" size={20} color={colors.danger} />
            <Text style={[st.rowText, { color: colors.danger }]}>Tempat ini sudah tutup atau belum buka pada jam kamu tiba.</Text>
          </View>
        ) : null}
        {b.catatan_moda ? <Text style={[st.muted, { marginTop: 10 }]}>Estimasi motor memakai profil rute mobil.</Text> : null}
      </Card>
    );
  };

  const KartuJalan = (d) => {
    const k = d.kondisi_sekitar;
    if (!k) return <Pesan judul="KONDISI JALAN DI SEKITAR TEMPAT" teks="Info kelayakan jalan kaki belum tersedia saat ini." aksi={<Button title="Coba lagi" icon="refresh" variant="ghost" onPress={muat} style={{ marginTop: 12 }} />} />;
    const warna = warnaTingkat(tingkatJalan(k.walkability), colors);
    const env = k.lingkungan || {};
    return (
      <Card style={menonjol ? { borderWidth: 2, borderColor: warna } : null}>
        <Text style={st.label}>KONDISI JALAN DI SEKITAR TEMPAT</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={[st.big, { color: warna }]}>{k.walkability}</Text>
          <Text style={[st.body, { marginLeft: 8, fontFamily: fonts.bodyBold }]}>{k.label}</Text>
        </View>
        <Text style={st.muted}>Skor kelayakan jalan kaki 0 sampai 100 dalam radius 300 meter.</Text>
        {typeof env.temperature_c === 'number' ? (
          <View style={st.row}>
            <MaterialCommunityIcons name="thermometer" size={20} color={colors.accent} />
            <Text style={st.rowText}>{env.temperature_c}°C{typeof env.european_aqi === 'number' ? `, indeks udara ${env.european_aqi}` : ''}</Text>
          </View>
        ) : null}
        {catatanKondisi(k, personas).map((c) => (
          <View key={c} style={st.row}>
            <MaterialCommunityIcons name="information-outline" size={20} color={colors.accent} />
            <Text style={st.rowText}>{c}</Text>
          </View>
        ))}
      </Card>
    );
  };

  const isi = () => {
    if (hasil.s === 'muat') return <Card><ActivityIndicator color={colors.accent} /></Card>;
    if (hasil.s === 'tanpa-gps') {
      return <Pesan judul="PERJALANAN" teks={ditolak ? 'Izin lokasi belum diberikan, jadi rencana kunjungan belum bisa dihitung.' : 'Mengambil lokasimu.'} aksi={<Button title="Izinkan lokasi" icon="crosshairs-gps" variant="secondary" onPress={minta} style={{ marginTop: 12 }} />} />;
    }
    if (hasil.s === 'gagal') {
      return <Pesan judul="RENCANA KUNJUNGAN" teks="Rencana kunjungan belum tersedia saat ini. Rute di Maps tetap bisa dibuka." aksi={<Button title="Coba lagi" icon="refresh" variant="ghost" onPress={muat} style={{ marginTop: 12 }} />} />;
    }
    const d = hasil.d;
    return (
      <>
        {KartuKecocokan(d)}
        {menonjol ? <>{KartuJalan(d)}{KartuRute(d)}</> : <>{KartuRute(d)}{KartuJalan(d)}</>}
        {(d.catatan || []).map((c) => <Text key={c} style={[st.muted, { marginTop: 8 }]}>{c}</Text>)}
        {d.keyakinan && d.keyakinan !== 'penuh' ? <Text style={[st.muted, { marginTop: 8 }]}>Sebagian data mitra belum tersedia, hasil dihitung dari data yang ada.</Text> : null}
      </>
    );
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={[st.big, { fontSize: 24 }]}>{tempat.nama}</Text>
      {tempat.alamat ? <Text style={[st.muted, { marginTop: 4 }]}>{tempat.alamat}</Text> : null}
      {km !== null ? <Text style={[st.muted, { marginTop: 2 }]}>Sekitar {km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`} dari posisimu</Text> : null}

      <SectionTitle>Pergi dengan</SectionTitle>
      <Chips options={MODE} value={modeAktif} onChange={setMode} />

      {isi()}

      <Button title="Buka rute di Maps" icon="map-marker-path" onPress={() => Linking.openURL(urlMaps({ lat: tempat.lat, lng: tempat.lng }, posisi, modeAktif)).catch(() => {})} style={{ marginTop: 6 }} />
      <Text style={[st.muted, { marginTop: 14 }]}>{hasil.s === 'ok' && hasil.d.atribusi ? hasil.d.atribusi : ATRIBUSI}</Text>
    </ScrollView>
  );
}
