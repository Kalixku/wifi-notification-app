import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QrCode, Scan, X } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { isValidIp } from '@/utils/helpers';

let CameraView: any = null;
let useCameraPermissions: any = null;
if (Platform.OS !== 'web') {
  try {
    const cam = require('expo-camera');
    CameraView = cam.CameraView;
    useCameraPermissions = cam.useCameraPermissions;
  } catch {}
}

function useCameraPermissionsFallback() {
  return [{ granted: false }, async () => {}] as const;
}

export default function PairDeviceScreen() {
  const router = useRouter();
  const { devices, addDevice } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const permHook = useCameraPermissions ?? useCameraPermissionsFallback;
  const [permission, requestPermission] = permHook();

  const [mode, setMode] = useState<'main' | 'scan' | 'display'>('main');
  const [manualIp, setManualIp] = useState('');
  const [manualPort, setManualPort] = useState('54321');
  const [manualName, setManualName] = useState('');
  const [error, setError] = useState('');

  const handleManualPair = () => {
    setError('');
    if (!isValidIp(manualIp)) { setError('Please enter a valid IP address'); return; }
    if (devices.some((d) => d.ipAddress === manualIp && d.port === parseInt(manualPort))) {
      setError('This device is already paired'); return;
    }
    addDevice({ name: manualName.trim() || `Device ${devices.length + 1}`, ipAddress: manualIp, port: parseInt(manualPort) || 54321, isPaired: true });
    router.back();
  };

  const handleScanSuccess = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.deviceId && parsed.ipAddress && parsed.port) {
        if (devices.some((d) => d.ipAddress === parsed.ipAddress)) { setError('Device already paired'); return; }
        addDevice({ name: parsed.deviceName || 'Unknown Device', ipAddress: parsed.ipAddress, port: parsed.port, isPaired: true, publicKey: parsed.publicKey });
        router.back();
      }
    } catch { setError('Invalid QR code format'); }
  };

  if (mode === 'display') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPad + 16 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}><X size={24} color={colors.text} /></TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Your QR Code</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.qrContainer, { backgroundColor: colors.surface }]}>
            <QrCode size={180} color={colors.text} />
            <Text style={[styles.qrLabel, { color: colors.textSecondary }]}>Scan this QR on another device</Text>
          </View>
          <View style={styles.deviceInfo}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>IP Address</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>192.168.1.100</Text>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Port</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>54321</Text>
          </View>
          <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.primary }]} onPress={() => setMode('main')}>
            <Scan color="#FFFFFF" size={20} />
            <Text style={styles.primaryButtonText}>Scan Another Device</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (mode === 'scan' && Platform.OS !== 'web' && CameraView && permission?.granted) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: topPad + 16 }]}>
          <TouchableOpacity onPress={() => setMode('main')} style={styles.closeButton}><X size={24} color="#FFFFFF" /></TouchableOpacity>
          <Text style={[styles.title, { color: '#FFFFFF' }]}>Scan QR Code</Text>
          <View style={{ width: 24 }} />
        </View>
        <CameraView style={styles.camera} facing="back" onBarcodeScanned={({ data }: { data: string }) => handleScanSuccess(data)}>
          <View style={styles.scanOverlay}>
            <View style={styles.scanFrame}><Scan color="#FFFFFF" size={32} /></View>
            <Text style={styles.scanText}>Point the camera at another device's QR code</Text>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}><X size={24} color={colors.text} /></TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Pair Device</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 40 }]}>
          <View style={styles.actionCards}>
            <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.primary }]} onPress={() => setMode('display')}>
              <View style={[styles.actionIcon, { backgroundColor: colors.primary + '15' }]}><QrCode size={28} color={colors.primary} /></View>
              <Text style={[styles.actionLabel, { color: colors.text }]}>Show My QR Code</Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>Let other devices scan your code</Text>
            </TouchableOpacity>

            {Platform.OS !== 'web' && CameraView && (
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => permission?.granted ? setMode('scan') : requestPermission()}
              >
                <View style={[styles.actionIcon, { backgroundColor: colors.accent + '15' }]}><Scan size={28} color={colors.accent} /></View>
                <Text style={[styles.actionLabel, { color: colors.text }]}>Scan QR Code</Text>
                <Text style={[styles.actionSub, { color: colors.textSecondary }]}>Scan another device's code</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textSecondary }]}>or enter manually</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.form}>
            <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} placeholder="Device IP Address" placeholderTextColor={colors.textSecondary} value={manualIp} onChangeText={setManualIp} autoCapitalize="none" keyboardType="numeric" />
            <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} placeholder="Port (default: 54321)" placeholderTextColor={colors.textSecondary} value={manualPort} onChangeText={setManualPort} keyboardType="numeric" />
            <TextInput style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]} placeholder="Device Name (optional)" placeholderTextColor={colors.textSecondary} value={manualName} onChangeText={setManualName} />
            {!!error && <Text style={styles.error}>{error}</Text>}
          </View>

          <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.primary }]} onPress={handleManualPair}>
            <Text style={styles.primaryButtonText}>Pair Device</Text>
          </TouchableOpacity>

          {devices.length === 0 && (
            <TouchableOpacity
              style={[styles.demoButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => { addDevice({ name: 'Living Room Tablet', ipAddress: '192.168.1.101', port: 54321, isPaired: true }); router.back(); }}
            >
              <Text style={[styles.demoButtonText, { color: colors.primary }]}>Add Demo Device</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  closeButton: { padding: 4 },
  title: { fontSize: 20, fontWeight: '600' },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  actionCards: { marginBottom: 24 },
  actionCard: { alignItems: 'center', padding: 24, borderRadius: 16, borderWidth: 2, marginBottom: 16 },
  actionIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionLabel: { fontSize: 17, fontWeight: '600', marginBottom: 4 },
  actionSub: { fontSize: 13, textAlign: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: 12, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  form: { marginBottom: 24 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 12 },
  error: { color: '#EF4444', fontSize: 14, marginTop: 4 },
  primaryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, gap: 10 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  demoButton: { alignItems: 'center', paddingVertical: 14, borderRadius: 12, borderWidth: 1, marginTop: 16 },
  demoButtonText: { fontSize: 14, fontWeight: '500' },
  camera: { flex: 1 },
  scanOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scanFrame: { width: 200, height: 200, borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  scanText: { color: '#FFFFFF', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  qrContainer: { padding: 24, borderRadius: 20, alignItems: 'center', marginBottom: 24 },
  qrLabel: { marginTop: 16, fontSize: 13 },
  deviceInfo: { marginBottom: 24, width: '100%' },
  infoLabel: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 12 },
  infoValue: { fontSize: 18, fontWeight: '600' },
});
