import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Banner, Badge } from '../components/UI';
import { Avatar } from '../components/Art';
import { useAuth } from '../context/AuthContext';
import { TAB_SPACE } from '../theme';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 14 },
  ring: { padding: 5, backgroundColor: colors.surface, borderRadius: 999, borderWidth: 3, borderColor: colors.accent },
  nama: { fontFamily: fonts.headingBold, fontSize: fs(26), color: colors.text, marginTop: 10 },
  email: { fontFamily: fonts.bodyMedium, fontSize: fs(15), color: colors.muted, marginBottom: 8 },
  menu: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginTop: 18, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemText: { fontFamily: fonts.bodyBold, fontSize: fs(17), color: colors.text, flex: 1, marginLeft: 14 },
});

export default function ProfilScreen({ navigation }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { user, isAdmin, signOut } = useAuth();
  const nama = (user && (user.name || (user.email || '').split('@')[0])) || '';

  const item = (icon, label, onPress, last) => (
    <TouchableOpacity key={label} style={[st.item, last && { borderBottomWidth: 0 }]} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={24} color={colors.accent} />
      <Text style={st.itemText}>{label}</Text>
      <MaterialCommunityIcons name="chevron-right" size={24} color={colors.muted} />
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Banner title="Profil" pose="wave" small />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: TAB_SPACE + 20 }}>
        <View style={st.hero}>
          <View style={st.ring}><Avatar config={user && user.avatar_config} size={108} /></View>
          <Text style={st.nama}>{nama}</Text>
          <Text style={st.email}>{user && user.email}</Text>
          {isAdmin ? <Badge text="Admin" tone="accent" icon="shield-account-outline" /> : null}
        </View>
        <Button title="Edit profil" icon="pencil-outline" onPress={() => navigation.navigate('EditProfil')} style={{ marginTop: 14 }} />
        <View style={st.menu}>
          {!isAdmin ? item('store-plus-outline', 'Daftarkan tempatmu', () => navigation.navigate('TempatSaya')) : null}
          {item('cog-outline', 'Pengaturan', () => navigation.navigate('Pengaturan'))}
          {item('shield-lock-outline', 'Kebijakan data', () => navigation.navigate('Kebijakan'), true)}
        </View>
        <Button title="Keluar" variant="ghost" icon="logout" onPress={signOut} style={{ marginTop: 18 }} />
      </ScrollView>
    </View>
  );
}
