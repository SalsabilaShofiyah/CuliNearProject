import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Banner, ScreenState } from '../components/UI';
import { TempatArt } from '../components/Art';
import { getTempat, getStempel, fileUrl } from '../services/ApiService';
import { useAuth } from '../context/AuthContext';
import { stempelDemo } from '../utils/demo';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  progress: { marginTop: 14 },
  bar: { height: 12, borderRadius: 6, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: 12, backgroundColor: colors.accent, borderRadius: 6 },
  level: { fontFamily: fonts.headingBold, fontSize: fs(16), color: colors.text, marginBottom: 6 },
  path: { position: 'absolute', top: 40, bottom: 40, left: '50%', width: 0, borderLeftWidth: 4, borderStyle: 'dashed', borderColor: colors.border, marginLeft: -2 },
  node: { flexDirection: 'row', alignItems: 'center', marginBottom: 26 },
  nodeRight: { flexDirection: 'row-reverse' },
  side: { flex: 1, paddingHorizontal: 12 },
  stamp: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 5 },
  stampOn: { borderColor: colors.accent, backgroundColor: colors.surface },
  stampOff: { borderColor: colors.border, backgroundColor: colors.soft, borderStyle: 'dashed' },
  name: { fontFamily: fonts.headingBold, fontSize: fs(16), color: colors.text },
  sub: { fontFamily: fonts.bodyMedium, fontSize: fs(13), color: colors.muted, marginTop: 2 },
});

const tingkat = (n) => (n >= 6 ? 'Legenda Kuliner' : n >= 3 ? 'Pemburu Rasa' : n >= 1 ? 'Penjelajah Pemula' : 'Calon Penjelajah');
const tanggal = (iso) => {
  const d = new Date(String(iso).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function PasporScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const [tempat, setTempat] = useState([]);
  const [stempel, setStempel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [t, s] = await Promise.all([getTempat(), getStempel()]);
      setTempat(t);
      setStempel(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const peta = { ...stempelDemo(user && user.email, tempat), ...Object.fromEntries(stempel.map((x) => [x.tempat_id, x])) };
  const dikunjungi = tempat.filter((t) => peta[t.id]).length;
  const persen = tempat.length ? (dikunjungi / tempat.length) * 100 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Paspor Kuliner" subtitle={`${dikunjungi} dari ${tempat.length} tempat dicap`} pose="cheer" small>
        <View style={st.progress}>
          <Text style={st.level}>{tingkat(dikunjungi)}</Text>
          <View style={st.bar}><View style={[st.fill, { width: `${persen}%` }]} /></View>
        </View>
      </Banner>
      <ScreenState loading={loading} error={error} empty={!tempat.length} emptyText="Belum ada tempat untuk dicap." onRetry={load}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: TAB_SPACE + 20 }}>
          <View>
            <View style={st.path} />
            {tempat.map((t, i) => {
              const s = peta[t.id];
              return (
                <TouchableOpacity key={t.id} style={[st.node, i % 2 ? st.nodeRight : null]} onPress={() => navigation.navigate('Detail', { id: t.id, nama: t.nama })} activeOpacity={0.85}>
                  <View style={[st.stamp, s ? st.stampOn : st.stampOff]}>
                    {s && s.demo ? (
                      <TempatArt tempat={t} width={94} height={94} />
                    ) : s ? (
                      <Image source={{ uri: fileUrl('pbc_culistempel', s.id, s.foto, '320x320') }} style={{ width: 94, height: 94 }} />
                    ) : (
                      <MaterialCommunityIcons name="map-marker-question-outline" size={40} color={colors.muted} />
                    )}
                  </View>
                  <View style={[st.side, i % 2 ? { alignItems: 'flex-end' } : null]}>
                    <Text style={[st.name, i % 2 ? { textAlign: 'right' } : null]} numberOfLines={2}>{t.nama}</Text>
                    <Text style={st.sub}>{s ? tanggal(s.created) : t.kota}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </ScreenState>
    </View>
  );
}
