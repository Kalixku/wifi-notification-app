import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, Lock, Wifi, Smartphone, BellRing, Heart, ExternalLink } from 'lucide-react-native';

import { useTheme } from '@/contexts/ThemeContext';

export default function AboutScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const features = [
    { icon: Wifi, title: 'Local Network Only', description: 'All data stays on your Wi-Fi. Nothing is sent to the cloud.' },
    { icon: Lock, title: 'End-to-End Encryption', description: 'Your notifications are encrypted before leaving your device.' },
    { icon: Shield, title: 'Permission-Based', description: 'You control which apps share their notifications.' },
    { icon: Smartphone, title: 'Multi-Device Sync', description: 'Connect multiple devices for seamless coverage.' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={[styles.logoCircle, { backgroundColor: colors.primary + '15' }]}>
          <BellRing size={48} color={colors.primary} />
        </View>
        <Text style={[styles.appName, { color: colors.text }]}>NotifyLink</Text>
        <Text style={[styles.version, { color: colors.textSecondary }]}>Version 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Key Features</Text>
        <View style={styles.featuresList}>
          {features.map((f) => (
            <View key={f.title} style={[styles.featureCard, { backgroundColor: colors.surface }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + '10' }]}>
                <f.icon size={20} color={colors.primary} />
              </View>
              <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{f.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{f.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>How It Works</Text>
        <View style={styles.stepsList}>
          {['Pair devices using QR code or manual entry', 'Grant notification access permission', 'Notifications automatically sync across devices'].map((step, i) => (
            <View key={i} style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
        <View style={styles.aboutContent}>
          <TouchableOpacity style={[styles.linkCard, { backgroundColor: colors.surface }]}>
            <Shield size={20} color={colors.primary} />
            <Text style={[styles.linkText, { color: colors.text }]}>Privacy Policy</Text>
            <ExternalLink size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.linkCard, { backgroundColor: colors.surface }]}>
            <Heart size={20} color={colors.error} />
            <Text style={[styles.linkText, { color: colors.text }]}>Open Source Licenses</Text>
            <ExternalLink size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerLine1, { color: colors.text }]}>Made with care for your privacy</Text>
        <Text style={[styles.footerLine2, { color: colors.textSecondary }]}>No cloud. No tracking. Just notifications.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20 },
  header: { alignItems: 'center', paddingBottom: 32 },
  logoCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  appName: { fontSize: 28, fontWeight: '700' },
  version: { fontSize: 14, marginTop: 4 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  featuresList: { gap: 10 },
  featureCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, gap: 14 },
  featureIcon: { width: 42, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  featureContent: { flex: 1 },
  featureTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  featureDesc: { fontSize: 12, lineHeight: 16 },
  stepsList: { gap: 14 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepNumber: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  stepText: { fontSize: 14, flex: 1 },
  aboutContent: { gap: 10 },
  linkCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, gap: 12 },
  linkText: { flex: 1, fontSize: 15, fontWeight: '500' },
  footer: { alignItems: 'center', paddingVertical: 24 },
  footerLine1: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  footerLine2: { fontSize: 12 },
});
