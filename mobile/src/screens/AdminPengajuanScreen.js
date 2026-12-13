import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Badge, Banner, ScreenState, Card } from '../components/UI';
import { getKelolaTempat, updateTempat, deleteTempat } from '../services/ApiService';
import { jamLabel } from '../utils/constants';
import { labelUmum } from '../utils/fasilitas';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(20), color: colors.text, marginTop: 8 },
  muted: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted, marginTop: 2 },
  body: { fontFamily: fonts.body, fontSize: fs(15), color: colors.text, marginTop: 8 },
});

export default function AdminPengajuanScreen() {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await getKelolaTempat({ status: 'menunggu' }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const setujui = async (t) => {
    try { await updateTempat(t.id, { status_kurasi: 'disetujui' }); load(); } catch (e) { Alert.alert('Gagal menyetujui', e.message); }
  };
  const tolak = (t) => Alert.alert('Tolak pengajuan', `Hapus pengajuan ${t.nama}?`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Tolak', style: 'destructive', onPress: async () => {
      try { await deleteTempat(t.id); load(); } catch (e) { Alert.alert('Gagal menolak', e.message); }
    } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Pengajuan" subtitle={`${items.length} menunggu persetujuan`} pose="think" small />
      <ScreenState loading={loading} error={error} empty={!items.length} emptyTitle="Tidak ada pengajuan" emptyText="Semua pengajuan sudah diproses." onRetry={load}>
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE }}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: 'row' }}>
                <Badge text={item.jenis} />
                <Badge text={item.kota} tone="soft" />
              </View>
              <Text style={st.title}>{item.nama}</Text>
              <Text style={st.muted}>{jamLabel(item.jam_buka, item.jam_tutup)}  ·  {item.alamat}</Text>
              {labelUmum(item).length ? <Text style={st.body}>{labelUmum(item).join(' · ')}</Text> : null}
              {item.cerita ? <Text style={st.body} numberOfLines={3}>{item.cerita}</Text> : null}
              <View style={{ flexDirection: 'row', marginTop: 14 }}>
                <Button title="Setujui" icon="check-circle-outline" onPress={() => setujui(item)} style={{ flex: 1 }} />
                <Button title="Tolak" variant="ghost" onPress={() => tolak(item)} style={{ marginLeft: 8 }} />
              </View>
            </Card>
          )}
        />
      </ScreenState>
    </View>
  );
}
