import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Badge, ScreenState, Card } from '../components/UI';
import { getKelolaTempat, deleteTempat } from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { STATUS_LABEL, jamLabel } from '../utils/constants';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(20), color: colors.text, marginTop: 8 },
  muted: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted, marginTop: 2 },
});

export default function TempatSayaScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await getKelolaTempat({ pemilik: user.id }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const hapus = (t) => Alert.alert('Hapus tempat', `Hapus ${t.nama}?`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: async () => {
      try { await deleteTempat(t.id); load(); } catch (e) { Alert.alert('Gagal menghapus', e.message); }
    } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenState loading={loading} error={error} empty={!items.length} emptyTitle="Belum ada tempat" emptyText="Daftarkan toko atau restoranmu supaya muncul di CuliNear." onRetry={load}>
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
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
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 24 }}>
        <Button title="Daftarkan tempat baru" icon="plus" onPress={() => navigation.navigate('TempatForm')} />
      </View>
    </View>
  );
}
