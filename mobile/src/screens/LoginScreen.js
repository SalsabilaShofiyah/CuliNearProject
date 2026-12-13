import React, { useState } from 'react';
import { Text, View, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useStyles, useTheme } from '../context/ThemeContext';
import { Button, Field } from '../components/UI';
import { Neara } from '../components/Art';
import { useAuth } from '../context/AuthContext';
import { validateLogin, validateRegister } from '../utils/validators';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  title: { fontFamily: fonts.headingBold, fontSize: fs(42), color: colors.text, textAlign: 'center' },
  tag: { fontFamily: fonts.bodyMedium, fontSize: fs(17), color: colors.muted, textAlign: 'center', marginBottom: 18 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border },
  head: { fontFamily: fonts.headingBold, fontSize: fs(24), color: colors.text, marginBottom: 14 },
  switch: { fontFamily: fonts.bodyBold, color: colors.accent, fontSize: fs(16) },
  err: { color: colors.danger, fontFamily: fonts.bodyMedium, marginBottom: 10 },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: colors.surface, opacity: 0.3 },
});

export default function LoginScreen() {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = mode === 'login';

  const submit = async () => {
    const e = isLogin ? validateLogin({ email, password }) : validateRegister({ email, password, confirm });
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      if (isLogin) await signIn({ email, password });
      else await signUp({ email, password, confirm });
    } catch (err) {
      setServerError(err.message);
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.gradTop, colors.bg]} style={{ flex: 1 }}>
      <View style={[st.blob, { width: 220, height: 220, top: -70, right: -60 }]} />
      <View style={[st.blob, { width: 110, height: 110, top: 220, left: -40 }]} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64, flexGrow: 1, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center' }}>
            <Neara pose={isLogin ? 'wave' : 'cheer'} size={150} />
          </View>
          <Text style={st.title}>CuliNear</Text>
          <Text style={st.tag}>Makan enak, semua nyaman.</Text>
          <View style={st.card}>
            <Text style={st.head}>{isLogin ? 'Masuk' : 'Buat akun'}</Text>
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} error={errors.email} placeholder="nama@email.com" />
            <Field label="Kata sandi" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" error={errors.password} placeholder={isLogin ? '' : 'Minimal 8 karakter'} />
            {!isLogin && <Field label="Ulangi kata sandi" value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" error={errors.confirm} />}
            {serverError ? <Text style={st.err}>{serverError}</Text> : null}
            <Button title={isLogin ? 'Masuk' : 'Daftar'} onPress={submit} loading={loading} />
            <TouchableOpacity onPress={() => { setMode(isLogin ? 'register' : 'login'); setErrors({}); setServerError(''); }} style={{ marginTop: 16, alignItems: 'center' }}>
              <Text style={st.switch}>{isLogin ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
