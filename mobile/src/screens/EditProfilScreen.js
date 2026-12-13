import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Field, Card } from '../components/UI';
import { Avatar } from '../components/Art';
import { useAuth } from '../context/AuthContext';
import { updateProfil } from '../services/ApiService';
import { AVATAR_OPTIONS, DEFAULT_AVATAR } from '../art/avatar';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  label: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15), marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  swatch: { width: 38, height: 38, borderRadius: 19, marginRight: 10, marginBottom: 10, borderWidth: 3, borderColor: colors.border },
  swatchOn: { borderColor: colors.accent, transform: [{ scale: 1.12 }] },
  chip: { borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 7, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(14) },
  stage: { alignItems: 'center', paddingVertical: 8, marginBottom: 14 },
});

const NAMA = {
  pendek: 'Pendek', panjang: 'Panjang', keriting: 'Keriting', kuncir: 'Kuncir', botak: 'Tanpa rambut',
  tanpa: 'Tanpa', koki: 'Topi koki', bucket: 'Bucket', kupluk: 'Kupluk', baret: 'Baret', jerami: 'Jerami',
  bulat: 'Bulat', kotak: 'Kotak', senyum: 'Senyum', nyengir: 'Nyengir', tenang: 'Tenang',
};

export default function EditProfilScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user, updateUser } = useAuth();
  const [nama, setNama] = useState((user && user.name) || '');
  const [cfg, setCfg] = useState({ ...DEFAULT_AVATAR, ...((user && user.avatar_config) || {}) });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));

  const warna = (kunci, daftar) => (
    <View style={st.row}>
      {daftar.map((c) => (
        <TouchableOpacity key={c} onPress={() => set(kunci, c)} accessibilityLabel={c}
          style={[st.swatch, { backgroundColor: c === 'tanpa' ? colors.surface : c }, cfg[kunci] === c && st.swatchOn]} />
      ))}
    </View>
  );
  const pilih = (kunci, daftar) => (
    <View style={st.row}>
      {daftar.map((v) => (
        <TouchableOpacity key={v} onPress={() => set(kunci, v)} style={[st.chip, cfg[kunci] === v && st.chipOn]}>
          <Text style={[st.chipText, cfg[kunci] === v && { color: '#fff' }]}>{NAMA[v] || v}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const simpan = async () => {
    setLoading(true);
    try {
      const res = await updateProfil(user.id, { name: nama.trim(), avatar_config: cfg });
      await updateUser({ ...user, name: res.name, avatar_config: res.avatar_config });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Gagal menyimpan', e.message);
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={st.stage}><Avatar config={cfg} size={170} /></View>
      <Field label="Nama" value={nama} onChangeText={setNama} placeholder="Nama panggilanmu" />
      <Card>
        <Text style={st.label}>Kulit</Text>{warna('kulit', AVATAR_OPTIONS.kulit)}
        <Text style={st.label}>Rambut</Text>{pilih('rambut', AVATAR_OPTIONS.rambut)}
        <Text style={st.label}>Warna rambut</Text>{warna('rambutWarna', AVATAR_OPTIONS.rambutWarna)}
        <Text style={st.label}>Topi</Text>{pilih('topi', AVATAR_OPTIONS.topi)}
        <Text style={st.label}>Syal</Text>{warna('syal', AVATAR_OPTIONS.syal)}
        <Text style={st.label}>Kacamata</Text>{pilih('kacamata', AVATAR_OPTIONS.kacamata)}
        <Text style={st.label}>Wajah</Text>{pilih('wajah', AVATAR_OPTIONS.wajah)}
        <Text style={st.label}>Baju</Text>{warna('baju', AVATAR_OPTIONS.baju)}
        <Text style={st.label}>Latar</Text>{warna('latar', AVATAR_OPTIONS.latar)}
      </Card>
      <Button title="Simpan" onPress={simpan} loading={loading} />
    </ScrollView>
  );
}
