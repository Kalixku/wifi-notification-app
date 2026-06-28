import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Wifi, WifiOff, Smartphone, ChevronRight, Shield, Zap, Users, TrendingUp } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { formatTime } from '@/utils/helpers';

export default function DashboardScreen() {
  const router = useRouter();
  const { user, devices, notifications, settings } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const onlineDevices = devices.filter((d) => d.isOnline);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const recentNotifications = notifications.slice(0, 5);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const stats = [
    { label: 'Devices', value: devices.length.toString(), icon: Smartphone, color: colors.secondary },
    { label: 'Total', value: notifications.length.toString(), icon: Bell, color: colors.accent },
    { label: 'Unread', value: unreadCount.toString(), icon: TrendingUp, color: colors.warning },
    { label: 'Online', value: onlineDevices.length.toString(), icon: Users, color: colors.success },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topPad + 20, paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 20 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.text }]}>Hello, {user?.username}</Text>
          <Text style={[styles.deviceName, { color: colors.textSecondary }]}>{user?.deviceName}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: colors.success + '20' }]}>
          <Wifi size={16} color={colors.success} />
          <Text style={[styles.statusText, { color: colors.success }]}>Connected</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        {stats.map((stat) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '18' }]}>
              <stat.icon size={18} color={stat.color} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {settings.isSharingEnabled ? (
        <View style={[styles.sharingCard, { backgroundColor: colors.success + '10', borderColor: colors.success + '30' }]}>
          <Shield size={20} color={colors.success} />
          <View style={styles.sharingText}>
            <Text style={[styles.sharingTitle, { color: colors.success }]}>Sharing Active</Text>
            <Text style={[styles.sharingSub, { color: colors.textSecondary }]}>
              {onlineDevices.length} device{onlineDevices.length !== 1 ? 's' : ''} receiving notifications
            </Text>
          </View>
        </View>
      ) : (
        <View style={[styles.sharingCard, { backgroundColor: colors.warning + '10', borderColor: colors.warning + '30' }]}>
          <Zap size={20} color={colors.warning} />
          <View style={styles.sharingText}>
            <Text style={[styles.sharingTitle, { color: colors.warning }]}>Sharing Paused</Text>
            <Text style={[styles.sharingSub, { color: colors.textSecondary }]}>Enable in settings to share notifications</Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Notifications</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/feed')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentNotifications.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <Bell size={32} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No notifications yet</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>Notifications from paired devices will appear here</Text>
          </View>
        ) : (
          <View style={styles.notificationList}>
            {recentNotifications.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[styles.notificationCard, { backgroundColor: colors.surface }]}
                onPress={() => router.push(`/notifications/${n.id}`)}
              >
                <View style={[styles.notifIcon, { backgroundColor: colors.primary + '15' }]}>
                  <Bell size={16} color={colors.primary} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={[styles.notifTitle, { color: colors.text }]} numberOfLines={1}>{n.title}</Text>
                  <Text style={[styles.notifMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                    {n.appName} · {n.deviceName} · {formatTime(n.timestamp)}
                  </Text>
                </View>
                {!n.isRead && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
                <ChevronRight size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Connected Devices</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/devices')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>Manage</Text>
          </TouchableOpacity>
        </View>
        {devices.length === 0 ? (
          <TouchableOpacity
            style={[styles.addDeviceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/devices/pair')}
          >
            <Smartphone size={32} color={colors.primary} />
            <Text style={[styles.addDeviceTitle, { color: colors.text }]}>Pair Your First Device</Text>
            <Text style={[styles.addDeviceSub, { color: colors.textSecondary }]}>Scan QR code or enter pairing code</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.deviceList}>
            {devices.slice(0, 3).map((d) => (
              <View key={d.id} style={[styles.deviceCard, { backgroundColor: colors.surface }]}>
                <View style={[styles.deviceIcon, { backgroundColor: (d.isOnline ? colors.success : colors.textSecondary) + '15' }]}>
                  <Smartphone size={18} color={d.isOnline ? colors.success : colors.textSecondary} />
                </View>
                <View style={styles.deviceContent}>
                  <Text style={[styles.deviceCardName, { color: colors.text }]}>{d.name}</Text>
                  <Text style={[styles.deviceMeta, { color: colors.textSecondary }]}>
                    {d.isOnline ? 'Online' : 'Offline'} · {d.ipAddress}
                  </Text>
                </View>
                <View style={[styles.statusIndicator, { backgroundColor: d.isOnline ? colors.success : colors.textSecondary }]} />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { fontSize: 28, fontWeight: '700' },
  deviceName: { fontSize: 14, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  statusText: { fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: { flex: 1, padding: 12, borderRadius: 14, alignItems: 'center' },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 11, marginTop: 2 },
  sharingCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 24, gap: 12 },
  sharingText: { flex: 1 },
  sharingTitle: { fontSize: 15, fontWeight: '600' },
  sharingSub: { fontSize: 12, marginTop: 2 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  seeAll: { fontSize: 14, fontWeight: '500' },
  emptyState: { padding: 32, borderRadius: 14, alignItems: 'center' },
  emptyText: { fontSize: 16, fontWeight: '500', marginTop: 12 },
  emptySub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  notificationList: { gap: 10 },
  notificationCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, gap: 12 },
  notifIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 15, fontWeight: '500' },
  notifMeta: { fontSize: 12, marginTop: 2 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  addDeviceCard: { padding: 28, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed' },
  addDeviceTitle: { fontSize: 16, fontWeight: '600', marginTop: 14 },
  addDeviceSub: { fontSize: 13, marginTop: 4 },
  deviceList: { gap: 10 },
  deviceCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, gap: 12 },
  deviceIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  deviceContent: { flex: 1 },
  deviceCardName: { fontSize: 15, fontWeight: '500' },
  deviceMeta: { fontSize: 12, marginTop: 2 },
  statusIndicator: { width: 10, height: 10, borderRadius: 5 },
});
