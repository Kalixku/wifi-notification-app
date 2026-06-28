import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Smartphone, Plus, QrCode, Wifi, WifiOff, Trash2 } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Device } from '@/types';
import { formatTime } from '@/utils/helpers';

export default function DevicesScreen() {
  const router = useRouter();
  const { devices, updateDevice, removeDevice } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const onlineDevices = devices.filter((d) => d.isOnline);
  const offlineDevices = devices.filter((d) => !d.isOnline);
  const sortedDevices = [...onlineDevices, ...offlineDevices];

  const renderDevice = ({ item }: { item: Device }) => (
    <TouchableOpacity
      style={[styles.deviceCard, { backgroundColor: colors.surface }]}
      onPress={() => setSelectedDevice(selectedDevice === item.id ? null : item.id)}
    >
      <View style={[styles.deviceIcon, { backgroundColor: (item.isOnline ? colors.success : colors.textSecondary) + '15' }]}>
        <Smartphone size={22} color={item.isOnline ? colors.success : colors.textSecondary} />
      </View>
      <View style={styles.deviceContent}>
        <Text style={[styles.deviceName, { color: colors.text }]}>{item.name}</Text>
        <View style={styles.deviceMeta}>
          {item.isOnline ? <Wifi size={12} color={colors.success} /> : <WifiOff size={12} color={colors.textSecondary} />}
          <Text style={[styles.deviceStatus, { color: item.isOnline ? colors.success : colors.textSecondary }]}>
            {item.isOnline ? 'Online' : 'Offline'}
          </Text>
          <Text style={[styles.deviceIp, { color: colors.textSecondary }]}>{item.ipAddress}:{item.port}</Text>
        </View>
        <Text style={[styles.deviceLastSeen, { color: colors.textSecondary }]}>Last seen: {formatTime(item.lastSeen)}</Text>
      </View>
      {selectedDevice === item.id && (
        <View style={styles.deviceActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary + '15' }]}
            onPress={() => updateDevice(item.id, { isOnline: !item.isOnline })}
          >
            {item.isOnline ? <WifiOff size={18} color={colors.primary} /> : <Wifi size={18} color={colors.primary} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.error + '15' }]}
            onPress={() => { removeDevice(item.id); setSelectedDevice(null); }}
          >
            <Trash2 size={18} color={colors.error} />
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
        <Smartphone size={40} color={colors.textSecondary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No devices paired</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Pair a device to start sharing notifications</Text>
      <TouchableOpacity style={[styles.pairButton, { backgroundColor: colors.primary }]} onPress={() => router.push('/devices/pair')}>
        <QrCode color="#FFFFFF" size={20} />
        <Text style={styles.pairButtonText}>Pair a Device</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Devices</Text>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => router.push('/devices/pair')}>
          <Plus color="#FFFFFF" size={20} />
        </TouchableOpacity>
      </View>

      {devices.length === 0 && (
        <View style={styles.demoSection}>
          <TouchableOpacity
            style={[styles.demoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => updateDevice('demo1', { id: 'demo1', name: 'Living Room Tablet', ipAddress: '192.168.1.101', port: 54321, isOnline: true, lastSeen: new Date(), isPaired: true })}
          >
            <View style={[styles.demoIconWrap, { backgroundColor: colors.accent + '15' }]}>
              <Smartphone size={24} color={colors.accent} />
            </View>
            <View style={styles.demoContent}>
              <Text style={[styles.demoTitle, { color: colors.text }]}>Add Demo Device</Text>
              <Text style={[styles.demoSub, { color: colors.textSecondary }]}>Add a sample device to preview the interface</Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={sortedDevices}
        keyExtractor={(item) => item.id}
        renderItem={renderDevice}
        contentContainerStyle={[styles.listContent, { paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        scrollEnabled={!!sortedDevices.length}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }} tintColor={colors.primary} />}
      />

      <View style={[styles.scanButton, { backgroundColor: colors.primary, bottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24 }]}>
        <TouchableOpacity style={styles.scanButtonInner} onPress={() => router.push('/devices/pair')}>
          <QrCode color="#FFFFFF" size={20} />
          <Text style={styles.scanButtonText}>Pair New Device</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '700' },
  addButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  demoSection: { paddingHorizontal: 20, marginBottom: 16 },
  demoCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', gap: 14 },
  demoIconWrap: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  demoContent: { flex: 1 },
  demoTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  demoSub: { fontSize: 12 },
  listContent: { paddingHorizontal: 20 },
  deviceCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, marginBottom: 10, gap: 14 },
  deviceIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  deviceContent: { flex: 1 },
  deviceName: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  deviceMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  deviceStatus: { fontSize: 13, fontWeight: '500' },
  deviceIp: { fontSize: 12 },
  deviceLastSeen: { fontSize: 11 },
  deviceActions: { flexDirection: 'row', gap: 8 },
  actionButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { alignItems: 'center', paddingVertical: 64 },
  emptyIcon: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40, marginBottom: 24 },
  pairButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, gap: 10 },
  pairButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  scanButton: { position: 'absolute', left: 20, right: 20, borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
  scanButtonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 10 },
  scanButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
