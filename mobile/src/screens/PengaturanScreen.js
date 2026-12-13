import React from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Card, Chips, Button } from '../components/UI';

const styles = ({ colors, fonts, fs }) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  label: { fontFamily: fonts.bodyBold, fontSize: fs(17), color: colors.text, marginLeft: 12, flex: 1 },
  head: { fontFamily: fonts.bodyBold, fontSize: fs(15), color: colors.muted, marginBottom: 10 },
  ver: { fontFamily: fonts.bodyMedium, fontSize: fs(14), color: colors.muted, textAlign: 'center', marginTop: 18 },
});

export default function PengaturanScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors, settings, update, reset } = useTheme();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <Card>
        <View style={st.row}>
          <MaterialCommunityIcons name="bell-outline" size={24} color={colors.accent} />
          <Text style={st.label}>Notifikasi</Text>
          <Switch value={settings.notifikasi} onValueChange={(v) => update({ notifikasi: v })} trackColor={{ true: colors.accent, false: colors.border }} thumbColor="#fff" />
        </View>
      </Card>
      <Card>
        <Text style={st.head}>TEMA</Text>
        <Chips options={[{ value: 'sistem', label: 'Ikuti HP' }, { value: 'terang', label: 'Terang' }, { value: 'gelap', label: 'Gelap' }]} value={settings.mode} onChange={(v) => update({ mode: v })} />
        <Text style={st.head}>UKURAN HURUF</Text>
        <Chips options={[{ value: 'kecil', label: 'Kecil' }, { value: 'sedang', label: 'Sedang' }, { value: 'besar', label: 'Besar' }]} value={settings.ukuran} onChange={(v) => update({ ukuran: v })} />
      </Card>
      <TouchableOpacity onPress={() => navigation.navigate('Kebijakan')}>
        <Card>
          <View style={[st.row, { marginBottom: 0 }]}>
            <MaterialCommunityIcons name="shield-lock-outline" size={24} color={colors.accent} />
            <Text style={st.label}>Kebijakan data</Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.muted} />
          </View>
        </Card>
      </TouchableOpacity>
      <Button title="Kembalikan pengaturan" variant="ghost" onPress={() => Alert.alert('Kembalikan pengaturan', 'Semua pengaturan tampilan kembali ke awal.', [{ text: 'Batal', style: 'cancel' }, { text: 'Ya', onPress: reset }])} />
      <Text style={st.ver}>CuliNear 1.1.0</Text>
    </ScrollView>
  );
}
