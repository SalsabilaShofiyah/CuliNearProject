import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Badge, ScreenState, HeartButton, PersonaIcon, StarRating, Card, SectionTitle } from '../components/UI';
import { TempatArt, HidanganArt } from '../components/Art';
import { getTempatById, getHidangan, getUlasan, getStempel, addStempel } from '../services/ApiService';
import { formatRupiah, personaLabel, jamLabel, PERSONA_KHUSUS } from '../utils/constants';
import { labelUmum, labelKhusus, kecocokan } from '../utils/fasilitas';
import { menitKeTempat, labelMenit } from '../utils/geo';
import { useAuth } from '../context/AuthContext';
import { useFavorit } from '../context/FavoritContext';
import { useLokasi } from '../context/LokasiContext';
import { useRombonganAktif } from '../context/RombonganAktifContext';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(30), color: colors.text, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8, flexWrap: 'wrap' },
  info: { fontFamily: fonts.bodyBold, fontSize: fs(16), color: colors.text, marginLeft: 6, marginRight: 16 },
  body: { fontFamily: fonts.body, fontSize: fs(17), color: colors.text, lineHeight: fs(25) },
  muted: { fontFamily: fonts.body, fontSize: fs(16), color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  dish: { width: '50%', padding: 6 },
  dishCard: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  dishName: { fontFamily: fonts.bodyBold, fontSize: fs(15), color: colors.text, paddingHorizontal: 10, paddingTop: 8 },
  dishPrice: { fontFamily: fonts.headingBold, fontSize: fs(16), color: colors.accent, paddingHorizontal: 10, paddingBottom: 10, paddingTop: 2 },
  review: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10 },
  faRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  faText: { fontFamily: fonts.bodyMedium, fontSize: fs(16), color: colors.text, marginLeft: 10, flex: 1 },
  faLabel: { fontFamily: fonts.bodyBold, fontSize: fs(14), color: colors.muted, marginBottom: 8 },
  heart: { position: 'absolute', top: 14, right: 14 },
});

export default function DetailScreen({ route, navigation }) {
  const st = useStyles(styles);
  const { colors, fonts } = useTheme();
  const { id } = route.params;
  const { user, isAdmin } = useAuth();
  const { isFavorit, toggle } = useFavorit();
  const { posisi, minta } = useLokasi();
  const { aktif } = useRombonganAktif();
  const [data, setData] = useState(null);
  const [stempel, setStempel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mencap, setMencap] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tempat, hidangan, ulasan] = await Promise.all([getTempatById(id), getHidangan(id), getUlasan(id)]);
      setData({ tempat, hidangan, ulasan });
      if (!isAdmin) {
        const semua = await getStempel().catch(() => []);
        setStempel(semua.find((s) => s.tempat_id === id) || null);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin]);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { if (!posisi) minta(); }, [posisi, minta]);

  const t = data && data.tempat;
  const avg = data && data.ulasan.length ? data.ulasan.reduce((a, u) => a + u.rating, 0) / data.ulasan.length : null;
  const menit = t ? menitKeTempat(posisi, t) : null;
  const skor = t && aktif ? kecocokan(t, aktif.anggota) : null;

  const capPaspor = async () => {
    const izin = await ImagePicker.requestCameraPermissionsAsync();
    if (!izin.granted) { Alert.alert('Kamera belum diizinkan', 'Izinkan kamera di pengaturan HP untuk mengambil foto.'); return; }
    const hasil = await ImagePicker.launchCameraAsync({ quality: 0.5, allowsEditing: true, aspect: [1, 1] });
    if (hasil.canceled || !hasil.assets || !hasil.assets.length) return;
    setMencap(true);
    try {
      const kecil = await manipulateAsync(hasil.assets[0].uri, [{ resize: { width: 720 } }], { compress: 0.6, format: SaveFormat.JPEG });
      await addStempel({ uri: kecil.uri, fields: { user: user.id, tempat_id: id, tempat_nama: t.nama } });
      Alert.alert('Paspor dicap', `Kamu sudah mampir ke ${t.nama}.`);
      load();
    } catch (e) {
      Alert.alert('Gagal mencap paspor', `${e.message}${e.status ? ` (kode ${e.status})` : ''}`);
    } finally {
      setMencap(false);
    }
  };

  const khusus = t ? PERSONA_KHUSUS.map((p) => ({ p, daftar: labelKhusus(t, p.value) })).filter((x) => x.daftar.length) : [];
  const umum = t ? labelUmum(t) : [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenState loading={loading} error={error} onRetry={load}>
        {data && (
          <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
            <View>
              <TempatArt tempat={t} width="100%" height={210} />
              {!isAdmin ? <HeartButton on={isFavorit(id)} onPress={() => toggle(id).catch(() => {})} size={28} style={st.heart} /> : null}
            </View>
            <View style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row' }}>
                <Badge text={t.jenis} tone={t.jenis === 'Tradisional' ? 'accent' : 'sun'} />
                <Badge text={t.kota} tone="soft" />
              </View>
              <Text style={st.title}>{t.nama}</Text>

              <View style={st.row}>
                <MaterialCommunityIcons name="clock-outline" size={20} color={colors.accent} />
                <Text style={st.info}>{jamLabel(t.jam_buka, t.jam_tutup)}</Text>
                {menit ? (
                  <>
                    <MaterialCommunityIcons name="map-marker-distance" size={20} color={colors.accent} />
                    <Text style={st.info}>{labelMenit(menit)} dari posisimu</Text>
                  </>
                ) : null}
              </View>
              <View style={st.row}>
                <MaterialCommunityIcons name="map-marker-outline" size={20} color={colors.accent} />
                <Text style={[st.muted, { marginLeft: 6, flex: 1 }]}>{t.alamat}</Text>
              </View>
              {avg ? (
                <View style={st.row}>
                  <MaterialCommunityIcons name="star" size={22} color="#F2A900" />
                  <Text style={st.info}>{avg.toFixed(1)} ({data.ulasan.length} ulasan)</Text>
                </View>
              ) : null}

              <Button title="Kunjungi" icon="map-marker-path" onPress={() => navigation.navigate('Kunjungi', { tempat: t })} style={{ marginTop: 16 }} />

              {skor && skor.total ? (
                <Card style={{ marginTop: 16, marginBottom: 0, backgroundColor: colors.soft }}>
                  <Text style={[st.body, { fontFamily: fonts.heading, marginBottom: 8 }]}>Cocok untuk {aktif.nama}</Text>
                  <View style={{ flexDirection: 'row' }}>
                    {skor.terpenuhi.map((p) => <View key={p} style={{ marginRight: 8 }}><PersonaIcon persona={p} size={38} on /></View>)}
                    {skor.kurang.map((p) => <View key={p} style={{ marginRight: 8, opacity: 0.45 }}><PersonaIcon persona={p} size={38} on={false} /></View>)}
                  </View>
                </Card>
              ) : null}

              <SectionTitle>Hidangan</SectionTitle>
              {data.hidangan.length === 0 ? <Text style={st.muted}>Belum ada hidangan.</Text> : (
                <View style={st.grid}>
                  {data.hidangan.map((h) => (
                    <View key={h.id} style={st.dish}>
                      <View style={st.dishCard}>
                        <HidanganArt gambar={h.gambar} size={150} style={{ alignSelf: 'center', width: '100%' }} />
                        <Text style={st.dishName} numberOfLines={2}>{h.nama}</Text>
                        <Text style={st.dishPrice}>{formatRupiah(h.harga)}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              <SectionTitle>Tentang tempat</SectionTitle>
              <Text style={st.body}>{t.cerita || 'Cerita tempat ini belum ditulis.'}</Text>
              {umum.length ? (
                <View style={{ marginTop: 18 }}>
                  <Text style={st.faLabel}>FASILITAS UMUM</Text>
                  <View style={st.faRow}>
                    <MaterialCommunityIcons name="storefront-outline" size={22} color={colors.accent} />
                    <Text style={st.faText}>{umum.join('  ·  ')}</Text>
                  </View>
                </View>
              ) : null}
              {khusus.length ? (
                <View style={{ marginTop: 8 }}>
                  <Text style={st.faLabel}>FASILITAS KHUSUS</Text>
                  {khusus.map((x) => (
                    <View key={x.p.value} style={st.faRow}>
                      <PersonaIcon persona={x.p.value} size={34} on />
                      <Text style={st.faText}>{x.daftar.join('  ·  ')}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <SectionTitle>Ulasan</SectionTitle>
              {data.ulasan.length === 0 ? <Text style={st.muted}>Belum ada ulasan. Jadilah yang pertama.</Text> : data.ulasan.map((u) => (
                <View key={u.id} style={st.review}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <PersonaIcon persona={u.persona} size={30} on={false} />
                    <View style={{ marginLeft: 10, flex: 1 }}>
                      <Text style={[st.body, { fontFamily: fonts.bodyBold }]}>{u.penulis}</Text>
                      <Text style={[st.muted, { fontSize: 13 }]}>{personaLabel(u.persona)}</Text>
                    </View>
                    <StarRating value={u.rating} size={16} />
                  </View>
                  {u.komentar ? <Text style={st.muted}>{u.komentar}</Text> : null}
                </View>
              ))}

              {!isAdmin ? (
                <View style={{ marginTop: 14 }}>
                  <Button title="Tulis ulasan" icon="pencil-outline" onPress={() => navigation.navigate('TulisUlasan', { tempatId: id, nama: t.nama })} />
                  {stempel ? (
                    <Button title="Sudah dicap di paspor" icon="check-circle-outline" variant="ghost" disabled style={{ marginTop: 10 }} />
                  ) : (
                    <Button title="Cap paspor dengan foto" icon="camera-outline" variant="secondary" onPress={capPaspor} loading={mencap} style={{ marginTop: 10 }} />
                  )}
                  {t.pemilik_id && user && t.pemilik_id === user.id ? (
                    <Button title="Ubah data tempat" icon="store-outline" variant="ghost" onPress={() => navigation.navigate('TempatForm', { tempat: t })} style={{ marginTop: 10 }} />
                  ) : null}
                </View>
              ) : null}
            </View>
          </ScrollView>
        )}
      </ScreenState>
    </View>
  );
}
