import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import JelajahScreen from '../screens/JelajahScreen';
import FavoritScreen from '../screens/FavoritScreen';
import RombonganScreen from '../screens/RombonganScreen';
import PasporScreen from '../screens/PasporScreen';
import ProfilScreen from '../screens/ProfilScreen';
import DetailScreen from '../screens/DetailScreen';
import KunjungiScreen from '../screens/KunjungiScreen';
import TulisUlasanScreen from '../screens/TulisUlasanScreen';
import RombonganFormScreen from '../screens/RombonganFormScreen';
import EditProfilScreen from '../screens/EditProfilScreen';
import PengaturanScreen from '../screens/PengaturanScreen';
import KebijakanScreen from '../screens/KebijakanScreen';
import TempatFormScreen from '../screens/TempatFormScreen';
import TempatSayaScreen from '../screens/TempatSayaScreen';
import AdminPengajuanScreen from '../screens/AdminPengajuanScreen';
import AdminTempatScreen from '../screens/AdminTempatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const IKON = {
  Jelajah: ['compass', 'compass-outline'],
  Favorit: ['heart', 'heart-outline'],
  Rombongan: ['account-group', 'account-group-outline'],
  Paspor: ['stamper', 'stamper'],
  Profil: ['face-man-profile', 'face-man-profile'],
  Pengajuan: ['inbox-arrow-down', 'inbox-arrow-down-outline'],
  Tempat: ['storefront', 'storefront-outline'],
};

function TabBar({ state, navigation }) {
  const { colors, fonts, fs } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) + 6 }]} pointerEvents="box-none">
      <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.outline }]}>
        {state.routes.map((route, index) => {
          const fokus = state.index === index;
          const [aktif, pasif] = IKON[route.name] || IKON.Jelajah;
          const tekan = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!fokus && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <TouchableOpacity key={route.key} onPress={tekan} activeOpacity={0.8} style={[styles.item, fokus && { backgroundColor: colors.sunshine }]} accessibilityRole="button" accessibilityLabel={route.name}>
              <MaterialCommunityIcons name={fokus ? aktif : pasif} size={24} color={fokus ? colors.outline : colors.muted} />
              {fokus ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs(13), color: colors.outline, marginLeft: 6 }}>{route.name}</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function UserTabs() {
  return (
    <Tab.Navigator tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Jelajah" component={JelajahScreen} />
      <Tab.Screen name="Favorit" component={FavoritScreen} />
      <Tab.Screen name="Rombongan" component={RombonganScreen} />
      <Tab.Screen name="Paspor" component={PasporScreen} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  return (
    <Tab.Navigator tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Pengajuan" component={AdminPengajuanScreen} />
      <Tab.Screen name="Tempat" component={AdminTempatScreen} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { colors, fonts, dark } = useTheme();
  const { token, isAdmin } = useAuth();

  const base = dark ? DarkTheme : DefaultTheme;
  const tema = { ...base, colors: { ...base.colors, background: colors.bg, card: colors.bg, text: colors.text, border: colors.border, primary: colors.accent } };

  const header = {
    headerStyle: { backgroundColor: colors.bg },
    headerTintColor: colors.text,
    headerTitleStyle: { fontFamily: fonts.headingBold, color: colors.text },
    headerShadowVisible: false,
    headerBackTitle: 'Kembali',
  };

  return (
    <NavigationContainer theme={tema}>
      <Stack.Navigator screenOptions={header}>
        {token ? (
          <>
            <Stack.Screen name="Main" component={isAdmin ? AdminTabs : UserTabs} options={{ headerShown: false }} />
            <Stack.Screen name="Detail" component={DetailScreen} options={({ route }) => ({ title: route.params.nama })} />
            <Stack.Screen name="Kunjungi" component={KunjungiScreen} options={{ title: 'Kunjungi' }} />
            <Stack.Screen name="TulisUlasan" component={TulisUlasanScreen} options={{ title: 'Tulis ulasan' }} />
            <Stack.Screen name="RombonganForm" component={RombonganFormScreen} options={{ title: 'Rombongan baru' }} />
            <Stack.Screen name="EditProfil" component={EditProfilScreen} options={{ title: 'Ubah profil' }} />
            <Stack.Screen name="Pengaturan" component={PengaturanScreen} options={{ title: 'Pengaturan' }} />
            <Stack.Screen name="Kebijakan" component={KebijakanScreen} options={{ title: 'Kebijakan data' }} />
            <Stack.Screen name="TempatForm" component={TempatFormScreen} options={({ route }) => ({ title: route.params && route.params.tempat ? 'Ubah tempat' : 'Daftarkan tempat' })} />
            <Stack.Screen name="TempatSaya" component={TempatSayaScreen} options={{ title: 'Tempat saya' }} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 999, borderWidth: 1,
    paddingHorizontal: 8, paddingVertical: 8, width: '100%', elevation: 8, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, height: 44, borderRadius: 999 },
});
