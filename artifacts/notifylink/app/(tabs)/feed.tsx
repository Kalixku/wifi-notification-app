import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Search, Filter, X, Smartphone, Plus } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { SharedNotification } from '@/types';
import { formatTime } from '@/utils/helpers';

type FilterOption = 'all' | 'unread' | 'read';

export default function FeedScreen() {
  const router = useRouter();
  const { notifications, markNotificationRead, deleteNotification, clearAllNotifications, addNotification } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const addSampleNotification = () => {
    const samples = [
      { appName: 'WhatsApp', title: 'John: Hey, how are you?', content: 'The quick brown fox jumps over the lazy dog' },
      { appName: 'Telegram', title: 'Alice: Check this out!', content: 'Lorem ipsum dolor sit amet' },
      { appName: 'Gmail', title: 'New message from Support', content: 'Your ticket #1234 has been updated.' },
      { appName: 'Instagram', title: 'sarah_design liked your post', content: undefined },
      { appName: 'Discord', title: '#general: Server update tomorrow', content: 'Maintenance 2-4 AM UTC.' },
      { appName: 'Slack', title: '@channel: Standup in 10 mins', content: 'Remember to update your status.' },
    ];
    const sample = samples[Math.floor(Math.random() * samples.length)];
    addNotification({
      appId: sample.appName.toLowerCase(),
      appName: sample.appName,
      title: sample.title,
      content: sample.content,
      deviceId: 'demo1',
      deviceName: 'Living Room Tablet',
      timestamp: new Date(),
      isRead: false,
      isHidden: false,
    });
  };

  const filteredNotifications = useMemo(() => {
    let result = [...notifications];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.appName.toLowerCase().includes(q) ||
          n.deviceName.toLowerCase().includes(q) ||
          (n.content && n.content.toLowerCase().includes(q))
      );
    }
    if (filter === 'unread') result = result.filter((n) => !n.isRead);
    else if (filter === 'read') result = result.filter((n) => n.isRead);
    return result;
  }, [notifications, searchQuery, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationPress = (n: SharedNotification) => {
    if (!n.isRead) markNotificationRead(n.id);
    router.push(`/notifications/${n.id}`);
  };

  const renderItem = ({ item }: { item: SharedNotification }) => (
    <TouchableOpacity
      style={[styles.notificationCard, { backgroundColor: colors.surface }, !item.isRead && { borderLeftWidth: 3, borderLeftColor: colors.primary }]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={[styles.notifIcon, { backgroundColor: colors.primary + '15' }]}>
        <Bell size={18} color={colors.primary} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={[styles.notifApp, { color: colors.textSecondary }]}>{item.appName}</Text>
          <Text style={[styles.notifTime, { color: colors.textSecondary }]}>{formatTime(item.timestamp)}</Text>
        </View>
        <Text style={[styles.notifTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
        {!!item.content && (
          <Text style={[styles.notifPreview, { color: colors.textSecondary }]} numberOfLines={2}>{item.content}</Text>
        )}
        <View style={styles.notifMeta}>
          <Smartphone size={12} color={colors.textSecondary} />
          <Text style={[styles.notifDevice, { color: colors.textSecondary }]}>{item.deviceName}</Text>
        </View>
      </View>
      {!item.isRead && <View style={[styles.unreadIndicator, { backgroundColor: colors.primary }]} />}
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
        {searchQuery || filter !== 'all' ? <Search size={32} color={colors.textSecondary} /> : <Bell size={32} color={colors.textSecondary} />}
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {searchQuery || filter !== 'all' ? 'No matches found' : 'No notifications'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        {searchQuery || filter !== 'all' ? 'Try adjusting your search or filters' : 'Notifications from paired devices will appear here'}
      </Text>
      {!searchQuery && filter === 'all' && (
        <TouchableOpacity style={[styles.sampleButton, { backgroundColor: colors.primary }]} onPress={addSampleNotification}>
          <Plus color="#FFFFFF" size={18} />
          <Text style={styles.sampleButtonText}>Add Sample Notification</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Notification Feed</Text>
        {notifications.length > 0 && (
          <TouchableOpacity onPress={clearAllNotifications}>
            <Text style={[styles.clearAll, { color: colors.error }]}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search notifications..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {!!searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: colors.surface }]} onPress={() => setShowFilters(!showFilters)}>
          <Filter size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={[styles.filtersPanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.filtersLabel, { color: colors.textSecondary }]}>Show:</Text>
          <View style={styles.filterChips}>
            {[
              { key: 'all', label: 'All', count: notifications.length },
              { key: 'unread', label: 'Unread', count: unreadCount },
              { key: 'read', label: 'Read', count: notifications.length - unreadCount },
            ].map(({ key, label, count }) => (
              <TouchableOpacity
                key={key}
                style={[styles.filterChip, filter === key ? { backgroundColor: colors.primary } : { backgroundColor: colors.background }]}
                onPress={() => setFilter(key as FilterOption)}
              >
                <Text style={[styles.filterChipText, { color: filter === key ? '#FFFFFF' : colors.text }]}>
                  {label} ({count})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, { paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 24 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        scrollEnabled={filteredNotifications.length > 0}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }} tintColor={colors.primary} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '700' },
  clearAll: { fontSize: 14, fontWeight: '500' },
  searchContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 12 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 44, gap: 10 },
  searchInput: { flex: 1, fontSize: 15, height: '100%' },
  filterButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  filtersPanel: { marginHorizontal: 20, marginBottom: 12, padding: 14, borderRadius: 12, borderWidth: 1 },
  filtersLabel: { fontSize: 12, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  filterChips: { flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  filterChipText: { fontSize: 13, fontWeight: '500' },
  listContent: { paddingHorizontal: 20 },
  notificationCard: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 14, marginBottom: 10, gap: 12 },
  notifIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  notifApp: { fontSize: 12, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.3 },
  notifTime: { fontSize: 12 },
  notifTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  notifPreview: { fontSize: 13, lineHeight: 18, marginBottom: 6 },
  notifMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  notifDevice: { fontSize: 11 },
  unreadIndicator: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  emptyContainer: { alignItems: 'center', paddingVertical: 64 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  sampleButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, marginTop: 20, gap: 8 },
  sampleButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
});
