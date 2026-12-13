import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Neara } from '../components/Art';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  item: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 10 },
  title: { fontFamily: fonts.headingBold, fontSize: fs(17), color: colors.text },
  body: { fontFamily: fonts.body, fontSize: fs(15), color: colors.muted, marginTop: 2, lineHeight: fs(21) },
});

const POIN = [
  ['account-outline', 'Data akun', 'Email, nama, dan avatar tersimpan di server CuliNear untuk keperluan masuk.'],
  ['crosshairs-gps', 'Lokasi', 'Dipakai hanya untuk menghitung jarak ke tempat makan. Tidak disimpan.'],
  ['camera-outline', 'Foto paspor', 'Foto yang kamu pakai untuk mencap paspor hanya bisa dilihat olehmu.'],
  ['account-group-outline', 'Rombongan', 'Rombongan dan anggotanya hanya bisa dilihat pemiliknya.'],
  ['star-outline', 'Ulasan', 'Ulasan tampil publik beserta nama dan sudut pandang yang kamu pilih.'],
  ['delete-outline', 'Penghapusan', 'Hubungi pengelola untuk menghapus akun dan seluruh datanya.'],
];

export default function KebijakanScreen() {
  const st = useStyles(styles);
  const { colors } = useTheme();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center', marginBottom: 10 }}><Neara pose="hello" size={100} /></View>
      {POIN.map(([icon, judul, isi]) => (
        <View key={judul} style={st.item}>
          <MaterialCommunityIcons name={icon} size={26} color={colors.accent} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={st.title}>{judul}</Text>
            <Text style={st.body}>{isi}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
