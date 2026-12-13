import React, { useState } from 'react';
import { ScrollView, View, Text, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Field, Chips, Card } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { createRombongan, addAnggota } from '../services/ApiService';
import { validateRombongan } from '../utils/validators';
import { PERSONA } from '../utils/constants';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  h2: { fontFamily: fonts.headingBold, fontSize: fs(22), color: colors.text, marginVertical: 6 },
  hapus: { fontFamily: fonts.bodyBold, color: colors.danger, fontSize: fs(15) },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, marginBottom: 10 },
});

export default function RombonganFormScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const [nama, setNama] = useState('');
  const [kota, setKota] = useState('');
  const [anggota, setAnggota] = useState([{ nama: '', persona: 'umum' }]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const update = (i, patch) => setAnggota((arr) => arr.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  const remove = (i) => setAnggota((arr) => arr.filter((_, idx) => idx !== i));

  const submit = async () => {
    const e = validateRombongan({ nama, anggota });
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      const r = await createRombongan({ pemilik: user.id, nama: nama.trim(), kota_tujuan: kota.trim() });
      for (const a of anggota) {
        await addAnggota({ rombongan: r.id, nama: a.nama.trim(), persona: a.persona });
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Gagal menyimpan', err.message);
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18 }} keyboardShouldPersistTaps="handled">
      <Field label="Nama rombongan" value={nama} onChangeText={setNama} error={errors.nama} placeholder="Contoh: Keluarga Andi" />
      <Field label="Kota tujuan (opsional)" value={kota} onChangeText={setKota} placeholder="Contoh: Bandung" />
      <Text style={st.h2}>Anggota</Text>
      {anggota.map((a, i) => (
        <Card key={i}>
          <Field label={`Anggota ${i + 1}`} value={a.nama} onChangeText={(v) => update(i, { nama: v })} placeholder="Nama" />
          <Chips options={PERSONA} value={a.persona} onChange={(v) => update(i, { persona: v })} />
          {anggota.length > 1 && (
            <TouchableOpacity onPress={() => remove(i)}>
              <Text style={st.hapus}>Hapus anggota</Text>
            </TouchableOpacity>
          )}
        </Card>
      ))}
      {errors.anggota ? <Text style={st.error}>{errors.anggota}</Text> : null}
      <Button title="Tambah anggota" icon="plus" variant="secondary" onPress={() => setAnggota((arr) => [...arr, { nama: '', persona: 'umum' }])} style={{ marginBottom: 12 }} />
      <Button title="Simpan rombongan" onPress={submit} loading={loading} />
    </ScrollView>
  );
}
