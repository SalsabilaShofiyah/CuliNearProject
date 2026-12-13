import React, { useState } from 'react';
import { ScrollView, Text, Alert } from 'react-native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Field, Chips, StarRating, NearaDialog } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useFavorit } from '../context/FavoritContext';
import { postUlasan } from '../services/ApiService';
import { validateUlasan } from '../utils/validators';
import { PERSONA } from '../utils/constants';
import { StyleSheet } from 'react-native';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(24), color: colors.text, marginBottom: 14 },
  label: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15), marginBottom: 6 },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: fs(14), marginBottom: 10 },
});

export default function TulisUlasanScreen({ route, navigation }) {
  const st = useStyles(styles);
  const { colors, settings } = useTheme();
  const { tempatId, nama } = route.params;
  const { user } = useAuth();
  const { isFavorit, tambah } = useFavorit();
  const [penulis, setPenulis] = useState(user && (user.name || (user.email || '').split('@')[0]) || '');
  const [persona, setPersona] = useState('umum');
  const [rating, setRating] = useState(0);
  const [komentar, setKomentar] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [tawar, setTawar] = useState(false);

  const submit = async () => {
    const e = validateUlasan({ penulis, rating, komentar });
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await postUlasan({ tempat_id: tempatId, penulis: penulis.trim(), persona, rating, komentar: komentar.trim() });
      if (rating === 5 && settings.notifikasi && !isFavorit(tempatId)) {
        setTawar(true);
      } else {
        Alert.alert('Terima kasih', 'Ulasanmu sudah terkirim.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch (err) {
      Alert.alert('Gagal mengirim', err.message);
    } finally {
      setLoading(false);
    }
  };

  const jadikanFavorit = async () => {
    setTawar(false);
    try { await tambah(tempatId); } catch (e) { Alert.alert('Gagal menambah favorit', e.message); }
    navigation.goBack();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18 }} keyboardShouldPersistTaps="handled">
      <Text style={st.title}>{nama}</Text>
      <Text style={st.label}>Nilaimu</Text>
      <StarRating value={rating} onChange={setRating} />
      {errors.rating ? <Text style={[st.error, { marginTop: 6 }]}>{errors.rating}</Text> : <Text style={{ marginBottom: 14 }} />}
      <Field label="Nama" value={penulis} onChangeText={setPenulis} error={errors.penulis} />
      <Text style={st.label}>Ulasan sebagai</Text>
      <Chips options={PERSONA} value={persona} onChange={setPersona} />
      <Field label="Komentar (opsional)" value={komentar} onChangeText={setKomentar} multiline numberOfLines={4} style={{ minHeight: 100, textAlignVertical: 'top' }} error={errors.komentar} placeholder="Ceritakan pengalamanmu" />
      <Button title="Kirim ulasan" onPress={submit} loading={loading} />
      <NearaDialog
        visible={tawar}
        title="Bintang 5!"
        body="Mau simpan tempat ini ke favoritmu?"
        yesLabel="Simpan ke favorit"
        noLabel="Tidak, terima kasih"
        onYes={jadikanFavorit}
        onNo={() => { setTawar(false); navigation.goBack(); }}
      />
    </ScrollView>
  );
}
