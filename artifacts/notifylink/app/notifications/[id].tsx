import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Smartphone, Clock, Trash2, ArrowLeft } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { formatFullTime, formatTime } from '@/utils/helpers';

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { notifications, deleteNotification } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const notification = notifications.find((n) => n.id === id);

  if (!notification) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 16 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Notification</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>Notification not found</Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    deleteNotification(notification.id);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Details</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Trash2 size={22} color={colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 40 }]}>
        <View style={[styles.appCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.appIcon, { backgroundColor: colors.primary + '15' }]}>
            <Bell size={28} color={colors.primary} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>{notification.appName}</Text>
        </View>

        <View style={styles.contentSection}>
          <Text style={[styles.title, { color: colors.text }]}>{notification.title}</Text>
          {!!notification.content && (
            <View style={[styles.contentBox, { backgroundColor: colors.surface }]}>
              <Text style={[styles.contentText, { color: colors.text }]}>{notification.content}</Text>
            </View>
          )}
          {!!notification.senderName && (
            <View style={styles.metaRow}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>From:</Text>
              <Text style={[styles.metaValue, { color: colors.text }]}>{notification.senderName}</Text>
            </View>
          )}
        </View>

        <View style={[styles.metaSection, { backgroundColor: colors.surface }]}>
          <View style={styles.metaRow}>
            <Smartphone size={18} color={colors.textSecondary} />
            <View style={styles.metaText}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Received on</Text>
              <Text style={[styles.metaValueBold, { color: colors.text }]}>{notification.deviceName}</Text>
            </View>
          </View>
          <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metaRow}>
            <Clock size={18} color={colors.textSecondary} />
            <View style={styles.metaText}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Time received</Text>
              <Text style={[styles.metaValue, { color: colors.text }]}>{formatFullTime(notification.timestamp)}</Text>
              <Text style={[styles.metaTime, { color: colors.textSecondary }]}>({formatTime(notification.timestamp)})</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '600' },
  scrollContent: { paddingHorizontal: 20 },
  notFound: { alignItems: 'center', justifyContent: 'center', flex: 1, paddingBottom: 100 },
  notFoundText: { fontSize: 16 },
  appCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, marginBottom: 24, gap: 14 },
  appIcon: { width: 50, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  appName: { fontSize: 17, fontWeight: '600', flex: 1 },
  contentSection: { marginBottom: 24 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 16, lineHeight: 28 },
  contentBox: { padding: 16, borderRadius: 12, marginBottom: 16 },
  contentText: { fontSize: 15, lineHeight: 22 },
  metaSection: { padding: 16, borderRadius: 14, marginBottom: 16 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  metaText: { flex: 1 },
  metaLabel: { fontSize: 12, marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  metaValue: { fontSize: 15 },
  metaValueBold: { fontSize: 15, fontWeight: '600' },
  metaTime: { fontSize: 12, marginTop: 2 },
  metaDivider: { height: 1, marginVertical: 14 },
});
