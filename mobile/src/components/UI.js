import React from 'react';
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet, Modal, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useStyles } from '../context/ThemeContext';
import { Neara } from './Art';
import { personaIcon, personaLabel } from '../utils/constants';

const styles = ({ colors, fonts, fs, radius }) => StyleSheet.create({
  btn: { minHeight: 50, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, flexDirection: 'row' },
  btnPrimary: { backgroundColor: colors.accent },
  btnSecondary: { backgroundColor: colors.sunshine },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.border },
  btnText: { color: colors.onAccent, fontFamily: fonts.headingBold, fontSize: fs(17) },
  label: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15), marginBottom: 6 },
  input: {
    backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.body, fontSize: fs(17), color: colors.text,
  },
  error: { color: colors.danger, fontFamily: fonts.bodyMedium, fontSize: fs(14), marginTop: 4 },
  chip: {
    borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radius.pill,
    paddingHorizontal: 16, paddingVertical: 8, marginRight: 8, marginBottom: 8, flexDirection: 'row', alignItems: 'center',
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontFamily: fonts.bodyBold, color: colors.text, fontSize: fs(15) },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.sunshine, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginRight: 6 },
  badgeAccent: { backgroundColor: colors.accent },
  badgeSoft: { backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.border },
  badgeText: { fontFamily: fonts.bodyBold, color: '#4A2A24', fontSize: fs(13) },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  muted: { fontFamily: fonts.body, color: colors.muted, fontSize: fs(16), textAlign: 'center' },
  errTitle: { fontFamily: fonts.heading, color: colors.text, fontSize: fs(21), marginBottom: 6, textAlign: 'center' },
  banner: { paddingHorizontal: 20, paddingTop: 54, paddingBottom: 26, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' },
  bannerTitle: { fontFamily: fonts.headingBold, fontSize: fs(30), color: colors.text },
  bannerSub: { fontFamily: fonts.bodyMedium, fontSize: fs(16), color: colors.muted, marginTop: 2 },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: colors.surface, opacity: 0.35 },
  overlay: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 22, width: '100%', alignItems: 'center' },
  dialogTitle: { fontFamily: fonts.headingBold, fontSize: fs(22), color: colors.text, textAlign: 'center', marginTop: 4 },
  dialogBody: { fontFamily: fonts.body, fontSize: fs(16), color: colors.muted, textAlign: 'center', marginTop: 6, marginBottom: 18 },
  personaCircle: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 14 },
  sectionTitle: { fontFamily: fonts.headingBold, fontSize: fs(22), color: colors.text, marginTop: 24, marginBottom: 10 },
});

export function Button({ title, onPress, loading, variant = 'primary', disabled, style, icon }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const secondary = variant === 'secondary';
  const ghost = variant === 'ghost';
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[st.btn, secondary ? st.btnSecondary : ghost ? st.btnGhost : st.btnPrimary, (disabled || loading) && { opacity: 0.6 }, style]}
    >
      {loading ? <ActivityIndicator color={secondary || ghost ? colors.text : '#fff'} /> : (
        <>
          {icon ? <MaterialCommunityIcons name={icon} size={20} color={secondary || ghost ? colors.text : '#fff'} style={{ marginRight: 8 }} /> : null}
          <Text style={[st.btnText, (secondary || ghost) && { color: colors.text }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function Field({ label, error, style, ...props }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={st.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.muted}
        style={[st.input, style, error && { borderColor: colors.danger }]}
        {...props}
      />
      {error ? <Text style={st.error}>{error}</Text> : null}
    </View>
  );
}

export function Chips({ options, value, onChange, error, multi }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const aktif = (v) => (multi ? (value || []).includes(v) : value === v);
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          const on = aktif(v);
          return (
            <TouchableOpacity key={v} onPress={() => onChange(v)} style={[st.chip, on && st.chipOn]}>
              {typeof o !== 'string' && o.icon ? <MaterialCommunityIcons name={o.icon} size={18} color={on ? '#fff' : colors.text} style={{ marginRight: 6 }} /> : null}
              <Text style={[st.chipText, on && { color: '#fff' }]}>{l}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {error ? <Text style={st.error}>{error}</Text> : null}
    </View>
  );
}

export function Badge({ text, tone = 'sun', icon }) {
  const st = useStyles(styles);
  return (
    <View style={[st.badge, tone === 'accent' && st.badgeAccent, tone === 'soft' && st.badgeSoft, icon && { flexDirection: 'row', alignItems: 'center' }]}>
      {icon ? <MaterialCommunityIcons name={icon} size={14} color={tone === 'accent' ? '#fff' : '#4A2A24'} style={{ marginRight: 4 }} /> : null}
      <Text style={[st.badgeText, tone === 'accent' && { color: '#fff' }]}>{text}</Text>
    </View>
  );
}

export function PersonaIcon({ persona, size = 36, on = true, onPress }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  const Wrap = onPress ? TouchableOpacity : View;
  return (
    <Wrap
      onPress={onPress}
      accessibilityLabel={personaLabel(persona)}
      style={[st.personaCircle, { width: size, height: size, borderRadius: size / 2 }, on && { backgroundColor: colors.accent, borderColor: colors.accent }]}
    >
      <MaterialCommunityIcons name={personaIcon(persona)} size={Math.round(size * 0.58)} color={on ? '#fff' : colors.text} />
    </Wrap>
  );
}

export function StarRating({ value, onChange, size = 38 }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity key={n} onPress={onChange ? () => onChange(n) : undefined} disabled={!onChange} accessibilityLabel={`${n} bintang`} style={{ marginRight: 4 }}>
          <MaterialCommunityIcons name={n <= value ? 'star' : 'star-outline'} size={size} color={n <= value ? '#F2A900' : colors.border} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function HeartButton({ on, onPress, size = 26, style }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={on ? 'Hapus dari favorit' : 'Tambah ke favorit'}
      style={[{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <MaterialCommunityIcons name={on ? 'heart' : 'heart-outline'} size={size} color={on ? colors.heart : '#A6A6A6'} />
    </TouchableOpacity>
  );
}

export function Banner({ title, subtitle, pose, children, small }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  return (
    <LinearGradient colors={[colors.gradTop, colors.gradBottom]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={st.banner}>
      <View style={[st.blob, { width: 150, height: 150, top: -50, right: -30 }]} />
      <View style={[st.blob, { width: 70, height: 70, top: 90, left: -24, opacity: 0.25 }]} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={st.bannerTitle}>{title}</Text>
          {subtitle ? <Text style={st.bannerSub}>{subtitle}</Text> : null}
        </View>
        {pose ? <Neara pose={pose} size={small ? 70 : 92} /> : null}
      </View>
      {children}
    </LinearGradient>
  );
}

export function ScreenState({ loading, error, empty, emptyText, emptyTitle = 'Belum ada data', onRetry, children }) {
  const st = useStyles(styles);
  const { colors } = useTheme();
  if (loading) {
    return (
      <View style={st.center}>
        <Neara pose="think" size={90} />
        <ActivityIndicator size="small" color={colors.accent} style={{ marginTop: 8 }} />
        <Text style={[st.muted, { marginTop: 10 }]}>Memuat data...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={st.center}>
        <Neara pose="think" size={90} />
        <Text style={st.errTitle}>Terjadi masalah</Text>
        <Text style={[st.muted, { marginBottom: 14 }]}>{error}</Text>
        <Button title="Coba lagi" onPress={onRetry} variant="secondary" style={{ minWidth: 150 }} />
      </View>
    );
  }
  if (empty) {
    return (
      <View style={st.center}>
        <Neara pose="hello" size={100} />
        <Text style={st.errTitle}>{emptyTitle}</Text>
        <Text style={st.muted}>{emptyText}</Text>
      </View>
    );
  }
  return children;
}

export function NearaDialog({ visible, title, body, pose = 'cheer', yesLabel = 'Ya', noLabel = 'Nanti saja', onYes, onNo }) {
  const st = useStyles(styles);
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onNo}>
      <Pressable style={st.overlay} onPress={onNo}>
        <Pressable style={st.dialog}>
          <Neara pose={pose} size={110} />
          <Text style={st.dialogTitle}>{title}</Text>
          <Text style={st.dialogBody}>{body}</Text>
          <Button title={yesLabel} onPress={onYes} style={{ alignSelf: 'stretch' }} />
          <TouchableOpacity onPress={onNo} style={{ marginTop: 12, padding: 6 }}>
            <Text style={st.muted}>{noLabel}</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function Card({ children, style }) {
  const st = useStyles(styles);
  return <View style={[st.card, style]}>{children}</View>;
}

export function SectionTitle({ children, style }) {
  const st = useStyles(styles);
  return <Text style={[st.sectionTitle, style]}>{children}</Text>;
}

export const s = styles;
