import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Moon, Sun, Smartphone, Shield, Volume2, Vibrate, Lock, Download, ChevronRight, Wifi, RefreshCw } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { AppSettings } from '@/types';

type SettingItem = { key: keyof AppSettings; icon: typeof Bell; label: string; description: string };

export default function SettingsScreen() {
  const router = useRouter();
  const { user, settings, updateSettings } = useApp();
  const { colors, themeMode, setThemeMode } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const toggleSettings: SettingItem[] = [
    { key: 'isSharingEnabled', icon: Wifi, label: 'Enable Sharing', description: 'Share notifications with paired devices' },
    { key: 'encryptionEnabled', icon: Lock, label: 'End-to-End Encryption', description: 'Encrypt data before sending' },
    { key: 'soundEnabled', icon: Volume2, label: 'Sound Alerts', description: 'Play sound for new notifications' },
    { key: 'vibrationEnabled', icon: Vibrate, label: 'Vibration', description: 'Vibrate for new notifications' },
    { key: 'autoDiscover', icon: RefreshCw, label: 'Auto-Discover Devices', description: 'Automatically find devices on the network' },
  ];

  const cycleTheme = () => {
    const modes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const next = modes[(modes.indexOf(themeMode) + 1) % modes.length];
    setThemeMode(next);
    updateSettings({ theme: next });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: topPad + 16, paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 40 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Profile</Text>
          <TouchableOpacity style={[styles.card, { backgroundColor: colors.surface }]} onPress={() => router.push('/setup')}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{user?.username?.slice(0, 2).toUpperCase() || 'U'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.text }]}>{user?.username || 'Set username'}</Text>
              <Text style={[styles.profileSub, { color: colors.textSecondary }]}>{user?.deviceName || 'Set device name'}</Text>
            </View>
            <ChevronRight size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Appearance</Text>
          <TouchableOpacity style={[styles.card, { backgroundColor: colors.surface }]} onPress={cycleTheme}>
            <View style={[styles.settingIcon, { backgroundColor: colors.primary + '15' }]}>
              {themeMode === 'dark' ? <Moon size={20} color={colors.primary} /> : <Sun size={20} color={colors.primary} />}
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Theme</Text>
              <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
                {themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Network & Sharing</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            {toggleSettings.map((item, index) => (
              <View
                key={item.key}
                style={[styles.settingRow, index < toggleSettings.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.primary + '15' }]}>
                    <item.icon size={18} color={colors.primary} />
                  </View>
                  <View style={styles.settingInfo}>
                    <Text style={[styles.settingLabel, { color: colors.text }]}>{item.label}</Text>
                    <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>{item.description}</Text>
                  </View>
                </View>
                <Switch
                  value={settings[item.key] as boolean}
                  onValueChange={(v) => updateSettings({ [item.key]: v })}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Privacy</Text>
          <TouchableOpacity style={[styles.card, { backgroundColor: colors.surface }]} onPress={() => router.push('/settings/privacy')}>
            <View style={[styles.settingIcon, { backgroundColor: colors.success + '15' }]}>
              <Shield size={20} color={colors.success} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Privacy Controls</Text>
              <Text style={[styles.settingValue, { color: colors.textSecondary }]}>Manage app sharing preferences</Text>
            </View>
            <ChevronRight size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Data</Text>
          <TouchableOpacity style={[styles.card, { backgroundColor: colors.surface }]}>
            <View style={[styles.settingIcon, { backgroundColor: colors.accent + '15' }]}>
              <Download size={20} color={colors.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Export History</Text>
              <Text style={[styles.settingValue, { color: colors.textSecondary }]}>Download notification history</Text>
            </View>
            <ChevronRight size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>NotifyLink v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, marginLeft: 4 },
  card: { borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontWeight: '600' },
  profileSub: { fontSize: 14, marginTop: 2 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  settingIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '500' },
  settingDescription: { fontSize: 12, marginTop: 2 },
  settingValue: { fontSize: 13, marginTop: 2 },
  footer: { alignItems: 'center', marginTop: 24 },
  footerText: { fontSize: 13 },
});
