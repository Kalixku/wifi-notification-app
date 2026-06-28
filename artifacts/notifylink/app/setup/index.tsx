import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Smartphone, User, ChevronRight } from 'lucide-react-native';

import { useApp } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import { generateDeviceId } from '@/utils/helpers';

export default function SetupScreen() {
  const router = useRouter();
  const { setUser } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [error, setError] = useState('');

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (username.trim().length < 2) { setError('Username must be at least 2 characters'); return; }
      setStep(2);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    if (deviceName.trim().length < 2) { setError('Device name must be at least 2 characters'); return; }
    await setUser({ id: generateDeviceId(), username: username.trim(), deviceName: deviceName.trim(), createdAt: new Date() });
    router.replace('/(tabs)/');
  };

  const topPad = Platform.OS === 'web' ? 80 : insets.top + 32;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: topPad, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <View style={styles.header}>
          <View style={[styles.stepIndicator, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.stepText, { color: colors.primary }]}>{step}/2</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {step === 1 ? 'Create Your Profile' : 'Name Your Device'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {step === 1
              ? 'Choose a username to identify yourself across devices'
              : 'Give your device a recognizable name for other users'}
          </Text>
        </View>

        <View style={styles.form}>
          {step === 1 ? (
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <User color={colors.textSecondary} size={20} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Enter your username"
                placeholderTextColor={colors.textSecondary}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
            </View>
          ) : (
            <>
              <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Smartphone color={colors.textSecondary} size={20} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="e.g., Living Room Tablet"
                  placeholderTextColor={colors.textSecondary}
                  value={deviceName}
                  onChangeText={setDeviceName}
                  autoCapitalize="words"
                  autoFocus
                />
              </View>
              <View style={[styles.suggestions, { borderColor: colors.border }]}>
                <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>Suggestions</Text>
                <View style={styles.suggestionChips}>
                  {['My Phone', 'Living Room', 'Office', 'Bedroom'].map((name) => (
                    <TouchableOpacity
                      key={name}
                      style={[styles.chip, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '30' }]}
                      onPress={() => setDeviceName(name)}
                    >
                      <Text style={[styles.chipText, { color: colors.primary }]}>{name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          )}

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleNext}>
            <Text style={styles.buttonText}>{step === 1 ? 'Continue' : 'Get Started'}</Text>
            <ChevronRight color="#FFFFFF" size={20} />
          </TouchableOpacity>

          {step === 2 && (
            <TouchableOpacity style={styles.backButton} onPress={() => setStep(1)}>
              <Text style={[styles.backText, { color: colors.textSecondary }]}>Back</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>All data stays on your local network</Text>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24 },
  header: { marginBottom: 40 },
  stepIndicator: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 16 },
  stepText: { fontSize: 14, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  form: { flex: 1 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 4, marginBottom: 16 },
  input: { flex: 1, fontSize: 16, paddingVertical: 14, marginLeft: 12 },
  suggestions: { borderWidth: 1, borderRadius: 12, padding: 16, marginBottom: 24 },
  suggestionsTitle: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  suggestionChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 14, fontWeight: '500' },
  error: { color: '#EF4444', fontSize: 14, marginBottom: 16, marginLeft: 4 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 12, marginTop: 8, gap: 4 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  backButton: { alignItems: 'center', marginTop: 16, paddingVertical: 12 },
  backText: { fontSize: 16 },
  footer: { marginTop: 'auto', alignItems: 'center', paddingTop: 24 },
  footerText: { fontSize: 13 },
});
