import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Badge, HeartButton, PersonaIcon } from './UI';
import { TempatArt } from './Art';
import { personaTempat } from '../utils/fasilitas';
import { jamLabel } from '../utils/constants';
import { labelMenit } from '../utils/geo';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: 16, overflow: 'hidden' },
  art: { height: 128, width: '100%' },
  heart: { position: 'absolute', top: 10, right: 10 },
  body: { padding: 14 },
  title: { fontFamily: fonts.headingBold, fontSize: fs(21), color: colors.text, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6, flexWrap: 'wrap' },
  meta: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted, marginLeft: 4, marginRight: 14 },
  skor: { position: 'absolute', top: 10, left: 10 },
});

export default function TempatCard({ item, onPress, favorit, onFavorit, menit, skor }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const persona = personaTempat(item);
  const jam = jamLabel(item.jam_buka, item.jam_tutup);
  return (
    <TouchableOpacity onPress={onPress} style={st.card} accessibilityRole="button" activeOpacity={0.9}>
      <View>
        <TempatArt tempat={item} width="100%" height={128} />
        {onFavorit ? <HeartButton on={favorit} onPress={onFavorit} style={st.heart} /> : null}
        {skor ? <View style={st.skor}><Badge text={`Cocok ${skor.cocok}/${skor.total}`} tone={skor.persen === 100 ? 'accent' : 'soft'} icon="account-group-outline" /></View> : null}
      </View>
      <View style={st.body}>
        <View style={{ flexDirection: 'row' }}>
          <Badge text={item.jenis} tone={item.jenis === 'Tradisional' ? 'accent' : 'sun'} />
          <Badge text={item.kota} tone="soft" />
        </View>
        <Text style={st.title}>{item.nama}</Text>
        <View style={st.row}>
          {jam ? (
            <>
              <MaterialCommunityIcons name="clock-outline" size={17} color={colors.muted} />
              <Text style={st.meta}>{jam}</Text>
            </>
          ) : null}
          {menit ? (
            <>
              <MaterialCommunityIcons name="map-marker-distance" size={17} color={colors.muted} />
              <Text style={st.meta}>{labelMenit(menit)}</Text>
            </>
          ) : null}
        </View>
        {persona.length ? (
          <View style={[st.row, { marginTop: 10 }]}>
            {persona.map((p) => <View key={p} style={{ marginRight: 8 }}><PersonaIcon persona={p} size={32} on={false} /></View>)}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
