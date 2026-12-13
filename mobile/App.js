import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { FavoritProvider } from './src/context/FavoritContext';
import { LokasiProvider } from './src/context/LokasiContext';
import { RombonganAktifProvider } from './src/context/RombonganAktifContext';
import AppNavigator from './src/navigation/AppNavigator';

function Root() {
  const { ready } = useAuth();
  const { colors, dark } = useTheme();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {ready ? (
        <AppNavigator />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      )}
    </>
  );
}

export default function App() {
  const [siap] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Fredoka_600SemiBold, Fredoka_700Bold });
  if (!siap) return <View style={{ flex: 1, backgroundColor: '#FBF3DD' }} />;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <FavoritProvider>
            <LokasiProvider>
              <RombonganAktifProvider>
                <Root />
              </RombonganAktifProvider>
            </LokasiProvider>
          </FavoritProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
