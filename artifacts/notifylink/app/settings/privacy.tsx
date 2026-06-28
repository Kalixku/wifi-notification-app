import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyScreen() {
  const router = useRouter();
  const { settings, updateAppPreference } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.primary }]}>Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Privacy Controls</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 40 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <View style={[styles.shieldIcon, { backgroundColor: colors.success + '15' }]}>
            <Shield size={32} color={colors.success} />
          </View>
          <Text style={[styles.infoTitle, { color: colors.text }]}>Your Privacy Matters</Text>
          <Text style={[styles.infoDesc, { color: colors.textSecondary }]}>Control which apps share notifications and whether to show full content.</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Notification Sharing Settings</Text>
          <View style={[styles.globalCard, { backgroundColor: colors.surface }]}>
            <View style={styles.globalRow}>
              <View style={[styles.globalIcon, { backgroundColor: colors.primary + '15' }]}>
                <Eye size={20} color={colors.primary} />
              </View>
              <View style={styles.globalText}>
                <Text style={[styles.globalLabel, { color: colors.text }]}>Hide Content by Default</Text>
                <Text style={[styles.globalDesc, { color: colors.textSecondary }]}>Show notification titles only</Text>
              </View>
              <Switch
                value={settings.appPreferences.every((p) => p.isHidden)}
                onValueChange={(v) => settings.appPreferences.forEach((p) => updateAppPreference(p.packageName, { isHidden: v }))}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Per-App Controls</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Toggle sharing or hide content for specific apps</Text>
          <View style={styles.appList}>
            {settings.appPreferences.map((pref) => (
              <TouchableOpacity
                key={pref.packageName}
                style={[styles.appCard, { backgroundColor: colors.surface }]}
                onPress={() => setExpandedApp(expandedApp === pref.packageName ? null : pref.packageName)}
              >
                <View style={styles.appHeader}>
                  <View style={[styles.appIcon, { backgroundColor: (pref.isEnabled ? colors.primary : colors.textSecondary) + '15' }]}>
                    <Bell size={18} color={pref.isEnabled ? colors.primary : colors.textSecondary} />
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={[styles.appName, { color: colors.text }]}>{pref.appName}</Text>
                    <View style={styles.appStatus}>
                      <Text style={[styles.appStatusText, { color: pref.isEnabled ? colors.success : colors.textSecondary }]}>
                        {pref.isEnabled ? 'Sharing' : 'Blocked'}
                      </Text>
                      {pref.isHidden && <Text style={[styles.appStatusDot, { color: colors.warning }]}> · Hidden</Text>}
                    </View>
                  </View>
                  <Switch
                    value={pref.isEnabled}
                    onValueChange={(v) => updateAppPreference(pref.packageName, { isEnabled: v })}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                {expandedApp === pref.packageName && (
                  <View style={[styles.appExpanded, { borderTopColor: colors.border }]}>
                    <TouchableOpacity style={styles.expandOption} onPress={() => updateAppPreference(pref.packageName, { isHidden: !pref.isHidden })}>
                      {pref.isHidden ? <EyeOff size={18} color={colors.textSecondary} /> : <Eye size={18} color={colors.primary} />}
                      <Text style={[styles.expandOptionText, { color: colors.text }]}>
                        {pref.isHidden ? 'Show full content' : 'Hide notification content'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.warningCard, { borderColor: '#F59E0B30', backgroundColor: '#F59E0B08' }]}>
          <AlertTriangle size={24} color={colors.warning} />
          <View style={styles.warningContent}>
            <Text style={[styles.warningTitle, { color: colors.text }]}>Important</Text>
            <Text style={[styles.warningText, { color: colors.textSecondary }]}>
              Disabling sharing for an app will prevent its notifications from being broadcasted to paired devices.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  backButton: { paddingVertical: 8 },
  backText: { fontSize: 16, fontWeight: '500' },
  title: { fontSize: 20, fontWeight: '600' },
  scrollContent: { paddingHorizontal: 20 },
  infoCard: { alignItems: 'center', padding: 24, marginBottom: 24 },
  shieldIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  infoTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  infoDesc: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  sectionSubtitle: { marginTop: 4, marginBottom: 12, fontSize: 12 },
  globalCard: { borderRadius: 14, padding: 16 },
  globalRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  globalIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  globalText: { flex: 1 },
  globalLabel: { fontSize: 15, fontWeight: '500' },
  globalDesc: { marginTop: 2, fontSize: 12 },
  appList: { gap: 10 },
  appCard: { borderRadius: 14, padding: 14 },
  appHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  appIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  appInfo: { flex: 1 },
  appName: { fontSize: 15, fontWeight: '500' },
  appStatus: { flexDirection: 'row', marginTop: 2 },
  appStatusText: { fontSize: 12, fontWeight: '500' },
  appStatusDot: { fontSize: 12, fontWeight: '500' },
  appExpanded: { marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  expandOption: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  expandOptionText: { fontSize: 14 },
  warningCard: { flexDirection: 'row', gap: 14, padding: 16, borderRadius: 14, borderWidth: 1 },
  warningContent: { flex: 1 },
  warningTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  warningText: { fontSize: 12, lineHeight: 18 },
});
