import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, TextInput, FlatList, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Banner, ScreenState, PersonaIcon } from '../components/UI';
import TempatCard from '../components/TempatCard';
import { getTempat } from '../services/ApiService';
import { JENIS, PERSONA_KHUSUS } from '../utils/constants';
import { mendukung, kecocokan } from '../utils/fasilitas';
import { menitKeTempat } from '../utils/geo';
import { useAuth } from '../context/AuthContext';
import { useFavorit } from '../context/FavoritContext';
import { useLokasi } from '../context/LokasiContext';
import { useRombonganAktif } from '../context/RombonganAktifContext';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 16, marginTop: 14 },
  input: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, fontFamily: fonts.body, fontSize: fs(17), color: colors.text },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  chip: { borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15) },
  sep: { width: 2, height: 26, backgroundColor: colors.border, marginHorizontal: 6, borderRadius: 1 },
  aktif: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: colors.sunshine, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6, marginHorizontal: 16, marginBottom: 8 },
  aktifText: { fontFamily: fonts.bodyBold, color: '#4A2A24', fontSize: fs(14), marginHorizontal: 6 },
});

export default function JelajahScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const { isFavorit, toggle } = useFavorit();
  const { posisi, minta } = useLokasi();
  const { aktif, setAktif } = useRombonganAktif();
  const [q, setQ] = useState('');
  const [jenis, setJenis] = useState('');
  const [dipilih, setDipilih] = useState([]);
  const [terdekat, setTerdekat] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      setItems(await getTempat({ q, jenis }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [q, jenis]);

  useEffect(() => {
    const t = setTimeout(() => load(), 350);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => { minta(); }, [minta]);

  useEffect(() => {
    if (aktif) setDipilih([...new Set(aktif.anggota.map((a) => a.persona).filter((p) => p && p !== 'umum'))]);
  }, [aktif]);

  const ubahPersona = (v) => setDipilih((arr) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]));
  const lepasRombongan = () => { setAktif(null); setDipilih([]); };

  const daftar = useMemo(() => {
    let hasil = items.map((t) => ({
      t,
      menit: menitKeTempat(posisi, t),
      skor: aktif ? kecocokan(t, aktif.anggota) : null,
    }));
    if (dipilih.length) hasil = hasil.filter((x) => dipilih.every((v) => mendukung(x.t, v)));
    if (terdekat) hasil.sort((a, b) => (a.menit ?? 1e9) - (b.menit ?? 1e9));
    return hasil;
  }, [items, posisi, dipilih, terdekat, aktif]);

  const nama = (user && (user.name || (user.email || '').split('@')[0])) || '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title={`Halo, ${nama}!`} subtitle="Mau makan di mana hari ini?" pose="wave" small>
        <View style={st.search}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Cari tempat atau kota" placeholderTextColor={colors.muted} style={st.input} autoCorrect={false} />
        </View>
      </Banner>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.filterRow}>
          <TouchableOpacity onPress={() => setDipilih([])} style={[st.chip, !dipilih.length && st.chipOn]}>
            <Text style={[st.chipText, !dipilih.length && { color: '#fff' }]}>Semua</Text>
          </TouchableOpacity>
          {PERSONA_KHUSUS.map((p) => (
            <View key={p.value} style={{ marginRight: 8 }}>
              <PersonaIcon persona={p.value} size={40} on={dipilih.includes(p.value)} onPress={() => ubahPersona(p.value)} />
            </View>
          ))}
          <View style={st.sep} />
          {JENIS.map((j) => (
            <TouchableOpacity key={j} onPress={() => setJenis(jenis === j ? '' : j)} style={[st.chip, jenis === j && st.chipOn]}>
              <Text style={[st.chipText, jenis === j && { color: '#fff' }]}>{j}</Text>
            </TouchableOpacity>
          ))}
          <View style={st.sep} />
          <TouchableOpacity onPress={() => { setTerdekat(!terdekat); if (!posisi) minta(); }} style={[st.chip, terdekat && st.chipOn, { flexDirection: 'row', alignItems: 'center' }]}>
            <MaterialCommunityIcons name="navigation-variant-outline" size={18} color={terdekat ? '#fff' : colors.text} />
            <Text style={[st.chipText, { marginLeft: 6 }, terdekat && { color: '#fff' }]}>Terdekat</Text>
          </TouchableOpacity>
        </ScrollView>
        {aktif ? (
          <View style={st.aktif}>
            <MaterialCommunityIcons name="account-group-outline" size={18} color="#4A2A24" />
            <Text style={st.aktifText}>Rombongan {aktif.nama}</Text>
            <TouchableOpacity onPress={lepasRombongan} accessibilityLabel="Lepas rombongan">
              <MaterialCommunityIcons name="close-circle" size={20} color="#4A2A24" />
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <ScreenState loading={loading} error={error} empty={!daftar.length} emptyText={dipilih.length ? 'Belum ada tempat yang cocok untuk semua ikon yang dipilih. Coba matikan salah satunya.' : 'Tidak ada tempat yang cocok.'} onRetry={() => load()}>
        <FlatList
          data={daftar}
          keyExtractor={(x) => x.t.id}
          contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE }}
          refreshing={refreshing}
          onRefresh={() => load(true)}
          renderItem={({ item }) => (
            <TempatCard
              item={item.t}
              menit={item.menit}
              skor={item.skor && item.skor.total ? item.skor : null}
              favorit={isFavorit(item.t.id)}
              onFavorit={() => toggle(item.t.id).catch(() => {})}
              onPress={() => navigation.navigate('Detail', { id: item.t.id, nama: item.t.nama })}
            />
          )}
        />
      </ScreenState>
    </View>
  );
}
