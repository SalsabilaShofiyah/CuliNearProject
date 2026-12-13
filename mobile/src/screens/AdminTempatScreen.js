import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Badge, Banner, ScreenState, Card } from '../components/UI';
import { getKelolaTempat, deleteTempat } from '../services/ApiService';
import { STATUS_LABEL, jamLabel } from '../utils/constants';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(20), color: colors.text, marginTop: 8 },
  muted: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted, marginTop: 2 },
});

export default function AdminTempatScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await getKelolaTempat());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const hapus = (t) => Alert.alert('Hapus tempat', `Hapus ${t.nama} beserta hidangannya?`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: async () => {
      try { await deleteTempat(t.id); load(); } catch (e) { Alert.alert('Gagal menghapus', e.message); }
    } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Kelola Tempat" subtitle={`${items.length} tempat`} pose="hello" small />
      <ScreenState loading={loading} error={error} empty={!items.length} emptyText="Belum ada tempat." onRetry={load}>
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE + 90 }}
          renderItem={({ item }) => (
            <Card>
              <View style={{ flexDirection: 'row' }}>
                <Badge text={STATUS_LABEL[item.status_kurasi]} tone={item.status_kurasi === 'disetujui' ? 'accent' : 'soft'} />
                <Badge text={item.jenis} />
              </View>
              <Text style={st.title}>{item.nama}</Text>
              <Text style={st.muted}>{item.kota}  ·  {jamLabel(item.jam_buka, item.jam_tutup)}</Text>
              <View style={{ flexDirection: 'row', marginTop: 14 }}>
                <Button title="Ubah" icon="pencil-outline" variant="secondary" onPress={() => navigation.navigate('TempatForm', { tempat: item })} style={{ flex: 1 }} />
                <Button title="Hapus" variant="ghost" onPress={() => hapus(item)} style={{ marginLeft: 8 }} />
              </View>
            </Card>
          )}
        />
      </ScreenState>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: TAB_SPACE + 4 }}>
        <Button title="Tambah tempat" icon="plus" onPress={() => navigation.navigate('TempatForm')} />
      </View>
    </View>
  );
}
