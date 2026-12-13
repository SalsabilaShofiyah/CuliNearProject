import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Field, Chips, Card, PersonaIcon } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useLokasi } from '../context/LokasiContext';
import { createTempat, updateTempat, createHidangan, deleteHidangan, getKelolaHidangan } from '../services/ApiService';
import { validateTempat, normalJam } from '../utils/validators';
import { JENIS, FASILITAS_UMUM, FASILITAS_KHUSUS, PERSONA_KHUSUS, tebakGambar } from '../utils/constants';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  h2: { fontFamily: fonts.headingBold, fontSize: fs(20), color: colors.text, marginTop: 6, marginBottom: 10 },
  label: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15), marginBottom: 6 },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: fs(14), marginBottom: 10 },
  ok: { fontFamily: fonts.bodyBold, color: colors.accent, fontSize: fs(15), marginTop: 8 },
  rowIn: { flexDirection: 'row' },
  grup: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  hapus: { fontFamily: fonts.bodyBold, color: colors.danger, fontSize: fs(15) },
  lama: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  lamaText: { fontFamily: fonts.bodyMedium, fontSize: fs(16), color: colors.text, flex: 1 },
});

const jam = (v) => String(v || '').replace(':', '.');

export default function TempatFormScreen({ route, navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user, isAdmin } = useAuth();
  const { minta } = useLokasi();
  const awal = route.params && route.params.tempat;
  const [nama, setNama] = useState(awal ? awal.nama : '');
  const [jenis, setJenis] = useState(awal ? awal.jenis : '');
  const [kota, setKota] = useState(awal ? awal.kota : '');
  const [alamat, setAlamat] = useState(awal ? awal.alamat : '');
  const [jamBuka, setJamBuka] = useState(awal ? jam(awal.jam_buka) : '');
  const [jamTutup, setJamTutup] = useState(awal ? jam(awal.jam_tutup) : '');
  const [lat, setLat] = useState(awal && awal.lat ? String(awal.lat) : '');
  const [lng, setLng] = useState(awal && awal.lng ? String(awal.lng) : '');
  const [umum, setUmum] = useState(awal ? awal.fasilitas_umum || [] : []);
  const [khusus, setKhusus] = useState(awal ? awal.fasilitas_khusus || [] : []);
  const [cerita, setCerita] = useState(awal ? awal.cerita : '');
  const [hidangan, setHidangan] = useState([{ nama: '', harga: '' }]);
  const [lama, setLama] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [mencari, setMencari] = useState(false);

  useEffect(() => {
    if (awal) getKelolaHidangan(awal.id).then(setLama).catch(() => setLama([]));
  }, [awal]);

  const ganti = (daftar, set) => (v) => set(daftar.includes(v) ? daftar.filter((x) => x !== v) : [...daftar, v]);

  const pakaiLokasi = async () => {
    setMencari(true);
    const p = await minta();
    setMencari(false);
    if (!p) { Alert.alert('Lokasi belum didapat', 'Izinkan lokasi di pengaturan HP lalu coba lagi.'); return; }
    setLat(p.lat.toFixed(6));
    setLng(p.lng.toFixed(6));
  };

  const hapusLama = async (h) => {
    try {
      await deleteHidangan(h.id);
      setLama((arr) => arr.filter((x) => x.id !== h.id));
    } catch (e) {
      Alert.alert('Gagal menghapus', e.message);
    }
  };

  const submit = async () => {
    const e = validateTempat({ nama, kota, jenis, jamBuka, jamTutup, lat, lng, hidangan });
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    const isi = {
      nama: nama.trim(), jenis, kota: kota.trim(), alamat: alamat.trim(), lat: Number(lat), lng: Number(lng),
      jam_buka: normalJam(jamBuka), jam_tutup: normalJam(jamTutup), fasilitas_umum: umum, fasilitas_khusus: khusus, cerita: cerita.trim(),
    };
    try {
      let id = awal && awal.id;
      if (awal) {
        await updateTempat(id, isi);
      } else {
        const rec = await createTempat({ ...isi, status_kurasi: isAdmin ? 'disetujui' : 'menunggu', pemilik_id: isAdmin ? '' : user.id });
        id = rec.id;
      }
      for (const h of hidangan.filter((x) => x.nama.trim())) {
        await createHidangan({ tempat: id, nama: h.nama.trim(), harga: Math.round(Number(h.harga)), gambar: tebakGambar(h.nama) });
      }
      Alert.alert(awal || isAdmin ? 'Tersimpan' : 'Terkirim', awal || isAdmin ? 'Data tempat sudah diperbarui.' : 'Tempatmu menunggu persetujuan admin.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert('Gagal menyimpan', err.message);
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
      <Field label="Nama tempat" value={nama} onChangeText={setNama} error={errors.nama} />
      <Text style={st.label}>Kategori</Text>
      <Chips options={JENIS} value={jenis} onChange={setJenis} error={errors.jenis} />
      <Field label="Kota" value={kota} onChangeText={setKota} error={errors.kota} />
      <Field label="Alamat" value={alamat} onChangeText={setAlamat} />
      <Text style={st.label}>Jam buka dan tutup</Text>
      <View style={st.rowIn}>
        <Field value={jamBuka} onChangeText={setJamBuka} placeholder="10.00" keyboardType="numbers-and-punctuation" style={{ width: 110 }} />
        <Text style={[st.label, { marginHorizontal: 12, marginTop: 14 }]}>-</Text>
        <Field value={jamTutup} onChangeText={setJamTutup} placeholder="22.00" keyboardType="numbers-and-punctuation" style={{ width: 110 }} />
      </View>
      {errors.jam ? <Text style={st.error}>{errors.jam}</Text> : null}
      <Button title="Pakai lokasiku sekarang" icon="crosshairs-gps" variant="secondary" onPress={pakaiLokasi} loading={mencari} />
      {lat && lng ? <Text style={st.ok}>Lokasi terisi ({Number(lat).toFixed(4)}, {Number(lng).toFixed(4)})</Text> : null}
      {errors.lokasi ? <Text style={st.error}>{errors.lokasi}</Text> : null}

      <Text style={[st.h2, { marginTop: 22 }]}>Fasilitas umum</Text>
      <Chips multi options={FASILITAS_UMUM} value={umum} onChange={ganti(umum, setUmum)} />
      <Text style={st.h2}>Fasilitas khusus</Text>
      {PERSONA_KHUSUS.map((p) => (
        <View key={p.value}>
          <View style={st.grup}><PersonaIcon persona={p.value} size={32} on /></View>
          <Chips multi options={FASILITAS_KHUSUS[p.value]} value={khusus} onChange={ganti(khusus, setKhusus)} />
        </View>
      ))}

      <Field label="Cerita singkat" value={cerita} onChangeText={setCerita} multiline numberOfLines={4} style={{ minHeight: 100, textAlignVertical: 'top' }} />

      <Text style={st.h2}>Hidangan</Text>
      {lama.map((h) => (
        <View key={h.id} style={st.lama}>
          <Text style={st.lamaText}>{h.nama}  ·  {h.harga}</Text>
          <TouchableOpacity onPress={() => hapusLama(h)} accessibilityLabel="Hapus hidangan"><MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.danger} /></TouchableOpacity>
        </View>
      ))}
      {hidangan.map((h, i) => (
        <Card key={i} style={{ marginTop: 12 }}>
          <Field label={`Hidangan ${lama.length + i + 1}`} value={h.nama} onChangeText={(v) => setHidangan((a) => a.map((x, k) => (k === i ? { ...x, nama: v } : x)))} />
          <Field label="Harga (Rp)" value={h.harga} onChangeText={(v) => setHidangan((a) => a.map((x, k) => (k === i ? { ...x, harga: v.replace(/[^0-9]/g, '') } : x)))} keyboardType="number-pad" />
          {hidangan.length > 1 ? <TouchableOpacity onPress={() => setHidangan((a) => a.filter((_, k) => k !== i))}><Text style={st.hapus}>Hapus</Text></TouchableOpacity> : null}
        </Card>
      ))}
      {errors.hidangan ? <Text style={st.error}>{errors.hidangan}</Text> : null}
      <Button title="Tambah hidangan" icon="plus" variant="ghost" onPress={() => setHidangan((a) => [...a, { nama: '', harga: '' }])} style={{ marginBottom: 14 }} />
      <Button title={awal ? 'Simpan perubahan' : isAdmin ? 'Tambahkan tempat' : 'Kirim untuk disetujui'} onPress={submit} loading={loading} />
    </ScrollView>
  );
}
