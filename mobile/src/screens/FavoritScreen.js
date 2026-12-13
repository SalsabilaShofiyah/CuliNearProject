import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { Banner, ScreenState } from '../components/UI';
import TempatCard from '../components/TempatCard';
import { getTempat } from '../services/ApiService';
import { useFavorit } from '../context/FavoritContext';
import { useLokasi } from '../context/LokasiContext';
import { menitKeTempat } from '../utils/geo';
import { TAB_SPACE } from '../theme';

export default function FavoritScreen({ navigation }) {
  const { colors } = useTheme();
  const { ids, isFavorit, toggle, muat } = useFavorit();
  const { posisi } = useLokasi();
  const [semua, setSemua] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await muat();
      setSemua(await getTempat());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [muat]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const daftar = useMemo(() => semua.filter((t) => ids.has(t.id)), [semua, ids]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Favoritku" subtitle={`${daftar.length} tempat tersimpan`} pose="cheer" small />
      <ScreenState loading={loading} error={error} empty={!daftar.length} emptyTitle="Belum ada favorit" emptyText="Ketuk hati di tempat yang kamu suka." onRetry={load}>
        <FlatList
          data={daftar}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: TAB_SPACE }}
          renderItem={({ item }) => (
            <TempatCard
              item={item}
              menit={menitKeTempat(posisi, item)}
              favorit={isFavorit(item.id)}
              onFavorit={() => toggle(item.id).catch(() => {})}
              onPress={() => navigation.navigate('Detail', { id: item.id, nama: item.nama })}
            />
          )}
        />
      </ScreenState>
    </View>
  );
}
