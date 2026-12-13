import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Banner, ScreenState, PersonaIcon, Card } from '../components/UI';
import { getRombongan, getAnggota, deleteRombongan } from '../services/ApiService';
import { useRombonganAktif } from '../context/RombonganAktifContext';
import { personaLabel, PERSONA } from '../utils/constants';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(22), color: colors.text },
  muted: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted },
  body: { fontFamily: fonts.bodyBold, fontSize: fs(16), color: colors.text, flex: 1, marginLeft: 10 },
  member: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  count: { fontFamily: fonts.headingBold, fontSize: fs(15), color: colors.text, marginLeft: 6, marginRight: 14 },
  symbols: { flexDirection: 'row', alignItems: 'center', marginTop: 10, flexWrap: 'wrap' },
});

export default function RombonganScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { aktif, setAktif } = useRombonganAktif();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [rombongan, anggota] = await Promise.all([getRombongan(), getAnggota()]);
      setItems(rombongan.map((r) => ({ ...r, anggota: anggota.filter((a) => a.rombongan === r.id) })));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pakai = (r) => { setAktif({ id: r.id, nama: r.nama, anggota: r.anggota }); navigation.navigate('Jelajah'); };

  const hapus = (r) => Alert.alert('Hapus rombongan', `Hapus ${r.nama}?`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: async () => {
      try {
        await deleteRombongan(r.id);
        if (aktif && aktif.id === r.id) setAktif(null);
        load();
      } catch (e) { Alert.alert('Gagal menghapus', e.message); }
    } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Rombongan" subtitle="Biar semua anggota nyaman" pose="hello" small />
      <ScreenState loading={loading} error={error} empty={!items.length} emptyTitle="Belum ada rombongan" emptyText="Buat satu, lalu cari tempat yang cocok untuk semuanya." onRetry={() => load()}>
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE + 90 }}
          refreshing={refreshing}
          onRefresh={() => load(true)}
          renderItem={({ item }) => (
            <Card>
              <Text style={st.title}>{item.nama}</Text>
              {item.kota_tujuan ? <Text style={st.muted}>{item.kota_tujuan}</Text> : null}
              <View style={st.symbols}>
                {PERSONA.map((p) => {
                  const n = item.anggota.filter((a) => a.persona === p.value).length;
                  return n ? (
                    <View key={p.value} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <PersonaIcon persona={p.value} size={34} on />
                      <Text style={st.count}>x{n}</Text>
                    </View>
                  ) : null;
                })}
              </View>
              {item.anggota.map((a) => (
                <View key={a.id} style={st.member}>
                  <PersonaIcon persona={a.persona} size={28} on={false} />
                  <Text style={st.body}>{a.nama}</Text>
                  <Text style={st.muted}>{personaLabel(a.persona)}</Text>
                </View>
              ))}
              <View style={{ flexDirection: 'row', marginTop: 14 }}>
                <Button title={aktif && aktif.id === item.id ? 'Sedang dipakai' : 'Cari tempat cocok'} icon="compass-outline" onPress={() => pakai(item)} style={{ flex: 1 }} />
                <Button title="Hapus" variant="ghost" onPress={() => hapus(item)} style={{ marginLeft: 8, paddingHorizontal: 16 }} />
              </View>
            </Card>
          )}
        />
      </ScreenState>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: TAB_SPACE + 4 }}>
        <Button title="Buat rombongan" icon="plus" onPress={() => navigation.navigate('RombonganForm')} variant="secondary" />
      </View>
    </View>
  );
}
